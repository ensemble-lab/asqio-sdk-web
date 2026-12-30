import { useRef, type ChangeEvent } from 'react';
import type { ImageDraft } from '../../images/useImageDraft';
import styles from './AddImageButton.module.css';

interface AddImageButtonProps {
  draft: ImageDraft;
  disabled: boolean;
  /** アイコンの横に「画像を追加」と書く */
  showLabel?: boolean;
}

/** 画像を選ぶ画面を開くボタン */
export function AddImageButton({ draft, disabled, showLabel = false }: AddImageButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    // 同じ画像を選び直しても、もう一度 change が起きるようにする
    e.target.value = '';
    void draft.add(files);
  };

  return (
    <>
      <button
        type="button"
        className={`${styles.button} ${showLabel ? styles.labeled : ''}`}
        aria-label="画像を追加"
        disabled={disabled || !draft.canAdd}
        onClick={() => inputRef.current?.click()}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m4 18 5-5 3 3 4-4 4 4" strokeLinejoin="round" />
        </svg>
        {showLabel && '画像を追加'}
      </button>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleChange} />
    </>
  );
}
