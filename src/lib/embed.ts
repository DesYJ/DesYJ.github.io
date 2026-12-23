import type { ProjectEntry } from './content';

type Video = NonNullable<ProjectEntry['data']['video']>;
type Model = NonNullable<ProjectEntry['data']['model']>;

export function videoEmbedUrl(video: Video): string | null {
  if (video.provider === 'external') return null;

  try {
    const url = new URL(video.url);

    if (video.provider === 'youtube') {
      const id =
        url.hostname === 'youtu.be'
          ? url.pathname.split('/').filter(Boolean)[0]
          : url.searchParams.get('v') ?? url.pathname.split('/').filter(Boolean).pop();
      return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
    }

    if (video.provider === 'bilibili') {
      const bvid = video.url.match(/BV[0-9A-Za-z]+/)?.[0];
      return bvid ? `https://player.bilibili.com/player.html?bvid=${bvid}&autoplay=1` : null;
    }
  } catch {
    return null;
  }

  return null;
}

export function modelEmbedUrl(model: Model): string | null {
  if (model.provider === 'external') return null;

  try {
    const url = new URL(model.url);
    const match = url.pathname.match(/\/models\/([^/]+)/);
    return match ? `https://sketchfab.com/models/${match[1]}/embed?autostart=1&ui_theme=dark` : null;
  } catch {
    return null;
  }
}
