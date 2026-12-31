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

  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(pointer: fine)' }));
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
    render(<MessageInput onSend={() => new Promise<void>((resolve) => { finish = resolve; })} />);
    fireEvent.change(textarea(), { target: { value: '本文' } });
    pressEnter();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('puts the cursor back so that the next message can be typed', async () => {
    expect(textarea()).not.toHaveFocus();

    await act(async () => finish());
    expect(textarea()).toHaveFocus();
  });

  it.each([
    ['uses a touch device, where the keyboard would open again', () => {
      vi.stubGlobal('matchMedia', () => ({ matches: false }));
    }],
    ['moved to another field', () => {
      render(<input aria-label="検索" />);
      screen.getByLabelText('検索').focus();
    }],
    ['moved to the page around the iframe', () => {
      vi.mocked(document.hasFocus).mockReturnValue(false);
    }],
    ['selected some text', () => {
      render(<p>見本の返信です。</p>);
      document.getSelection()!.selectAllChildren(screen.getByText('見本の返信です。'));
    }],
  ])('leaves the cursor alone when the user %s', async (_reason, meanwhile) => {
    meanwhile();

    await act(async () => finish());
    expect(textarea()).not.toHaveFocus();
  });
});
