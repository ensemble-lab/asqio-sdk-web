import { useState } from 'react';
import type { Ticket } from '../../types';
import { ThreadList } from '../ThreadList/ThreadList';
import { ThreadDetail } from '../ThreadDetail/ThreadDetail';
import { NewThreadForm } from '../NewThreadForm/NewThreadForm';
import styles from './AsqioSupport.module.css';

type View = { type: 'list' } | { type: 'detail'; ticketId: string } | { type: 'new' };

export interface AsqioSupportProps {
  context?: Record<string, unknown>;
  /** 画像を付けて送れるようにする。テナントで画像の添付が有効なときに true にする */
  allowsImageAttachments?: boolean;
  className?: string;
}

export function AsqioSupport({ context, allowsImageAttachments, className }: AsqioSupportProps) {
  const [view, setView] = useState<View>({ type: 'list' });

  const handleSelectTicket = (ticket: Ticket) => {
    setView({ type: 'detail', ticketId: ticket.id });
  };

  const handleNewThread = () => {
    setView({ type: 'new' });
  };

  const handleBack = () => {
    setView({ type: 'list' });
  };

  const handleCreated = (ticket: Ticket) => {
    setView({ type: 'detail', ticketId: ticket.id });
  };

  return (
    <div className={`${styles.container} ${className ?? ''}`}>
      {view.type === 'list' && (
        <ThreadList
          onSelectTicket={handleSelectTicket}
          onNewThread={handleNewThread}
        />
      )}
      {view.type === 'detail' && (
        <ThreadDetail
          ticketId={view.ticketId}
          onBack={handleBack}
          allowsImageAttachments={allowsImageAttachments}
        />
      )}
      {view.type === 'new' && (
        <NewThreadForm
          context={context}
          onCreated={handleCreated}
          onCancel={handleBack}
          allowsImageAttachments={allowsImageAttachments}
        />
      )}
    </div>
  );
}
