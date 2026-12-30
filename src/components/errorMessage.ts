import { AsqioError } from '../client/errors';

/** 送信に失敗したときに、画面に出す文 */
export function errorMessage(error: Error): string {
  switch (error instanceof AsqioError ? error.code : undefined) {
    case 'ATTACHMENTS_DISABLED':
      return '現在、画像は送信できません。画像を外して送信してください';
    case 'TOO_MANY_ATTACHMENTS':
    case 'ATTACHMENT_TOO_LARGE':
    case 'UNSUPPORTED_MEDIA_TYPE':
    case 'ATTACHMENT_INVALID':
      return '送信できない画像があります。別の画像を選んでください';
    case 'TEMPORARILY_UNAVAILABLE':
      return '画像を送信できませんでした。しばらくしてからもう一度お試しください';
    default:
      return '送信に失敗しました';
  }
}
