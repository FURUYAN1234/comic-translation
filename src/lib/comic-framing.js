const edges = ['left', 'top', 'right', 'bottom'];
const mirrored = { left: 'right', top: 'top', right: 'left', bottom: 'bottom' };

export function openAIComicSize(width, height) {
  const ratio = width / height;
  if (ratio > 1.2) return [1536, 1024];
  if (ratio < 0.8) return [1024, 1536];
  return [1024, 1024];
}

export function paddedComicFrame(width, height, outputWidth, outputHeight) {
  const scale = Math.max(width / outputWidth, height / outputHeight);
  const paddedWidth = Math.ceil(outputWidth * scale);
  const paddedHeight = Math.ceil(outputHeight * scale);
  return {
    width: paddedWidth,
    height: paddedHeight,
    x: Math.floor((paddedWidth - width) / 2),
    y: Math.floor((paddedHeight - height) / 2),
  };
}

export function findClippedComicEdges(source, candidate, flip) {
  // Skip intentional bleed. Require substantial edge contact on a side
  // that was effectively blank in the corresponding source strip.
  return edges.filter(edge => source[flip ? mirrored[edge] : edge] <= 0.015 && candidate[edge] >= 0.07);
}
