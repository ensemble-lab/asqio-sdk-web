import { useState, type FormEvent } from 'react';
import { useCreateTicket } from '../../hooks/useCreateTicket';
import { useTopics } from '../../hooks/useTopics';
import { MAX_IMAGE_COUNT, useImageDraft } from '../../images/useImageDraft';
import type { Ticket } from '../../types';
import { AddImageButton } from '../AddImageButton/AddImageButton';
import { DraftImages } from '../DraftImages/DraftImages';
import { errorMessage } from '../errorMessage';
import styles from './NewThreadForm.module.css';

export interface NewThreadFormProps {
  context?: Record<string, unknown>;
  onCreated?: (ticket: Ticket) => void;
  onCancel?: () => void;
  /** 画像を付けるボタンを出す。テナントで画像の添付が有効なときに true にする */
  allowsImageAttachments?: boolean;
  className?: string;
}

export function NewThreadForm({
  context,
  onCreated,
  onCancel,
  allowsImageAttachments = false,
  className,
}: NewThreadFormProps) {
  const { create, loading, error } = useCreateTicket();
  const { topics } = useTopics();
  const [title, setTitle] = useState('');
  const [topicId, setTopicId] = useState('');
  const [message, setMessage] = useState('');
  const draft = useImageDraft();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || draft.loading) return;

    const ticket = await create({
      message: trimmed,
      title: title.trim() || undefined,
      topic_id: topicId || undefined,
      context,
      attachments: draft.images.length > 0 ? draft.images : undefined,
    });
    onCreated?.(ticket);
  };

  return (
    <div className={`${styles.container} ${className ?? ''}`}>
      <div className={styles.header}>
        {onCancel && (
          <button className={styles.cancelButton} onClick={onCancel}>
            ← 戻る
          </button>
        )}
        <h2 className={styles.title}>新規お問い合わせ</h2>
      </div>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="text"
          placeholder="タイトル（任意）"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
        />
        {topics.length > 0 && (
          <select
            className={styles.select}
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            disabled={loading}
          >
            <option value="">トピックを選択（任意）</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        )}
        <textarea
          className={styles.textarea}
          placeholder="お問い合わせ内容を入力してください"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={loading}
          rows={5}
          required
        />
        {allowsImageAttachments && (
          <div>
            <DraftImages draft={draft} disabled={loading} />
            <AddImageButton draft={draft} disabled={loading} className={styles.addImageButton}>
              画像を追加
            </AddImageButton>
            <div className={styles.hint}>スクリーンショットなどを {MAX_IMAGE_COUNT} 枚まで送れます</div>
          </div>
        )}
        {error && <div className={styles.error}>{errorMessage(error)}</div>}
        <button
          className={styles.submitButton}
          type="submit"
          disabled={loading || draft.loading || !message.trim()}
        >
          {loading ? '送信中...' : '送信'}
        </button>
      </form>
    </div>
  );
}
