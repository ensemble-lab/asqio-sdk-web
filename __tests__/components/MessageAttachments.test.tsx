import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MessageBubble } from '../../src/components/MessageBubble/MessageBubble';
import type { Attachment, Message } from '../../src/types';

const attachment = (id: string, url: string): Attachment => ({
  id,
  url,
  expires_at: '2026-01-01T00:15:00Z',
  content_type: 'image/jpeg',
  byte_size: 100,
  filename: 'image-1.jpg',
  width: 1170,
  height: 2532,
});

const message = (...attachments: Attachment[]): Message => ({
  id: 'm1',
  sender_type: 'operator',
  sender_id: 'op-1',
  body: '本文',
  created_at: '2026-01-01T00:00:00Z',
  attachments,
});

const sources = () => screen.queryAllByAltText('添付画像').map((image) => image.getAttribute('src'));

describe('attachments in MessageBubble', () => {
  beforeEach(() => {
    // jsdom には dialog を開く関数がない
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
  });

  afterEach(cleanup);

  it('keeps showing the same URL when the ticket is fetched again', () => {
    const { rerender } = render(<MessageBubble message={message(attachment('a', '/old'))} />);
    rerender(<MessageBubble message={message(attachment('a', '/new'))} />);
    expect(sources()).toEqual(['/old']);

    // 拡大するときも、表示できている URL を使う
    fireEvent.click(screen.getByRole('button', { name: '画像を拡大' }));
    expect(sources()).toEqual(['/old', '/old']);
  });

  it('asks for a new URL once when the image cannot be loaded', () => {
    const onReload = vi.fn();
    const { rerender } = render(
      <MessageBubble message={message(attachment('a', '/old'))} onReloadAttachments={onReload} />,
    );

    fireEvent.error(screen.getByAltText('添付画像'));
    expect(onReload).toHaveBeenCalledTimes(1);

    rerender(<MessageBubble message={message(attachment('a', '/new'))} onReloadAttachments={onReload} />);
    expect(sources()).toEqual(['/new']);

    // 新しい URL でも読めなければ、くり返さずに、やり直すボタンを出す
    fireEvent.error(screen.getByAltText('添付画像'));
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(sources()).toEqual([]);

    fireEvent.click(screen.getByText('画像を再読み込み'));
    expect(sources()).toEqual(['/new']);
  });

  it('asks again when the URL expires after the image was shown', () => {
    const onReload = vi.fn();
    const bubble = (url: string) => (
      <MessageBubble message={message(attachment('a', url))} onReloadAttachments={onReload} />
    );
    const { rerender } = render(bubble('/1'));
    fireEvent.error(screen.getByAltText('添付画像'));
    rerender(bubble('/2'));
    fireEvent.load(screen.getByAltText('添付画像'));

    fireEvent.error(screen.getByAltText('添付画像'));
    expect(onReload).toHaveBeenCalledTimes(2);
  });

  it('opens an image, switches its size, and closes it', () => {
    render(<MessageBubble message={message(attachment('a', '/a'), attachment('b', '/b'))} />);

    fireEvent.click(screen.getAllByRole('button', { name: '画像を拡大' })[1]);
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('img')).toHaveAttribute('src', '/b');

    fireEvent.click(screen.getByRole('button', { name: '原寸で表示' }));
    expect(screen.getByRole('button', { name: '画面に合わせる' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
