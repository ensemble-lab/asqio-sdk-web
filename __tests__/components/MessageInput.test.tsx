import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MessageInput } from '../../src/components/MessageInput/MessageInput';
import { toJpeg } from '../../src/images/toJpeg';

vi.mock('../../src/images/toJpeg', () => ({ toJpeg: vi.fn() }));

const file = (name: string) => new File([name], `${name}.png`, { type: 'image/png' });
const jpeg = (name: string) => new Blob([name], { type: 'image/jpeg' });

async function pick(...names: string[]) {
  const input = document.querySelector('input[type="file"]')!;
  await act(async () => {
    fireEvent.change(input, { target: { files: names.map(file) } });
  });
}

const textarea = () => screen.getByPlaceholderText('メッセージを入力...');
const removeButtons = () => screen.queryAllByRole('button', { name: '画像を外す' });

describe('MessageInput', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
    vi.mocked(toJpeg).mockImplementation(async (source) => {
      const { name } = source as File;
      if (name === 'broken.png') throw new Error('broken');
      return jpeg(name);
    });
  });

  afterEach(cleanup);

  it('has no image button unless images are allowed', () => {
    render(<MessageInput onSend={vi.fn()} />);
    expect(screen.queryByRole('button', { name: '画像を追加' })).not.toBeInTheDocument();
  });

  it('sends only the text and clears it at once when onSend returns nothing', () => {
    const onSend = vi.fn();
    render(<MessageInput onSend={onSend} />);

    fireEvent.change(textarea(), { target: { value: ' 本文 ' } });
    fireEvent.click(screen.getByText('送信'));

    expect(onSend.mock.calls).toEqual([['本文']]);
    expect(textarea()).toHaveValue('');
  });

  it('keeps the text and images when sending fails, and clears them once sent', async () => {
    const onSend = vi.fn().mockRejectedValueOnce(new Error('failed')).mockResolvedValueOnce(undefined);
    render(<MessageInput onSend={onSend} allowsImageAttachments />);
    await pick('one', 'two');
    fireEvent.click(removeButtons()[0]);
    fireEvent.change(textarea(), { target: { value: '本文' } });

    await act(async () => fireEvent.click(screen.getByText('送信')));
    expect(onSend).toHaveBeenLastCalledWith('本文', [expect.any(Blob)]);
    expect(textarea()).toHaveValue('本文');
    expect(textarea()).toBeEnabled();
    expect(removeButtons()).toHaveLength(1);

    await act(async () => fireEvent.click(screen.getByText('送信')));
    expect(textarea()).toHaveValue('');
    expect(removeButtons()).toHaveLength(0);
  });

  it('takes up to four images and tells about the rest', async () => {
    render(<MessageInput onSend={vi.fn()} allowsImageAttachments />);

    await pick('1', '2', 'broken');
    expect(removeButtons()).toHaveLength(2);
    expect(screen.getByRole('alert')).toHaveTextContent('読み込めない画像がありました');

    await pick('3', '4', '5');
    expect(removeButtons()).toHaveLength(4);
    expect(screen.getByRole('alert')).toHaveTextContent('画像は 4 枚まで送れます');
    expect(screen.getByRole('button', { name: '画像を追加' })).toBeDisabled();
  });

  it('waits for the images to be ready before sending', async () => {
    let finish = (_: Blob) => {};
    vi.mocked(toJpeg).mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    render(<MessageInput onSend={vi.fn()} allowsImageAttachments />);
    fireEvent.change(textarea(), { target: { value: '本文' } });

    await pick('slow');
    expect(screen.getByText('送信')).toBeDisabled();

    await act(async () => finish(jpeg('slow')));
    expect(screen.getByText('送信')).toBeEnabled();
  });
});
