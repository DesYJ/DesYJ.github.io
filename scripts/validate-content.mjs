import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentRoot = join(root, 'src/content');
const publicRoot = join(root, 'public');
const errors = [];
const warnings = [];

const yamlFrontmatter = (text) => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return null;
  return { data: parseYaml(match[1]), body: match[2] ?? '' };
};

async function readMarkdownEntry(file) {
  const text = await readFile(file, 'utf8');
  const parsed = yamlFrontmatter(text);
  if (!parsed) throw new Error(`Missing YAML front matter: ${relative(root, file)}`);
  return { ...parsed, file };
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

async function listDirs(dir) {
  return (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

async function listFiles(dir) {
  return (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name);
}

function rel(file) {
  return relative(root, file).replaceAll('\\', '/');
}

function checkMediaPath(value, baseDir, label) {
  if (!value || typeof value !== 'string') return;
  if (/^https?:\/\//.test(value) || value.startsWith('data:')) return;
  const target = value.startsWith('/') ? join(publicRoot, value.slice(1)) : join(baseDir, value);
  if (!existsSync(target)) errors.push(`${label}: 找不到媒体文件 ${value}`);
}

function walk(value, visitor, path = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, visitor, [...path, index]));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) walk(child, visitor, [...path, key]);
    return;
  }
  if (typeof value === 'string') visitor(value, path.join('.'));
}

function checkUnsafeStrings(value, label) {
  walk(value, (text, path) => {
    if (/javascript:/i.test(text) || /<script\b/i.test(text)) {
      errors.push(`${label} (${path}): 不允许 javascript: 或 <script>`);
    }
  });
}

const roles = [];
for (const file of (await listFiles(join(contentRoot, 'roles'))).filter((name) => name.endsWith('.md'))) {
  const entry = await readMarkdownEntry(join(contentRoot, 'roles', file));
  roles.push({ ...entry, id: entry.data.slug });
  if (!entry.data.slug) errors.push(`${rel(entry.file)}: 缺少 slug`);
  if (entry.data.status === 'published' && !entry.data.name) errors.push(`${rel(entry.file)}: 缺少 name`);
}
const roleIds = new Set(roles.map((role) => role.id));

const projects = [];
for (const slug of await listDirs(join(contentRoot, 'projects'))) {
  const file = join(contentRoot, 'projects', slug, 'index.md');
  if (!existsSync(file)) {
    errors.push(`projects/${slug}: 缺少 index.md`);
    continue;
  }
  const entry = await readMarkdownEntry(file);
  projects.push({ ...entry, slug, id: slug });
  if (entry.data.slug !== slug) errors.push(`projects/${slug}: frontmatter slug 与目录名不一致`);
  if (entry.data.status === 'published') {
    if (!entry.data.roles?.length) errors.push(`projects/${slug}: 至少属于一个职业`);
    for (const role of entry.data.roles ?? []) {
      if (!roleIds.has(role)) errors.push(`projects/${slug}: 职业不存在 ${role}`);
    }
    if (entry.data.cover) checkMediaPath(entry.data.cover, dirname(file), `projects/${slug} cover`);
    for (const item of entry.data.gallery ?? []) {
      checkMediaPath(item.image, dirname(file), `projects/${slug} gallery`);
      if (!item.alt) errors.push(`projects/${slug}: 画廊图片缺少 alt`);
    }
    if (!entry.data.coverAlt) errors.push(`projects/${slug}: 缺少 coverAlt`);
  }
  for (const override of entry.data.roleOverrides ?? []) {
    if (!roleIds.has(override.role)) errors.push(`projects/${slug}: roleOverrides 引用不存在职业 ${override.role}`);
  }
  checkUnsafeStrings(entry.data, `projects/${slug}`);
}
const projectSlugs = new Set(projects.map((project) => project.slug));

