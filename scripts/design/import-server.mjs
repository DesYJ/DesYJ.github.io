import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DesignImportError, listFigmaFrames, parseFigmaFrame, parsePsd } from './parse-design.mjs';

const MAX_BODY = 250 * 1024 * 1024;
const SLUG_RE = /^[A-Za-z0-9\u4e00-\u9fff][A-Za-z0-9\u4e00-\u9fff_-]*$/;

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(payload);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) {
      throw new DesignImportError('文件超过 250 MB 限制。');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(req) {
  const body = await readBody(req);
  try {
    return JSON.parse(body.toString('utf8') || '{}');
  } catch {
    throw new DesignImportError('请求 JSON 无法解析。');
  }
}

async function uniqueSlug(base) {
  let slug = base || 'design-import';
  let suffix = 2;
  while (true) {
    const directory = path.join(process.cwd(), 'src', 'content', 'notes', slug);
    try {
      await fs.access(directory);
      slug = `${base}-${suffix}`;
      suffix += 1;
    } catch {
      return slug;
    }
  }
}

async function normalizeSlug(note) {
  const slug = typeof note.slug === 'string' ? note.slug.trim() : '';
  if (!SLUG_RE.test(slug)) {
    throw new DesignImportError('URL 标识只能包含字母、数字、中文、短横线和下划线。');
  }
  const sourceSlug = note.sourceSlug || slug;
  const next = await uniqueSlug(slug);
  if (note.body && sourceSlug !== next) {
    note.body = note.body.replaceAll(`/media/notes/${sourceSlug}/`, `/media/notes/${next}/`);
  }
  note.slug = next;
  note.sourceSlug = next;
  return note;
}

async function assignSlug(note) {
  const sourceSlug = note.sourceSlug || note.slug;
  const next = await uniqueSlug(note.slug);
  if (note.body && sourceSlug !== next) {
    note.body = note.body.replaceAll(`/media/notes/${sourceSlug}/`, `/media/notes/${next}/`);
  }
  note.slug = next;
  note.sourceSlug = next;
  return note;
}

function quote(value) {
  return JSON.stringify(String(value ?? ''));
}

function buildFrontmatter(note) {
  const lines = [
    '---',
    `slug: ${quote(note.slug)}`,
    `title: ${quote(note.title)}`,
    `date: ${note.date}`,
    `status: ${note.status === 'published' ? 'published' : 'draft'}`,
    'legacy: false',
  ];
  if (Array.isArray(note.tags) && note.tags.length) {
    lines.push('tags:');
    for (const tag of note.tags) lines.push(`  - ${quote(tag)}`);
  } else {
    lines.push('tags: []');
  }
  lines.push(`excerpt: ${quote(note.excerpt)}`);
  if (note.coverPath) lines.push(`cover: ${quote(note.coverPath)}`);
  lines.push('---', '');
  return lines.join('\n');
}

function safeFilename(value, fallback) {
  const clean = String(value || '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return clean || fallback;
}

async function writeNote(note) {
  const slug = note.slug;
  const noteDir = path.join(process.cwd(), 'src', 'content', 'notes', slug);
  const mediaDir = path.join(process.cwd(), 'public', 'media', 'notes', slug);
  const notePath = path.join(noteDir, 'index.md');

  try {
    await fs.access(noteDir);
    throw new DesignImportError(`Notes / ${slug} 已经存在，请换一个 URL 标识。`);
  } catch (error) {
    if (error instanceof DesignImportError) throw error;
  }

  await fs.mkdir(noteDir, { recursive: true });
  if (note.images?.length || note.cover?.data) await fs.mkdir(mediaDir, { recursive: true });

  for (const image of note.images ?? []) {
    if (!image?.data) continue;
    const filename = safeFilename(image.filename, 'image.jpg');
    await fs.writeFile(path.join(mediaDir, filename), Buffer.from(image.data, 'base64'));
  }

  let coverPath = '';
  if (note.cover?.data) {
    coverPath = `/media/notes/${slug}/cover.jpg`;
    await fs.writeFile(path.join(mediaDir, 'cover.jpg'), Buffer.from(note.cover.data, 'base64'));
  }

  const frontmatter = buildFrontmatter({ ...note, coverPath });
  await fs.writeFile(notePath, `${frontmatter}${String(note.body ?? '').trim()}\n`, 'utf8');
  return { slug, notePath: path.relative(process.cwd(), notePath).replaceAll('\\', '/') };
}

async function handle(req, res) {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  const route = url.pathname;

  if (route === '/api/design-import/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, local: true });
  }

  if (route === '/api/design-import/psd' && req.method === 'POST') {
    const filename = url.searchParams.get('filename') || 'design.psd';
    const bytes = await readBody(req);
    if (!bytes.length) throw new DesignImportError('没有收到 PSD 文件。');
    const note = await parsePsd(bytes, { filename });
    await assignSlug(note);
    return sendJson(res, 200, { ok: true, note });
  }

  if (route === '/api/design-import/figma/frames' && req.method === 'POST') {
    const { url: figmaUrl, token } = await readJson(req);
    const result = await listFigmaFrames(figmaUrl, token);
    return sendJson(res, 200, { ok: true, ...result });
  }

  if (route === '/api/design-import/figma/parse' && req.method === 'POST') {
    const { url: figmaUrl, token, frameId } = await readJson(req);
    const note = await parseFigmaFrame(figmaUrl, token, frameId);
    await assignSlug(note);
    return sendJson(res, 200, { ok: true, note });
  }

  if (route === '/api/design-import/save' && req.method === 'POST') {
    const note = await readJson(req);
    await normalizeSlug(note);
    if (!note.title?.trim()) throw new DesignImportError('标题不能为空。');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(note.date || '')) throw new DesignImportError('日期格式需要是 YYYY-MM-DD。');
    if (typeof note.body !== 'string') throw new DesignImportError('正文不能为空。');
    if (note.images && !Array.isArray(note.images)) throw new DesignImportError('图片数据格式错误。');
    const result = await writeNote(note);
    return sendJson(res, 200, { ok: true, ...result });
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
}

export function designImportMiddleware() {
  return async function designImport(req, res, next) {
    if (!req.url?.startsWith('/api/design-import')) return next();
    try {
      await handle(req, res);
    } catch (error) {
      if (!(error instanceof DesignImportError)) console.error(error);
      if (!res.headersSent) {
        sendJson(res, error instanceof DesignImportError ? 400 : 500, {
          ok: false,
          error: error instanceof DesignImportError ? error.message : '导入失败，请查看本地终端日志。',
        });
      }
    }
  };
}

export function designImportVitePlugin() {
  return {
    name: 'desyj-design-import',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(designImportMiddleware());
    },
  };
}
