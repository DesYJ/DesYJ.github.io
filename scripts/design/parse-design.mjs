import { createCanvas } from '@napi-rs/canvas';
import { initializeCanvas, readPsd } from 'ag-psd';
import sharp from 'sharp';

initializeCanvas(createCanvas);

const MAX_IMAGES = 10;
const MAX_IMAGE_EDGE = 1600;

export class DesignImportError extends Error {}

function cleanText(value = '') {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function escapeInline(value = '') {
  return value.replace(/([\\`*_{}\[\]<>#|])/g, '\\$1');
}

function median(numbers) {
  if (!numbers.length) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function plainText(value = '') {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#>*_`~\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifyTitle(title, fallback = 'design-import') {
  const slug = cleanText(title)
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .toLowerCase();
  return slug || fallback;
}

export function formatDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function textStyle(layer) {
  const style = layer.text?.style ?? {};
  const runs = Array.isArray(style.runs) ? style.runs : [];
  const runStyle = runs[0]?.style ?? {};
  const fontSize = Number(runStyle.fontSize ?? style.fontSize ?? 0);
  const fontName = runStyle.font?.name ?? style.font?.name ?? '';
  return { fontSize, fontName };
}

function headingLevelFor(layer, titleFontSize, bodyMedian, useLargeHeadings = true) {
  const name = String(layer.name ?? '');
  const { fontSize } = textStyle(layer);
  if (/^h[1-3]\b|heading\s*[1-3]/i.test(name)) return 2;
  if (/标题|小标题/.test(name)) return 2;
  if (useLargeHeadings && titleFontSize > 0 && fontSize >= titleFontSize * 0.58) return 2;
  if (useLargeHeadings && bodyMedian > 0 && fontSize >= bodyMedian * 1.35) return 3;
  return 0;
}

function itemOrder(a, b) {
  const top = (a.top ?? 0) - (b.top ?? 0);
  if (Math.abs(top) > 6) return top;
  return (a.left ?? 0) - (b.left ?? 0);
}

function buildBody({ titleLayer, textLayers, images = [], titleFontSize = 0 }) {
  const bodyTexts = textLayers.filter((item) => item !== titleLayer);
  const bodyMedian = median(bodyTexts.map((item) => item.fontSize).filter(Boolean));
  const items = [
    ...bodyTexts.map((item) => ({ kind: 'text', ...item })),
    ...images.map((item) => ({ kind: 'image', ...item })),
  ].sort((a, b) => {
    const order = itemOrder(a, b);
    if (order !== 0) return order;
    return a.kind === 'text' ? -1 : 1;
  });

  const blocks = [];
  for (const item of items) {
    if (item.kind === 'image') {
      const alt = String(item.alt ?? '设计稿图片').replace(/[\[\]]/g, '');
      blocks.push(`![${alt}](${item.url})`);
      continue;
    }
    const text = cleanText(item.text);
    if (!text) continue;
    const level = headingLevelFor(item, titleFontSize, bodyMedian);
    const heading = `#`.repeat(level);
    const formatted = text
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => (level ? `${heading} ${line}` : escapeInline(line)))
      .join('\n\n');
    if (formatted) blocks.push(formatted);
  }
  return blocks.join('\n\n');
}

function noteDraft({ title, body, excerpt, cover, images, warnings, source, slugHint }) {
  const date = formatDate();
  const slug = slugHint || slugifyTitle(title);
  const finalExcerpt = excerpt || plainText(body).slice(0, 160) || '从设计稿导入的博客草稿。';
  return {
    source,
    slug,
    sourceSlug: slug,
    title: title || '未命名设计稿',
    date,
    status: 'draft',
    tags: [],
    excerpt: finalExcerpt,
    body,
    cover,
    images,
    warnings,
  };
}

/**
 * Parse a Photoshop document into a Note draft.
 * Text is taken from real text layers. Rasterized text cannot be recovered.
 */
export async function parsePsd(buffer, { filename = 'design.psd' } = {}) {
  let psd;
  try {
    psd = readPsd(buffer, { skipThumbnail: true, useImageData: true });
  } catch (error) {
    throw new DesignImportError(`无法读取 PSD：${error.message}`);
  }

  const textLayers = [];
  let imageLayerCount = 0;
  let hiddenTextLayers = 0;

  function walk(layers) {
    for (const layer of layers ?? []) {
      if (layer.children?.length) {
        walk(layer.children);
        continue;
      }
      const text = cleanText(layer.text?.text ?? '');
      if (text) {
        if (layer.hidden) {
          hiddenTextLayers += 1;
          continue;
        }
        const { fontSize, fontName } = textStyle(layer);
        textLayers.push({
          text,
          name: layer.name,
          left: layer.left ?? 0,
          top: layer.top ?? 0,
          right: layer.right ?? 0,
          bottom: layer.bottom ?? 0,
          width: Math.max(0, (layer.right ?? 0) - (layer.left ?? 0)),
          height: Math.max(0, (layer.bottom ?? 0) - (layer.top ?? 0)),
          fontSize,
          fontName,
        });
      } else if (layer.imageData) {
        imageLayerCount += 1;
      }
    }
  }
  walk(psd.children);
  textLayers.sort(itemOrder);

  const largest = [...textLayers].sort((a, b) => {
    if (b.fontSize !== a.fontSize) return b.fontSize - a.fontSize;
    const length = (b.text.split('\n')[0]?.length ?? 0) - (a.text.split('\n')[0]?.length ?? 0);
    if (length !== 0) return length;
    return itemOrder(a, b) || a.text.localeCompare(b.text);
  })[0];
  const titleLayer = largest;
  const titleFontSize = largest?.fontSize ?? 0;
  const title = titleLayer?.text.split('\n')[0]?.trim() || filename.replace(/\.[^.]+$/, '') || '未命名设计稿';

  let cover = null;
  let width = psd.width;
  let height = psd.height;
  if (psd.imageData) {
    try {
      width = psd.imageData.width || psd.width;
      height = psd.imageData.height || psd.height;
      const raw = Buffer.from(
        psd.imageData.data.buffer,
        psd.imageData.data.byteOffset,
        psd.imageData.data.byteLength,
      );
      const jpeg = await sharp(raw, { raw: { width, height, channels: 4 } })
        .flatten({ background: '#0b0c0f' })
        .resize({ width: 1400, withoutEnlargement: true })
        .jpeg({ quality: 88 })
        .toBuffer();
      cover = { filename: 'cover.jpg', mime: 'image/jpeg', data: jpeg.toString('base64'), width, height };
    } catch (error) {
      cover = null;
    }
  }

  let body = buildBody({ titleLayer, textLayers, titleFontSize });
  const warnings = [];
  if (!textLayers.length) {
    warnings.push('PSD 里没有可编辑的文字图层；文字可能已被栅格化。请保留文字图层，或用 Figma。');
    body = '> 这个 PSD 的文字图层无法自动还原（可能已经栅格化）。我先建立了草稿，请在后台补正文或在 Figma 保留文字图层后重新导入。';
  }
  if (hiddenTextLayers) warningHidden(hiddenTextLayers, warnings);
  if (imageLayerCount) {
    warnings.push(`检测到 ${imageLayerCount} 个图片图层；当前版本只把它们作为设计预览/封面，不自动拆进正文。`);
  }
  if (!cover) warnings.push('没有读取到 PSD 合成图，封面为空。');

  return noteDraft({
    title,
    body,
    excerpt: plainText(body).slice(0, 160),
    cover,
    images: [],
    warnings,
    source: { type: 'psd', filename, width, height, textLayerCount: textLayers.length, imageLayerCount },
    slugHint: slugifyTitle(title, `design-${formatDate()}`),
  });
}

function warningHidden(count, warnings) {
  if (count) warnings.push(`跳过了 ${count} 个隐藏文字图层。`);
}

function figmaHeaders(token) {
  if (!token || !token.trim()) throw new DesignImportError('需要 Figma 只读 token。');
  return { 'X-Figma-Token': token.trim() };
}

export function figmaFileKey(url) {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/\/(?:file|design)\/([A-Za-z0-9]+)/);
    if (!match) throw new Error('bad url');
    return {
      fileKey: match[1],
      nodeId: parsed.searchParams.get('node-id')?.replace('-', ':') || null,
    };
  } catch {
    throw new DesignImportError('无法识别 Figma 链接，需要 https://www.figma.com/design/... 或 /file/... 链接。');
  }
}

async function figmaFetch(url, token) {
  const response = await fetch(url, { headers: figmaHeaders(token) });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new DesignImportError(`Figma API ${response.status}：${detail.slice(0, 200) || response.statusText}`);
  }
  return response.json();
}

function walkFigma(node, visit) {
  if (!node) return;
  visit(node);
  for (const child of node.children ?? []) walkFigma(child, visit);
}

export async function listFigmaFrames(url, token) {
  const { fileKey, nodeId } = figmaFileKey(url);
  const file = await figmaFetch(`https://api.figma.com/v1/files/${encodeURIComponent(fileKey)}`, token);
  const frames = [];
  for (const page of file.document?.children ?? []) {
    for (const node of page.children ?? []) {
      if (!['FRAME', 'COMPONENT', 'SECTION'].includes(node.type)) continue;
      if (!node.absoluteBoundingBox) continue;
      frames.push({
        id: node.id,
        name: node.name,
        type: node.type,
        page: page.name,
        width: node.absoluteBoundingBox.width,
        height: node.absoluteBoundingBox.height,
        selected: nodeId ? node.id === nodeId : frames.length === 0,
      });
    }
  }
  return { fileKey, fileName: file.name, frames, nodeId };
}

function figmaImageFills(node) {
  return (node.fills ?? []).some((fill) => fill?.type === 'IMAGE' && fill.visible !== false);
}

async function downloadFigmaImages(fileKey, token, imageNodes) {
  const output = [];
  for (const node of imageNodes.slice(0, MAX_IMAGES)) {
    try {
      const response = await fetch(
        `https://api.figma.com/v1/images/${encodeURIComponent(fileKey)}?ids=${encodeURIComponent(node.id)}&format=png&scale=2`,
        { headers: figmaHeaders(token) },
      );
      if (!response.ok) continue;
      const payload = await response.json();
      const imageUrl = payload.images?.[node.id];
      if (!imageUrl) continue;
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) continue;
      const bytes = Buffer.from(await imageResponse.arrayBuffer());
      const jpeg = await sharp(bytes)
        .resize({ width: MAX_IMAGE_EDGE, withoutEnlargement: true })
        .jpeg({ quality: 88 })
        .toBuffer();
      const index = output.length + 1;
      output.push({
        filename: `image-${String(index).padStart(2, '0')}.jpg`,
        mime: 'image/jpeg',
        data: jpeg.toString('base64'),
        alt: node.name || `设计稿图片 ${index}`,
        width: node.absoluteBoundingBox?.width ?? null,
        height: node.absoluteBoundingBox?.height ?? null,
        top: node.absoluteBoundingBox?.y ?? 0,
        left: node.absoluteBoundingBox?.x ?? 0,
      });
    } catch {
      // Ignore one failed Figma image; the rest of the draft is still useful.
    }
  }
  return output;
}

