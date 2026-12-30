import { useEffect, useState } from 'react';
import type { ImageDraft } from '../../images/useImageDraft';
import styles from './DraftImages.module.css';

interface DraftImagesProps {
  draft: ImageDraft;
  disabled: boolean;
}

/** 選んだ画像の一覧。1 枚ずつ外せる */
export function DraftImages({ draft, disabled }: DraftImagesProps) {
  const { images, loading, error, remove } = draft;

  return (
    <>
      {(images.length > 0 || loading) && (
        <div className={styles.images}>
          {images.map((image, index) => (
            <div key={index} className={styles.item}>
              <Thumbnail image={image} />
              <button
                type="button"
                className={styles.removeButton}
                aria-label="画像を外す"
                disabled={disabled}
                onClick={() => remove(image)}
              >
                ×
              </button>
            </div>
          ))}
          {loading && <div className={styles.loading}>読み込み中...</div>}
        </div>
      )}
      {error && <div className={styles.error} role="alert">{error}</div>}
    </>
  );
}

function Thumbnail({ image }: { image: Blob }) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    const objectUrl = URL.createObjectURL(image);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  return <img className={styles.thumbnail} src={url} alt="" />;
}
