import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const legacyRoot = process.env.LEGACY_HEXO_ROOT || 'F:/blog/Hexo/source/_posts';
const notesRoot = join(root, 'src/content/notes');

const posts = [
  {
    file: '3.30月记.md',
    slug: '3-30月记',
    title: '3.30月记',
    date: '2025-03-30',
    legacyPath: '/2025/03/30/3-30月记/',
    excerpt: '三月末的月记：比赛、计划和那个阶段的想法。',
  },
  {
    file: '4.20酒沫甘.md',
    slug: '4-20酒沫甘',
    title: '4.20酒沫甘',
    date: '2025-04-20',
    legacyPath: '/2025/04/20/4-20酒沫甘/',
    excerpt: '一次和老师喝酒后的记录，关于毕业、C++ 和接下来的计划。',
  },
  {
    file: 'hello-world.md',
    slug: 'hello-world',
    title: 'Hello World',
    date: '2025-03-16',
    legacyPath: '/2025/03/16/hello-world/',
    excerpt: 'Hexo 的默认第一篇文章，保留作为旧站存档。',
  },
  {
    file: 'Managing an Indie Game.md',
    slug: 'Managing-an-Indie-Game',
    title: '独立游戏管理心得',
    date: '2025-03-18',
    legacyPath: '/2025/03/18/Managing-an-Indie-Game/',
    excerpt: '独立游戏团队协作与项目管理的经验记录。',
  },
  {
    file: 'Markdown_notes.md',
    slug: 'Markdown-notes',
    title: 'Markdown学习笔记',
    date: '2025-03-16',
    legacyPath: '/2025/03/16/Markdown-notes/',
    excerpt: 'Markdown 标题语法的学习链接与备忘。',
  },
  {
    file: 'sucklood.md',
    slug: 'sucklood',
    title: 'Sucklood(嗜血)游戏开发日志',
    date: '2025-03-17',
    legacyPath: '/2025/03/17/sucklood/',
    excerpt: 'Sucklood（嗜血）游戏开发日志：从高中开始的横板动作游戏想法。',
  },
];

const imageFiles = [
  'dotpict_animation_霜叶_待机.gif',
  'dotpict_animation_霜叶_劈砍.gif',
  'dotpict_animation_霜叶_下蹲.gif',
  'dotpict_animation_霜叶_走路.gif',
  'J_S女鹅新服_第三版_去除部分噪点.jpg',
  '地雷瑞瑞.png',
  '小教主.png',
  'FAKEYOU.png',
  'Project_Plan.png',
];

function escapeYaml(value) {
  return JSON.stringify(value);
}

function bodyFrom(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) return normalized;
  const end = normalized.indexOf('\n---', 4);
  if (end === -1) return normalized;
  const rest = normalized.slice(end + 4);
  return rest.replace(/^\n+/, '');
}

function stripLeadingTitle(body) {
  const trimmed = body.replace(/^\n+/, '');
  const match = trimmed.match(/^# .+\n+/);
  if (!match) return trimmed;
  return trimmed.slice(match[0].length).replace(/^\n+/, '');
}

function rewriteImages(body) {
  let result = body;
  for (const file of imageFiles) {
    result = result.split(`https://raw.githubusercontent.com/DesYJ/img/master/${file}`).join(`/media/legacy/${file}`);
    result = result.split(`https://raw.githubusercontent.com/DesYJ/img/main/${file}`).join(`/media/legacy/${file}`);
  }
  return result;
}

for (const post of posts) {
  const source = join(legacyRoot, post.file);
  const raw = await readFile(source, 'utf8');
  const body = rewriteImages(stripLeadingTitle(bodyFrom(raw))).trimEnd();
  const targetDir = join(notesRoot, post.slug);
  await mkdir(targetDir, { recursive: true });
  const content = `---
title: ${escapeYaml(post.title)}
date: ${post.date}
status: published
legacy: true
legacyPath: ${escapeYaml(post.legacyPath)}
tags: []
excerpt: ${escapeYaml(post.excerpt)}
---

${body}
`;
  await writeFile(join(targetDir, 'index.md'), content, 'utf8');
  console.log(`migrated ${post.file} -> ${post.slug}/index.md (${body.length} chars)`);
}
