/** 1 枚の大きさの上限 (サーバーの上限と同じ) */
const MAX_BYTE_SIZE = 5 * 1024 * 1024;

/**
 * 選ばれた画像を縮めて、新しい JPEG に描き直す。
 *
 * 画素だけを引き継ぐので、位置情報などの撮影情報と、元のファイル名は残らない。
 * 撮影の向きは、ブラウザが描くときに反映する。
 *
 * @throws 画像として読めないとき
 */
export async function toJpeg(file: Blob): Promise<Blob> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    // 大きさの決まっていない SVG は、読めても 0 になることがある
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('Image has no size');

    // 上限に収まるまで、画質、大きさの順に落とす
    for (const maxPixelSize of [3000, 1500]) {
      const canvas = draw(image, maxPixelSize);
      try {
        for (const quality of [0.9, 0.7, 0.5]) {
          const jpeg = await encode(canvas, quality);
          if (jpeg.size <= MAX_BYTE_SIZE) return jpeg;
        }
      } finally {
        // 画素のメモリをすぐに手放す。iOS の Safari は、canvas に使えるメモリの合計に上限がある
        canvas.width = 0;
        canvas.height = 0;
      }
    }
    throw new Error('Image is too large');
  } finally {
    image.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}

function draw(image: HTMLImageElement, maxPixelSize: number): HTMLCanvasElement {
  const scale = Math.min(1, maxPixelSize / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  // JPEG は透過を持てない。黒くならないように、白い背景に重ねる
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function encode(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode the image'))),
      'image/jpeg',
      quality,
    );
  });
}
