// Preserve the original aspect ratio for both full scenes and detail crops.
self.onmessage = ({
  data,
}: MessageEvent<ImageBitmap | { bitmap: ImageBitmap; scale: number }>) => {
  const scene = !(data instanceof ImageBitmap);
  const crop = scene ? data.bitmap : data;
  const scale = scene ? data.scale : 2;
  const size = crop.width * scale;
  const height = crop.height * scale;
  const surface = new OffscreenCanvas(size, height);
  const ctx = surface.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(crop, 0, 0, size, height);
  crop.close();
  const pixels = ctx.getImageData(0, 0, size, height);
  const source = pixels.data.slice();
  const row = size * 4;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * row + x * 4;
      if (
        source[i + 3] < 255 ||
        source[i - 1] < 255 ||
        source[i + 7] < 255 ||
        source[i - row + 3] < 255 ||
        source[i + row + 3] < 255
      )
        continue;
      for (let j = i; j < i + 3; j++) {
        const average =
          (source[j - 4] + source[j + 4] + source[j - row] + source[j + row]) /
          4;
        const contrast = source[j] - average;
        pixels.data[j] += Math.max(
          -15,
          Math.min(15, contrast * (scene ? 0.72 : 1.35)),
        );
      }
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const result = surface.transferToImageBitmap();
  self.postMessage(result, { transfer: [result] });
};
