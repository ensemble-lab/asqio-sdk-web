import { useState, type KeyboardEvent, type FormEvent } from 'react';
import { useImageDraft } from '../../images/useImageDraft';
import { AddImageButton } from '../AddImageButton/AddImageButton';
import { DraftImages } from '../DraftImages/DraftImages';
import styles from './MessageInput.module.css';

export interface MessageInputProps {
  /** Promise を返すと、終わるまで入力を止め、成功したら入力を消す。失敗したら、書いた文と画像を残す */
  onSend: (body: string, attachments?: Blob[]) => void | Promise<void>;
  disabled?: boolean;
  placeholder?: string;
  /** 画像を付けるボタンを出す */
  allowsImageAttachments?: boolean;
  className?: string;
}

export function MessageInput({
  onSend,
  disabled = false,
  placeholder = 'メッセージを入力...',
  allowsImageAttachments = false,
  className,
}: MessageInputProps) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const draft = useImageDraft();
  const busy = disabled || sending;
  const canSend = !busy && !draft.loading && text.trim() !== '';

  const send = async () => {
    if (!canSend) return;
    const trimmed = text.trim();
    const result = draft.images.length > 0 ? onSend(trimmed, draft.images) : onSend(trimmed);
    if (result) {
      setSending(true);
      try {
        await result;
      } catch {
        return;
      } finally {
        setSending(false);
      }
    }
    setText('');
    draft.clear();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  return (
    <form
      className={`${styles.container} ${className ?? ''}`}
      onSubmit={handleSubmit}
    >
      <DraftImages draft={draft} disabled={busy} />
      <div className={styles.row}>
        {allowsImageAttachments && (
          <AddImageButton draft={draft} disabled={busy} className={styles.addImageButton} />
        )}
        <textarea
          className={styles.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={busy}
          rows={1}
        />
        <button className={styles.button} type="submit" disabled={!canSend}>
          送信
        </button>
      </div>
    </form>
  );
}
