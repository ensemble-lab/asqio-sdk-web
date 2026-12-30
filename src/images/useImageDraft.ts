import { useCallback, useState } from 'react';
import { toJpeg } from './toJpeg';

/** 1 通に付けられる枚数 */
export const MAX_IMAGE_COUNT = 4;

/** 送る前の、選んだ画像 */
export interface ImageDraft {
  images: Blob[];
  loading: boolean;
  /** 選んだ画像を足せなかったときに、画面に出す文 */
  error: string | null;
  add: (files: File[]) => Promise<void>;
  remove: (image: Blob) => void;
  clear: () => void;
}

export function useImageDraft(): ImageDraft {
  const [images, setImages] = useState<Blob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const remainingCount = MAX_IMAGE_COUNT - images.length;

  const add = async (files: File[]) => {
    if (files.length === 0 || loading) return;

    setLoading(true);
    setError(files.length > remainingCount ? `画像は ${MAX_IMAGE_COUNT} 枚まで送れます` : null);
    // メモリを使いすぎないように、1 枚ずつ読む
    for (const file of files.slice(0, remainingCount)) {
      try {
        const image = await toJpeg(file);
        setImages((current) => [...current, image]);
      } catch {
        setError('読み込めない画像がありました');
      }
    }
    setLoading(false);
  };

  const remove = useCallback((image: Blob) => {
    setImages((current) => current.filter((other) => other !== image));
    setError(null);
  }, []);

  const clear = useCallback(() => {
    setImages([]);
    setError(null);
  }, []);

  return { images, loading, error, add, remove, clear };
}
