import type { Message } from '../../types';
import { MessageAttachments } from '../MessageAttachments/MessageAttachments';
import styles from './MessageBubble.module.css';

export interface MessageBubbleProps {
  message: Message;
  /** 添付された画像の URL の期限が切れたときに呼ぶ。チケットを取り直し、新しい `message` を渡す */
  onReloadAttachments?: () => void;
  className?: string;
}

export function MessageBubble({ message, onReloadAttachments, className }: MessageBubbleProps) {
  const isUser = message.sender_type === 'user';
  const time = new Date(message.created_at).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`${styles.bubble} ${isUser ? styles.user : styles.operator} ${className ?? ''}`}
    >
      <div className={styles.body}>{message.body}</div>
      {message.attachments && message.attachments.length > 0 && (
        <MessageAttachments attachments={message.attachments} onReload={onReloadAttachments} />
      )}
      <div className={styles.time}>{time}</div>
    </div>
  );
}
