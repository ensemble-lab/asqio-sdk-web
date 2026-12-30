import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsqioClient } from '../../src/client/AsqioClient';

const fetchMock = vi.fn();
const images = [
  new Blob(['one'], { type: 'image/jpeg' }),
  new Blob(['two'], { type: 'image/jpeg' }),
];

function sentRequest() {
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
  return { url, headers: init.headers, body: init.body };
}

async function contents(form: FormData) {
  return Promise.all(
    Array.from(form.entries(), async ([name, value]) => {
      if (typeof value === 'string') return [name, value];
      const text = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsText(value);
      });
      return [name, value.name, value.type, text];
    }),
  );
}

describe('sending attachments', () => {
  let client: AsqioClient;

  beforeEach(() => {
    fetchMock.mockResolvedValue({ ok: true, status: 201, json: async () => ({ id: 'id-1' }) });
    vi.stubGlobal('fetch', fetchMock);
    client = new AsqioClient({ baseUrl: 'https://api.example.com/api/v1', tenantKey: 'key', getToken: async () => 'token' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('sends a reply with images as form data', async () => {
    await client.sendMessage('t1', { body: 'こんにちは', attachments: images });

    const { url, headers, body } = sentRequest();
    expect(url).toBe('https://api.example.com/api/v1/tickets/t1/messages');
    expect(headers).toMatchObject({ Authorization: 'Bearer token', 'X-Tenant-Key': 'key' });
    // 区切りの文字列は、ブラウザが付ける
    expect(headers).not.toHaveProperty('Content-Type');
    expect(await contents(body as FormData)).toEqual([
      ['message[body]', 'こんにちは'],
      ['message[attachments][]', 'image-1.jpg', 'image/jpeg', 'one'],
      ['message[attachments][]', 'image-2.jpg', 'image/jpeg', 'two'],
    ]);
  });

  it('sends the context of a new ticket as one JSON string', async () => {
    const context = { source: 'settings', 'a[b] "c"': { nested: '日本語' } };

    await client.createTicket({ message: '本文', topic_id: 'topic-1', context, attachments: images.slice(0, 1) });

    const form = sentRequest().body as FormData;
    expect(form.get('message[body]')).toBe('本文');
    expect(form.get('topic_id')).toBe('topic-1');
    expect(form.get('platform')).toBe('web');
    expect(JSON.parse(form.get('context') as string)).toEqual(context);
    expect(form.getAll('message[attachments][]')).toHaveLength(1);
    expect(form.has('message')).toBe(false);
    expect(form.has('title')).toBe(false);
    expect(form.has('attachments')).toBe(false);
  });

  it.each([undefined, []])('keeps sending JSON without images (%j)', async (attachments) => {
    await client.sendMessage('t1', { body: '本文', attachments });
    expect(sentRequest().headers['Content-Type']).toBe('application/json');
    expect(sentRequest().body).toBe('{"message":{"body":"本文"}}');

    fetchMock.mockClear();
    await client.createTicket({ message: '本文', attachments });
    const body = JSON.parse(sentRequest().body as string);
    // 画像の添付に対応していないサーバーも受け取れるように、message は文字列のまま送る
    expect(body.message).toBe('本文');
    expect(body).not.toHaveProperty('attachments');
  });
});
