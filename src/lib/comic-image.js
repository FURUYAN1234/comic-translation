import { openAIComicSize, paddedComicFrame } from './comic-framing.js';

const PNG = 'image/png';
const UNREADABLE_IMAGE = '画像データを読み込めませんでした。 / Could not read image data.';

function asDataUrl(mimeType, base64) {
  return `data:${mimeType};base64,${base64}`;
}

function decodeBase64(base64) {
  let bytes;
  try {
    bytes = atob(base64);
  } catch {
    throw new Error(UNREADABLE_IMAGE);
  }
  return bytes;
}

function detectImageMimeType(bytes) {
  if (bytes.startsWith('\x89PNG\r\n\x1a\n')) return PNG;
  if (bytes.startsWith('\xff\xd8\xff')) return 'image/jpeg';
  if (bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function readImageDataUrl(dataUrl) {
  const match = /^data:(image\/[\w.+-]+);base64,([\s\S]+)$/i.exec(dataUrl);
  if (!match) throw new Error(UNREADABLE_IMAGE);

  const [, declaredMimeType, base64] = match;
  const bytes = decodeBase64(base64);
  const mimeType = detectImageMimeType(bytes);
  return { base64, bytes, mimeType, dataUrl: asDataUrl(mimeType || declaredMimeType, base64) };
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(UNREADABLE_IMAGE));
    image.src = dataUrl;
  });
}

async function renderCanvas(dataUrl, flip = false, fitOpenAI = false) {
  const image = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const frame = fitOpenAI ? paddedComicFrame(width, height, ...openAIComicSize(width, height)) : { width, height, x: 0, y: 0 };
  canvas.width = frame.width;
  canvas.height = frame.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('PNG画像を作成できませんでした。 / Could not create the PNG image.');

  if (fitOpenAI) {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, frame.width, frame.height);
  }
  if (flip) {
    context.translate(frame.x + width, frame.y);
    context.scale(-1, 1);
  }
  context.drawImage(image, flip ? 0 : frame.x, flip ? 0 : frame.y);

  return canvas;
}

function encodeCanvasPng(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === PNG && blob.size > 0) resolve(blob);
      else reject(new Error('PNG画像を保存できませんでした。 / Could not encode the PNG image.'));
    }, PNG);
  });
}

function bytesToPng(bytes) {
  const binary = new Uint8Array(bytes.length);
  for (let index = 0; index < bytes.length; index++) binary[index] = bytes.charCodeAt(index);
  return new Blob([binary], { type: PNG });
}

function saveBlob(blob, filename) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  try {
    link.hidden = true;
    link.download = filename;
    link.href = url;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Allow the browser to acquire the blob after the click is dispatched.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

async function renderPngDataUrl(dataUrl, flip, fitOpenAI) {
  const canvas = await renderCanvas(dataUrl, flip, fitOpenAI);
  const png = canvas.toDataURL(PNG);
  if (!png.startsWith('data:image/png;base64,')) {
    throw new Error('PNG画像を保存できませんでした。 / Could not encode the PNG image.');
  }
  return png;
}

export async function prepareComicInput(dataUrl, flip = false, { fitOpenAI = false } = {}) {
  const image = readImageDataUrl(dataUrl);
  if (!flip && !fitOpenAI && image.mimeType) return { base64: image.base64, mimeType: image.mimeType };

  const png = await renderPngDataUrl(image.dataUrl, flip, fitOpenAI);
  return { base64: png.split(',')[1], mimeType: PNG };
}

export async function comicSourceSize(dataUrl) {
  const image = await loadImage(dataUrl);
  return { width: image.naturalWidth, height: image.naturalHeight };
}

export async function sampleComicEdges(dataUrl) {
  const image = await loadImage(dataUrl);
  const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  const x = Math.floor(width * 0.025);
  const y = Math.floor(height * 0.025);
  const bandWidth = Math.max(1, Math.ceil(width * 0.005));
  const bandHeight = Math.max(1, Math.ceil(height * 0.005));
  const darkFraction = (...bounds) => {
    const { data } = context.getImageData(...bounds);
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2] < 120) dark++;
    }
    return dark / (data.length / 4);
  };
  return {
    left: darkFraction(0, y, bandWidth, height - 2 * y),
    top: darkFraction(x, 0, width - 2 * x, bandHeight),
    right: darkFraction(width - bandWidth, y, bandWidth, height - 2 * y),
    bottom: darkFraction(x, height - bandHeight, width - 2 * x, bandHeight),
  };
}

export async function readTranslatedImage(base64) {
  const mimeType = typeof base64 === 'string' && detectImageMimeType(decodeBase64(base64));
  if (!mimeType) throw new Error(UNREADABLE_IMAGE);

  const dataUrl = asDataUrl(mimeType, base64);
  await loadImage(dataUrl);
  return dataUrl;
}

export async function editComicRegion(dataUrl, region, edit) {
  const canvas = await renderCanvas(dataUrl);
  const [x1, y1, x2, y2] = region;
  const x = Math.floor(x1 * canvas.width / 1000);
  const y = Math.floor(y1 * canvas.height / 1000);
  const width = Math.ceil(x2 * canvas.width / 1000) - x;
  const height = Math.ceil(y2 * canvas.height / 1000) - y;
  const crop = document.createElement('canvas');
  crop.width = width;
  crop.height = height;
  const context = crop.getContext('2d');
  if (!context) throw new Error(UNREADABLE_IMAGE);
  context.drawImage(canvas, x, y, width, height, 0, 0, width, height);
  const { image, model } = await edit(await prepareComicInput(crop.toDataURL(PNG)));
  const patch = await loadImage(image);
  canvas.getContext('2d').drawImage(patch, x, y, width, height);
  return { image: canvas.toDataURL(PNG), model };
}

export async function downloadComicPng({ translated, fileName, targetLanguage }) {
  const image = readImageDataUrl(translated);
  if (!image.mimeType) throw new Error(UNREADABLE_IMAGE);

  const blob = image.mimeType === PNG ? bytesToPng(image.bytes) : await encodeCanvasPng(await renderCanvas(image.dataUrl));
  const stem = (fileName || 'manga').replace(/\.[^.]+$/, '');
  const language = targetLanguage.toUpperCase().replace('-', '_');
  saveBlob(blob, `${stem}_${language}_${Date.now()}.png`);
}
