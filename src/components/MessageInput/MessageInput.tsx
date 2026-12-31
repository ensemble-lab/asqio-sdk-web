import { useEffect, useRef, useState, type KeyboardEvent, type FormEvent } from 'react';
import { useImageDraft } from '../../images/useImageDraft';
import { AddImageButton } from '../AddImageButton/AddImageButton';
import { DraftImages } from '../DraftImages/DraftImages';
import styles from './MessageInput.module.css';

export interface MessageInputProps {
  /** Promise を返すと、終わるまで入力を止め、成功したら入力を消す。失敗したら、書いた文と画像を残す */
  onSend: (body: string, attachments?: Blob[]) => unknown;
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 送信中に入力を止めるとカーソルが外れるので、終わったら戻して、続けて打てるようにする。
  // 別の欄や iframe の外へ移ったとき、文字を選んでいるときは、じゃまをしないように戻さない。
  // 指で操作する端末でも、閉じたキーボードがまた開いてやり取りが隠れるので、戻さない
  useEffect(() => {
    if (!sending) return;
    return () => {
      const idle =
        document.hasFocus() &&
        document.activeElement === document.body &&
        document.getSelection()?.type !== 'Range';
      if (idle && window.matchMedia?.('(pointer: fine)').matches) {
        textareaRef.current?.focus({ preventScroll: true });
      }
    };
  }, [sending]);

  const send = async () => {
    if (!canSend) return;
    const trimmed = text.trim();
    const result =
      draft.images.length > 0 ? onSend(trimmed, draft.images.map(({ jpeg }) => jpeg)) : onSend(trimmed);
    if (result instanceof Promise) {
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
    // 日本語などの変換を確定する Enter では送らない。Safari は変換が終わったあと (isComposing が false) に
    // この Enter を届けるので、変換の処理に使われたキーを表す keyCode 229 も見る
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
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
        {allowsImageAttachments && <AddImageButton draft={draft} disabled={busy} />}
        <textarea
          ref={textareaRef}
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