export async function parseFigmaFrame(url, token, frameId) {
  const { fileKey } = figmaFileKey(url);
  if (!frameId) throw new DesignImportError('请先选择要解析的 Figma 画板。');
  const file = await figmaFetch(
    `https://api.figma.com/v1/files/${encodeURIComponent(fileKey)}?ids=${encodeURIComponent(frameId)}`,
    token,
  );
  const frame = file.nodes?.[frameId]?.document;
  if (!frame) throw new DesignImportError('没有找到这个 Figma 画板，可能链接已变化。');

  const textLayers = [];
  const imageNodes = [];
  walkFigma(frame, (node) => {
    if (node.visible === false) return;
    if (node.type === 'TEXT' && node.characters?.trim()) {
      textLayers.push({
        text: cleanText(node.characters),
        name: node.name,
        left: node.absoluteBoundingBox?.x ?? 0,
        top: node.absoluteBoundingBox?.y ?? 0,
        right: (node.absoluteBoundingBox?.x ?? 0) + (node.absoluteBoundingBox?.width ?? 0),
        bottom: (node.absoluteBoundingBox?.y ?? 0) + (node.absoluteBoundingBox?.height ?? 0),
        width: node.absoluteBoundingBox?.width ?? 0,
        height: node.absoluteBoundingBox?.height ?? 0,
        fontSize: Number(node.style?.fontSize ?? 0),
        fontName: node.style?.fontFamily ?? '',
      });
    } else if (figmaImageFills(node) && node.absoluteBoundingBox) {
      imageNodes.push(node);
    }
  });
  textLayers.sort(itemOrder);
  imageNodes.sort((a, b) => itemOrder(
    { top: a.absoluteBoundingBox.y, left: a.absoluteBoundingBox.x },
    { top: b.absoluteBoundingBox.y, left: b.absoluteBoundingBox.x },
  ));

  const largest = [...textLayers].sort((a, b) => {
    if (b.fontSize !== a.fontSize) return b.fontSize - a.fontSize;
    const length = (b.text.split('\n')[0]?.length ?? 0) - (a.text.split('\n')[0]?.length ?? 0);
    if (length !== 0) return length;
    return itemOrder(a, b);
  })[0];
  const title = largest?.text?.split('\n')[0] || frame.name || '未命名 Figma 画板';
  const images = await downloadFigmaImages(fileKey, token, imageNodes);
  const slug = slugifyTitle(title, `design-${formatDate()}`);
  const imageItems = images.map((image) => ({
    ...image,
    url: `/media/notes/${slug}/${image.filename}`,
  }));

  let body = buildBody({
    titleLayer: largest,
    textLayers,
    images: imageItems,
    titleFontSize: largest?.fontSize ?? 0,
  });
  const warnings = [];
  if (!textLayers.length) {
    warnings.push('这个 Figma 画板里没有可编辑文字图层。');
    body = '> 这个 Figma 画板里没有可编辑文字图层。我先建立了草稿，请在后台补正文。' + (body ? `\n\n${body}` : '');
  }
  if (imageNodes.length > MAX_IMAGES) {
    warnings.push(`画板里有 ${imageNodes.length} 个图片图层，只导出了前 ${MAX_IMAGES} 个。`);
  }

  return noteDraft({
    title,
    body,
    excerpt: plainText(body).slice(0, 160),
    cover: images[0] ?? null,
    images,
    warnings,
    source: {
      type: 'figma',
      fileKey,
      fileName: file.name,
      frameId,
      frameName: frame.name,
      textLayerCount: textLayers.length,
      imageCount: images.length,
    },
    slugHint: slug,
  });
}