const notes = [];
for (const slug of await listDirs(join(contentRoot, 'notes'))) {
  const file = join(contentRoot, 'notes', slug, 'index.md');
  if (!existsSync(file)) {
    errors.push(`notes/${slug}: 缺少 index.md`);
    continue;
  }
  const entry = await readMarkdownEntry(file);
  notes.push({ ...entry, slug, id: slug });
  if (entry.data.slug !== slug) errors.push(`notes/${slug}: frontmatter slug 与目录名不一致`);
  checkUnsafeStrings(entry.data, `notes/${slug}`);
  const refs = [...entry.body.matchAll(/\/media\/[^\s)"']+/g)].map((match) => match[0]);
  for (const ref of new Set(refs)) {
    const target = join(publicRoot, ref.slice(1));
    if (!existsSync(target)) errors.push(`notes/${slug}: 正文图片不存在 ${ref}`);
  }
  if (entry.data.cover) {
    checkMediaPath(entry.data.cover, join(publicRoot, 'media/notes'), `notes/${slug} cover`);
  }
}

const legacy = notes.filter((note) => note.data.legacy);
const legacyPaths = new Map();
for (const note of legacy) {
  if (!note.data.legacyPath) errors.push(`notes/${note.slug}: legacy 文章缺少 legacyPath`);
  if (legacyPaths.has(note.data.legacyPath)) errors.push(`notes/${note.slug}: 旧 URL 与其他存档重复`);
  legacyPaths.set(note.data.legacyPath, note.slug);
}
if (legacy.length !== 6) errors.push(`旧站存档应为 6 篇，当前 ${legacy.length} 篇`);
if (legacy.some((note) => (note.data.legacyPath ?? '').includes('1d4118a3'))) {
  errors.push('重复生成页不应作为独立存档文章');
}

const pages = [];
for (const name of await listFiles(join(contentRoot, 'pages'))) {
  if (!name.endsWith('.json')) continue;
  const file = join(contentRoot, 'pages', name);
  const page = await readJson(file);
  pages.push({ ...page, file });
  if (!page.slug) errors.push(`pages/${name}: 缺少 slug`);
  if (page.slug && `${page.slug}.json` !== name) errors.push(`pages/${name}: slug 与文件名不一致`);
  checkUnsafeStrings(page, `pages/${name}`);
  for (const section of page.sections ?? []) {
    for (const key of ['featuredProject', 'projects']) {
      const refs = section[key];
      if (typeof refs === 'string' && !projectSlugs.has(refs)) {
        errors.push(`pages/${name}: ${section.type}.${key} 引用不存在项目 ${refs}`);
      }
      if (Array.isArray(refs)) {
        for (const ref of refs) {
          if (!projectSlugs.has(ref)) errors.push(`pages/${name}: ${section.type}.${key} 引用不存在项目 ${ref}`);
        }
      }
    }
    for (const key of ['image']) {
      if (section[key]) checkMediaPath(section[key], publicRoot, `pages/${name} ${section.type}.${key}`);
    }
  }
}

const site = await readJson(join(contentRoot, 'site/site.json'));
checkUnsafeStrings(site, 'site');
if (site.ogImage) checkMediaPath(site.ogImage, publicRoot, 'site.ogImage');
if (site.cvFile) checkMediaPath(site.cvFile, publicRoot, 'site.cvFile');

// Each published role should point at at least one published project.
for (const role of roles.filter((item) => item.data.status === 'published')) {
  const attached = projects.filter((project) => project.data.status === 'published' && project.data.roles?.includes(role.id));
  if (attached.length === 0) warnings.push(`roles/${role.id}: 已发布但没有项目`);
  for (const slug of role.data.projectOrder ?? []) {
    if (!projectSlugs.has(slug)) errors.push(`roles/${role.id}: projectOrder 引用不存在项目 ${slug}`);
  }
}

// File-size guards for anything that would be committed to GitHub Pages.
const mediaWalk = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const target = join(dir, entry.name);
    if (entry.isDirectory()) {
      await mediaWalk(target);
    } else if (entry.isFile()) {
      const size = (await stat(target)).size;
      if (size > 100 * 1024 * 1024) errors.push(`media: 超过 GitHub 100MB 单文件限制 ${rel(target)}`);
      if (size > 10 * 1024 * 1024) warnings.push(`media: 单文件超过 10MB ${rel(target)}`);
    }
  }
};
await mediaWalk(join(publicRoot, 'media'));
await mediaWalk(join(contentRoot, 'projects'));
await mediaWalk(join(contentRoot, 'notes'));

if (warnings.length) {
  console.log('Warnings:');
  for (const warning of warnings) console.log(`  - ${warning}`);
}
if (errors.length) {
  console.error('Content validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Content OK: ${roles.length} roles, ${projects.length} projects, ${notes.length} notes (${legacy.length} legacy), ${pages.length} pages.`);
}
