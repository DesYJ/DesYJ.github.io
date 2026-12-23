import { promises as fs } from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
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

const REVIEW_TYPES = {
  project: { dir: 'projects', label: '作品' },
  note: { dir: 'notes', label: 'Notes' },
  role: { dir: 'roles', label: '职业' },
  page: { dir: 'pages', label: '页面' },
};

function frontmatterOf(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const data = parseYaml(match[1]) ?? {};
  return { data, body: raw.slice(match[0].length) };
}

function reviewMarkdownReviewed(raw, reviewed) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new DesignImportError('这个文件没有 YAML frontmatter。');
  let frontmatter = match[1]
    .split(/\r?\n/)
    .filter((line) => !/^reviewed\s*:/.test(line))
    .join('\n');
  if (reviewed) frontmatter = `${frontmatter}\nreviewed: true`;
  return `---\n${frontmatter}\n---\n${raw.slice(match[0].length)}`;
}

function safeReviewId(value) {
  const id = typeof value === 'string' ? value.trim() : '';
  if (!id || id.includes('/') || id.includes('\\') || id.includes('..') || !SLUG_RE.test(id)) {
    throw new DesignImportError('条目 ID 不合法。');
  }
  return id;
}

async function readReviewItems() {
  const items = [];
  const base = path.join(process.cwd(), 'src', 'content');

  for (const type of ['project', 'note', 'role', 'page']) {
    const { dir } = REVIEW_TYPES[type];
    let entries = [];
    try {
      entries = await fs.readdir(path.join(base, dir), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (type === 'project' || type === 'note') {
        if (!entry.isDirectory()) continue;
        const file = path.join(base, dir, entry.name, 'index.md');
        let raw;
        try {
          raw = await fs.readFile(file, 'utf8');
        } catch {
          continue;
        }
        const parsed = frontmatterOf(raw);
        if (!parsed) continue;
        const data = parsed.data;
        items.push({
          type,
          collection: dir,
          id: data.slug || entry.name,
          title: data.title || entry.name,
          meta: type === 'project'
            ? [data.type, data.year].filter(Boolean).join(' · ')
            : String(data.date ?? '').slice(0, 10),
          reviewed: data.reviewed === true,
          path: path.relative(process.cwd(), file).replaceAll('\\', '/'),
        });
      } else if (type === 'role') {
        if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
        const file = path.join(base, dir, entry.name);
        let raw;
        try {
          raw = await fs.readFile(file, 'utf8');
        } catch {
          continue;
        }
        const parsed = frontmatterOf(raw);
        if (!parsed) continue;
        const data = parsed.data;
        items.push({
          type,
          collection: dir,
          id: data.slug || entry.name.replace(/\.md$/, ''),
          title: data.name || entry.name,
          meta: data.englishName || '',
          reviewed: data.reviewed === true,
          path: path.relative(process.cwd(), file).replaceAll('\\', '/'),
        });
      } else if (type === 'page') {
        if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
        const file = path.join(base, dir, entry.name);
        let data;
        try {
          data = JSON.parse(await fs.readFile(file, 'utf8'));
        } catch {
          continue;
        }
        items.push({
          type,
          collection: dir,
          id: data.slug || entry.name.replace(/\.json$/, ''),
          title: data.title || entry.name,
          meta: entry.name,
          reviewed: data.reviewed === true,
          path: path.relative(process.cwd(), file).replaceAll('\\', '/'),
        });
      }
    }
  }

  const typeOrder = { project: 0, note: 1, role: 2, page: 3 };
  items.sort((a, b) => {
    const type = typeOrder[a.type] - typeOrder[b.type];
    if (type !== 0) return type;
    return a.title.localeCompare(b.title, 'zh-CN');
  });
  return items;
}

function countReviewItems(items) {
  const counts = { total: items.length, reviewed: 0, unreviewed: 0, byType: {} };
  for (const item of items) {
    const bucket = counts.byType[item.type] || { total: 0, reviewed: 0 };
    bucket.total += 1;
    if (item.reviewed) {
      bucket.reviewed += 1;
      counts.reviewed += 1;
    } else {
      counts.unreviewed += 1;
    }
    counts.byType[item.type] = bucket;
  }
  return counts;
}

function reviewJsonReviewed(raw, reviewed) {
  if (reviewed) {
    if (/^[ \t]*"reviewed"\s*:/m.test(raw)) {
      return raw.replace(/^([ \t]*"reviewed"\s*:\s*)(true|false)/m, '$1true');
    }
    const match = raw.match(/^([ \t]*\{)(\r?\n)?/);
    if (!match) throw new DesignImportError('这个 JSON 文件无法添加 reviewed 字段。');
    const newline = match[2] === '\r\n' ? '\r\n' : '\n';
    return raw.replace(/^([ \t]*\{)(\r?\n)?/, (whole, brace, lineBreak) => `${brace}${lineBreak || newline}  "reviewed": true,${newline}`);
  }
  const removed = raw.replace(/^[ \t]*"reviewed"\s*:\s*(?:true|false),?[ \t]*\r?\n/m, '');
  if (removed !== raw) return removed;
  if (!/"reviewed"\s*:/.test(raw)) return raw;
  const data = JSON.parse(raw);
  delete data.reviewed;
  return `${JSON.stringify(data, null, 2)}\n`;
}

async function setReviewed(type, rawId, reviewed) {
  const config = REVIEW_TYPES[type];
  if (!config) throw new DesignImportError('不支持的条目类型。');
  const id = safeReviewId(rawId);
  const base = path.join(process.cwd(), 'src', 'content', config.dir);
  let file;
  if (type === 'project' || type === 'note') {
    file = path.join(base, id, 'index.md');
  } else if (type === 'role') {
    file = path.join(base, `${id}.md`);
  } else {
    file = path.join(base, `${id}.json`);
  }

  let raw;
  try {
    raw = await fs.readFile(file, 'utf8');
  } catch {
    throw new DesignImportError('没有找到这个条目。');
  }

  if (type === 'page') {
    await fs.writeFile(file, reviewJsonReviewed(raw, reviewed), 'utf8');
  } else {
    await fs.writeFile(file, reviewMarkdownReviewed(raw, reviewed), 'utf8');
  }
  return { type, id, reviewed, path: path.relative(process.cwd(), file).replaceAll('\\', '/') };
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

  if (route === '/api/review/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, local: true });
  }

  if (route === '/api/review/list' && req.method === 'GET') {
    const items = await readReviewItems();
    return sendJson(res, 200, { ok: true, items, counts: countReviewItems(items) });
  }

  if (route === '/api/review/toggle' && req.method === 'POST') {
    const { type, id, reviewed } = await readJson(req);
    const result = await setReviewed(type, id, reviewed === true);
    return sendJson(res, 200, { ok: true, ...result });
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
}

export function designImportMiddleware() {
  return async function designImport(req, res, next) {
    if (!req.url?.startsWith('/api/design-import') && !req.url?.startsWith('/api/review')) return next();
    try {
      await handle(req, res);
    } catch (error) {
      if (!(error instanceof DesignImportError)) console.error(error);
      if (!res.headersSent) {
        sendJson(res, error instanceof DesignImportError ? 400 : 500, {
          ok: false,
          error: error instanceof DesignImportError ? error.message : '本地操作失败，请查看终端日志。',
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
