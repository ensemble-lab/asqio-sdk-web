import { useRef, type ChangeEvent, type ReactNode } from 'react';
import { MAX_IMAGE_COUNT, type ImageDraft } from '../../images/useImageDraft';

interface AddImageButtonProps {
  draft: ImageDraft;
  disabled: boolean;
  className: string;
  children?: ReactNode;
}

/** 画像を選ぶ画面を開くボタン */
export function AddImageButton({ draft, disabled, className, children }: AddImageButtonProps) {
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
        className={className}
        aria-label="画像を追加"
        disabled={disabled || draft.loading || draft.images.length >= MAX_IMAGE_COUNT}
        onClick={() => inputRef.current?.click()}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m4 18 5-5 3 3 4-4 4 4" strokeLinejoin="round" />
        </svg>
        {children}
      </button>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleChange} />
    </>
  );
}
