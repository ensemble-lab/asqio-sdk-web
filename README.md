# @ensemble-lab/asqio-sdk-web

asqio の Web 向けサポート SDK。React 18+ を前提とした UI コンポーネント・Hooks・API クライアントを提供します。

## インストール

```sh
npm install @ensemble-lab/asqio-sdk-web
```

React 18 以上が peerDependency として必要です。

## セットアップ

```tsx
import { AsqioProvider, AsqioSupport } from '@ensemble-lab/asqio-sdk-web';
import '@ensemble-lab/asqio-sdk-web/styles';

// ログイン中のユーザーの JWT を返す関数。コンポーネントの外で定義する
async function getToken() {
  return await fetchYourJwt();
}

function App() {
  return (
    <AsqioProvider
      baseUrl="https://api.asqio.example.com/api/v1"
      tenantKey="your-tenant-key"
      getToken={getToken}
    >
      <AsqioSupport />
    </AsqioProvider>
  );
}
```

| 設定 | 説明 |
| --- | --- |
| `baseUrl` | asqio の API の URL。`/api/v1` まで含める |
| `tenantKey` | asqio の管理画面で決めたテナントのキー |
| `getToken` | JWT を返す非同期関数。リクエストのたびに呼ぶ |
| `appVersion` | 問い合わせに記録するアプリのバージョン（任意） |

`getToken` をコンポーネントの中で書くと、描画のたびに API クライアントが作り直され、データを取り直します。中で書くときは `useCallback` を使ってください。

ログインするユーザーが切り替わるアプリでは、`AsqioProvider` にユーザーごとの `key`（例: `key={userId}`）を付けてください。付けないと、前のユーザーの問い合わせが画面に残ることがあります。

## コンポーネント

| コンポーネント | 説明 |
| --- | --- |
| `AsqioSupport` | サポート UI の統合コンポーネント |
| `ThreadList` | チケット一覧 |
| `ThreadDetail` | チケット詳細・メッセージ表示 |
| `MessageBubble` | 個別メッセージの吹き出し |
| `MessageInput` | メッセージ入力フォーム |
| `NewThreadForm` | 新規チケット作成フォーム |

### 画像の添付

`allowsImageAttachments` を付けると、新規お問い合わせと返信に、画像を付けるボタンが出ます (v0.3.0 以降。既定は `false`)。

```tsx
<AsqioSupport allowsImageAttachments />
```

- asqio の管理画面で、テナントの画像の添付も有効にしてください。無効のまま画像を送るとエラーになります。
- 1 通に 4 枚まで付けられます。長い辺が 3,000 px を超える画像は縮め、JPEG に変換して送ります。位置情報などの撮影情報と、元のファイル名は送りません。
- 選べる画像の形式は、ブラウザが表示できるものです。HEIC は Safari では選べますが、Chrome などでは読み込めないと表示します。
- 運営者が返信に付けた画像は、この設定に関係なく表示します。
- `ThreadDetail`、`NewThreadForm`、`MessageInput` を直接使うときも、同じ名前の prop で有効にできます。
- Content Security Policy を設定しているサイトでは、`img-src` に `blob:` (選んだ画像の表示) と、添付画像の URL のオリジンを足してください。

`AsqioClient` や Hooks で直接送るときは、`attachments` に JPEG の `Blob` を渡します。この場合は、縮小や撮影情報の削除はせず、そのまま送ります。

## Hooks

| Hook | 説明 |
| --- | --- |
| `useTopics` | トピック一覧を取得 |
| `useTickets` | チケット一覧を取得 |
| `useTicket` | 単一チケットを取得 |
| `useCreateTicket` | チケットを作成 |
| `useMessages` | メッセージ一覧を取得 |
| `useSendMessage` | メッセージを送信 |
| `useMarkAsRead` | チケットを既読にする |
| `useUnreadCount` | 未読数を取得 |

## API クライアント

Hooks を使わずに直接 API を呼び出す場合は `AsqioClient` を利用できます。

```ts
import { AsqioClient } from '@ensemble-lab/asqio-sdk-web';

const client = new AsqioClient({
  baseUrl: 'https://api.asqio.example.com/api/v1',
  tenantKey: 'your-tenant-key',
  getToken, // セットアップの例と同じ関数
});

const { tickets, meta } = await client.getTickets();
```

## テーマカスタマイズ

CSS カスタムプロパティ (`--asqio-*`) でスタイルをカスタマイズできます。

```css
:root {
  --asqio-primary-color: #4f46e5;
  --asqio-border-color: #e5e7eb;
}
```

## 開発

```sh
npm install           # 依存関係のインストール
npm run build         # ビルド
npm run typecheck     # 型チェック
npm run test          # テスト実行
npm run test:watch    # テスト (ウォッチモード)
```

## ライセンス

MIT
