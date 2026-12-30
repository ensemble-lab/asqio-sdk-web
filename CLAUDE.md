# asqio-sdk-web

asqio の Web 向けサポート SDK（`@ensemble-lab/asqio-sdk-web`）。React 18+ を前提とした UI コンポーネント・Hooks・API クライアントを提供する。

## Tech Stack

- **Language**: TypeScript 5.7+
- **UI**: React 18+ (peerDependency)
- **Bundler**: tsup (ESM + CJS dual export)
- **Test**: Vitest + @testing-library/react + jsdom
- **Styling**: CSS Modules (`.module.css`)

## Project Structure

```
src/
├── types/          # TypeScript 型定義 (models, api, config)
├── client/         # API クライアント (AsqioClient, errors, device-info)
├── context/        # React Context / Provider (AsqioProvider)
├── hooks/          # React Hooks (useTickets, useTicket, useSendMessage, etc.)
├── images/         # 送る画像の変換と、選んだ画像の状態
├── components/     # UI コンポーネント (ThreadList, ThreadDetail, etc.)
│   └── */          # 各コンポーネントは ComponentName/ ディレクトリに .tsx + .module.css
└── index.ts        # Public API エントリポイント
__tests__/
├── client/         # AsqioClient テスト
├── hooks/          # Hooks テスト
└── components/     # コンポーネントテスト
```

## Commands

```sh
npm run build       # tsup でビルド (dist/ に出力)
npm run typecheck   # tsc --noEmit で型チェック
npm run test        # vitest run でテスト実行
npm run test:watch  # vitest でウォッチモード
```

## Conventions

- コンポーネントは `src/components/ComponentName/ComponentName.tsx` + `.module.css` の構成
- CSS カスタムプロパティ (`--asqio-*`) でテーマカスタマイズ可能
- Hooks は `loading` / `error` / `data` パターンで統一
- API 仕様は `../asqio-backend/contracts/openapi/openapi.yaml` に準拠
- エラーコードは `../asqio-backend/contracts/schema/error-codes.json` に準拠

## 画像の添付

- 送るボタンは `allowsImageAttachments` のときだけ出す (既定は `false`)。受け取った画像は、この設定に関係なく表示する
- 選んだ画像は `toJpeg` で JPEG に作り直す。長い辺 3,000 px・5 MB 以内に縮める。作り直すので、位置情報などの撮影情報は残らない
- 画像があるときだけ FormData で送る。画像がないときの JSON は変えない。`context` は、JSON で送るときはオブジェクト、FormData で送るときは JSON の文字列 1 つにする
- 添付の URL は期限付きで、チケットを取り直すたびに変わる。表示できているあいだは同じ URL を使い、読み込めなくなったときだけ取り直す
- 添付画像は `<img>` で表示する。`fetch` や canvas で読むと、保存先の CORS の設定が要る
- `toJpeg` は canvas を使うので、jsdom ではテストできない。変えたときは実際のブラウザ (Chrome と Safari) で、向き・透過・HEIC・大きな写真・壊れたファイルを確かめる

## API Spec Reference

バックエンドの OpenAPI 仕様は `../asqio-backend/contracts/openapi/openapi.yaml` にある。型定義やエンドポイントの変更時は必ず参照すること。
