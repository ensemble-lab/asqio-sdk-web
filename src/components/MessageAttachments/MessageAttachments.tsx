import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Attachment } from '../../types';
import styles from './MessageAttachments.module.css';

interface MessageAttachmentsProps {
  attachments: Attachment[];
  /** URL の期限が切れたときに、新しい URL を受け取り直す */
  onReload?: () => void;
}

/** メッセージに付いた画像の一覧。押すと画面いっぱいに表示する */
export function MessageAttachments({ attachments, onReload }: MessageAttachmentsProps) {
  const [viewedId, setViewedId] = useState<string | null>(null);
  const viewed = attachments.find((attachment) => attachment.id === viewedId);

  return (
    <div className={styles.attachments}>
      {attachments.map((attachment) => (
        <div key={attachment.id} className={styles.item} style={thumbnailSize(attachment)}>
          <AttachmentImage
            attachment={attachment}
            onReload={onReload}
            label="画像を拡大"
            buttonClassName={styles.thumbnailButton}
            className={styles.thumbnail}
            onClick={() => setViewedId(attachment.id)}
          />
        </div>
      ))}
      {viewed && <Viewer attachment={viewed} onReload={onReload} onClose={() => setViewedId(null)} />}
    </div>
  );
}

/** 画像の全体が見える大きさ。読み込む前から場所を取り、あとで一覧がずれないようにする */
function thumbnailSize({ width, height }: Attachment): CSSProperties {
  const scale = Math.min(130 / Math.max(width, 1), 200 / Math.max(height, 1));
  // 極端に細長い画像でも、押せる大きさにする
  return { width: Math.max(width * scale, 48), height: Math.max(height * scale, 48) };
}

interface ViewerProps {
  attachment: Attachment;
  onReload?: () => void;
  onClose: () => void;
}

function Viewer({ attachment, onReload, onClose }: ViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.viewer} aria-label="添付画像" onCancel={onClose}>
      <button type="button" className={styles.closeButton} aria-label="閉じる" onClick={onClose}>
        ×
      </button>
      <div className={styles.viewerBody}>
        <AttachmentImage
          attachment={attachment}
          onReload={onReload}
          label={zoomed ? '画面に合わせる' : '原寸で表示'}
          buttonClassName={zoomed ? styles.zoomedButton : styles.fittedButton}
          className={zoomed ? styles.zoomed : styles.fitted}
          onClick={() => setZoomed(!zoomed)}
        />
      </div>
    </dialog>
  );
}

interface AttachmentImageProps {
  attachment: Attachment;
  onReload?: () => void;
  label: string;
  buttonClassName: string;
  className: string;
  onClick: () => void;
}

function AttachmentImage({ attachment, onReload, label, buttonClassName, className, onClick }: AttachmentImageProps) {
  // URL はチケットを取り直すたびに変わる。表示できているあいだは同じものを使い、読み込み直さない
  const [url, setUrl] = useState(attachment.url);
  const [failedUrl, setFailedUrl] = useState<string>();
  const hasReloaded = useRef(false);

  if (failedUrl === url && attachment.url !== url) {
    setUrl(attachment.url);
  }

  const handleError = () => {
    setFailedUrl(url);
    // 自動で取り直すのは 1 回だけにする。期限切れのほかの理由でも、読み込みは失敗する
    if (attachment.url === url && !hasReloaded.current) {
      hasReloaded.current = true;
      onReload?.();
    }
  };

  if (failedUrl === url) {
    return (
      <button
        type="button"
        className={styles.retryButton}
        onClick={() => {
          setFailedUrl(undefined);
          hasReloaded.current = false;
        }}
      >
        画像を再読み込み
      </button>
    );
  }

  return (
    <button type="button" className={buttonClassName} aria-label={label} onClick={onClick}>
      <img
        className={className}
        src={url}
        alt="添付画像"
        referrerPolicy="no-referrer"
        onLoad={() => {
          hasReloaded.current = false;
        }}
        onError={handleError}
      />
    </button>
  );
}
