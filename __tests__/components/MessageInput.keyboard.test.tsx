import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
