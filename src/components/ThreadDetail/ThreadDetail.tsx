import { useEffect, useRef } from 'react';
import { useTicket } from '../../hooks/useTicket';
import { useMarkAsRead } from '../../hooks/useMarkAsRead';
import { useSendMessage } from '../../hooks/useSendMessage';
import { MessageBubble } from '../MessageBubble/MessageBubble';
import { MessageInput } from '../MessageInput/MessageInput';
import { errorMessage } from '../errorMessage';
import styles from './ThreadDetail.module.css';

export interface ThreadDetailProps {
  ticketId: string;
  onBack?: () => void;
  /** 画像を付けるボタンを出す。テナントで画像の添付が有効なときに true にする */
  allowsImageAttachments?: boolean;
  className?: string;
}

export function ThreadDetail(props: ThreadDetailProps) {
  // 別のチケットに切り替えたら、書きかけの返信、選んだ画像、エラーを引き継がない
  return <Thread key={props.ticketId} {...props} />;
}

function Thread({ ticketId, onBack, allowsImageAttachments, className }: ThreadDetailProps) {
  const { ticket, error, refetch } = useTicket(ticketId);
  const { markAsRead } = useMarkAsRead();
  const { send, loading: sending, error: sendError } = useSendMessage();

  useEffect(() => {
    markAsRead(ticketId).catch(() => {});
  }, [markAsRead, ticketId]);

  const handleSend = async (body: string, attachments?: Blob[]) => {
    await send(ticketId, body, attachments);
    await refetch();
  };

  // 画像がいくつも並んでいても、取り直すのは 1 回だけにする
  const reloading = useRef(false);
  const reloadAttachments = async () => {
    if (reloading.current) return;
    reloading.current = true;
    await refetch();
    reloading.current = false;
  };

  if (!ticket) {
    return (
      <div className={`${styles.container} ${className ?? ''}`}>
        {error ? <div className={styles.error}>エラーが発生しました</div> : <div className={styles.loading}>読み込み中...</div>}
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${className ?? ''}`}>
      <div className={styles.header}>
        {onBack && (
          <button className={styles.backButton} onClick={onBack}>
            ← 戻る
          </button>
        )}
        <h2 className={styles.title}>{ticket.title || '(無題)'}</h2>
      </div>
      <div className={styles.messages}>
        {ticket.messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} onReloadAttachments={reloadAttachments} />
        ))}
      </div>
      {/* 取り直しに失敗したときも、書きかけの返信を消さないように、やり取りは残す */}
      {error && <div className={styles.inlineError} role="alert">エラーが発生しました</div>}
      {sendError && <div className={styles.inlineError} role="alert">{errorMessage(sendError)}</div>}
      <MessageInput onSend={handleSend} disabled={sending} allowsImageAttachments={allowsImageAttachments} />
    </div>
  );
}
