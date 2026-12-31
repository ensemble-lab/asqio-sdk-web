import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MessageInput } from '../../src/components/MessageInput/MessageInput';

const onSend = vi.fn();
const textarea = () => screen.getByPlaceholderText('メッセージを入力...');
/** 既定の動き (改行や変換の確定) を止めなかったら true */
const pressEnter = (init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(textarea(), { key: 'Enter', keyCode: 13, ...init });

describe('MessageInput keyboard', () => {
  beforeEach(() => {
    onSend.mockClear();
    render(<MessageInput onSend={onSend} />);
    fireEvent.change(textarea(), { target: { value: '日本語' } });
  });

  afterEach(cleanup);

  it.each([
    ['during the composition', { isComposing: true }],
    ['after it, as Safari does', { keyCode: 229 }],
  ])('does not send on the Enter that confirms an IME conversion, sent %s', (_browser, init) => {
    expect(pressEnter(init)).toBe(true);

    expect(onSend).not.toHaveBeenCalled();
    expect(textarea()).toHaveValue('日本語');
  });

  it('sends on any other Enter', () => {
    expect(pressEnter()).toBe(false);

    expect(onSend.mock.calls).toEqual([['日本語']]);
    expect(textarea()).toHaveValue('');
  });

  it('leaves Shift + Enter for a line break', () => {
    expect(pressEnter({ shiftKey: true })).toBe(true);

    expect(onSend).not.toHaveBeenCalled();
    expect(textarea()).toHaveValue('日本語');
  });
});

describe('MessageInput focus after sending', () => {
  let finish = () => {};

  /** 本文を打って Enter で送り、送信中の状態にする */
  function send({ mouse }: { mouse: boolean }) {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(pointer: fine)' && mouse }));
    render(<MessageInput onSend={() => new Promise<void>((resolve) => { finish = resolve; })} />);
    fireEvent.change(textarea(), { target: { value: '本文' } });
    textarea().focus();
    pressEnter();

    // ブラウザは止めた欄からカーソルを外すが、jsdom は外さないので、同じ状態を作る
    const elsewhere = document.body.appendChild(document.createElement('button'));
    elsewhere.focus();
    elsewhere.remove();
  }

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('puts the cursor back so that the next message can be typed', async () => {
    send({ mouse: true });
    expect(textarea()).not.toHaveFocus();

    await act(async () => finish());
    expect(textarea()).toHaveFocus();
  });

  it('leaves the keyboard closed on touch devices', async () => {
    send({ mouse: false });

    await act(async () => finish());
    expect(textarea()).not.toHaveFocus();
  });

  it('does not take the cursor from where the user moved it', async () => {
    send({ mouse: true });
    render(<input aria-label="検索" />);
    screen.getByLabelText('検索').focus();

    await act(async () => finish());
    expect(screen.getByLabelText('検索')).toHaveFocus();
  });
});
