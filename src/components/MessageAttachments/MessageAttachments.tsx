import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useAttachmentUrl, type AttachmentUrl } from '../../images/useAttachmentUrl';
import type { Attachment } from '../../types';
import styles from './MessageAttachments.module.css';

interface MessageAttachmentsProps {
  attachments: Attachment[];
  /** URL の期限が切れたときに、新しい URL を受け取り直す */
  onReload?: () => void;
}

/** メッセージに付いた画像の一覧。押すと画面いっぱいに表示する */
export function MessageAttachments({ attachments, onReload }: MessageAttachmentsProps) {
  return (
    <div className={styles.attachments}>
      {attachments.map((attachment) => (
        <AttachmentItem key={attachment.id} attachment={attachment} onReload={onReload} />
      ))}
    </div>
  );
}

function AttachmentItem({ attachment, onReload }: { attachment: Attachment; onReload?: () => void }) {
  const image = useAttachmentUrl(attachment.url, onReload);
  const [viewing, setViewing] = useState(false);

  return (
    <div className={styles.item} style={thumbnailSize(attachment)}>
      <AttachmentImage
        image={image}
        lazy
        label="画像を拡大"
        buttonClassName={styles.thumbnailButton}
        className={styles.thumbnail}
        onClick={() => setViewing(true)}
      />
      {viewing && <Viewer image={image} onClose={() => setViewing(false)} />}
    </div>
  );
}

/** 画像の全体が見える大きさ。読み込む前から場所を取り、あとで一覧がずれないようにする */
function thumbnailSize({ width, height }: Attachment): CSSProperties {
  const scale = Math.min(130 / Math.max(width, 1), 200 / Math.max(height, 1));
  // 極端に細長い画像でも、押せる大きさにする
  return { width: Math.max(width * scale, 48), height: Math.max(height * scale, 48) };
}

function Viewer({ image, onClose }: { image: AttachmentUrl; onClose: () => void }) {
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
          image={image}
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
  image: AttachmentUrl;
  /** 画面に入るまで読み込まない */
  lazy?: boolean;
  label: string;
  buttonClassName: string;
  className: string;
  onClick: () => void;
}

function AttachmentImage({ image, lazy = false, label, buttonClassName, className, onClick }: AttachmentImageProps) {
  if (image.failed) {
    return (
      <button type="button" className={styles.retryButton} onClick={image.retry}>
        画像を再読み込み
      </button>
    );
  }

  return (
    <button type="button" className={buttonClassName} aria-label={label} onClick={onClick}>
      <img
        className={className}
        // src より先に指定しないと、すぐに読み込むブラウザがある
        loading={lazy ? 'lazy' : 'eager'}
        referrerPolicy="no-referrer"
        src={image.url}
        alt="添付画像"
        onLoad={image.onLoad}
        onError={image.onError}
      />
    </button>
  );
}
