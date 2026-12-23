import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedNotes, notePath } from '../lib/content';

export async function GET(context: APIContext) {
  const notes = await getPublishedNotes();

  return rss({
    title: 'DesYJ Notes',
    description: 'DesYJ 的笔记：旧站存档、项目复盘和过程中的想法。',
    site: context.site ?? new URL('https://desyj.github.io/'),
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.date,
      description: note.data.excerpt,
      link: notePath(note),
      categories: note.data.tags,
    })),
  });
}
