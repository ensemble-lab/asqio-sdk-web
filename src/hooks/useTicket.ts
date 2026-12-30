import { useCallback, useEffect, useRef, useState } from 'react';
import { useAsqioClient } from '../context/AsqioContext';
import type { TicketWithMessages } from '../types';

export interface UseTicketResult {
  ticket: TicketWithMessages | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useTicket(ticketId: string): UseTicketResult {
  const client = useAsqioClient();
  const [loaded, setLoaded] = useState<{ ticketId: string; ticket: TicketWithMessages } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const latestRequest = useRef(0);

  const fetchTicket = useCallback(async () => {
    // 送信のあとと、画像の URL の期限切れで、取り直しが重なることがある。古い応答で上書きしない
    const request = ++latestRequest.current;
    setLoading(true);
    setError(null);
    try {
      const ticket = await client.getTicket(ticketId);
      if (request === latestRequest.current) setLoaded({ ticketId, ticket });
    } catch (e) {
      if (request === latestRequest.current) setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [client, ticketId]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  // 別のチケットに切り替えたら、読み込めるまで、前のチケットを返さない
  const ticket = loaded?.ticketId === ticketId ? loaded.ticket : null;

  return { ticket, loading, error, refetch: fetchTicket };
}
