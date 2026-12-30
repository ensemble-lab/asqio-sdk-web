import { useRef, useState } from 'react';

/** 添付画像の URL と、読み込みの状態 */
export interface AttachmentUrl {
  url: string;
  failed: boolean;
  onLoad: () => void;
  onError: () => void;
  retry: () => void;
}

/**
 * 添付画像の期限付きの URL を扱う。
 *
 * URL はチケットを取り直すたびに変わる。表示できているあいだは同じものを使って、読み込み直さない。
 * 読み込めなくなったら、`onReload` で 1 回だけ取り直し、新しい URL に切り替える。
 */
export function useAttachmentUrl(latestUrl: string, onReload?: () => void): AttachmentUrl {
  const [url, setUrl] = useState(latestUrl);
  const [failed, setFailed] = useState(false);
  // 期限切れのほかの理由でも読み込みは失敗するので、自動の取り直しはくり返さない
  const hasReloaded = useRef(false);

  if (failed && latestUrl !== url) {
    setUrl(latestUrl);
    setFailed(false);
  }

  return {
    url,
    failed,
    onLoad: () => {
      hasReloaded.current = false;
    },
    onError: () => {
      setFailed(true);
      if (latestUrl === url && !hasReloaded.current) {
        hasReloaded.current = true;
        onReload?.();
      }
    },
    retry: () => {
      hasReloaded.current = false;
      setFailed(false);
    },
  };
}
