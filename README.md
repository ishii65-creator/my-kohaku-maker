# マイ紅白メーカー（第77回 NHK紅白歌合戦 出場歌手リスト作成ツール）

ブラウザ上で「自分だけの第77回 NHK紅白歌合戦」の出場歌手・曲名リストを作成し、SNS（X / Bluesky 等）にシェアしやすい高画質PNG画像・A4縦1枚PDFとして出力できる静的Webアプリです。Google Apps Script（GAS）Webアプリ経由でのスプレッドシート自動集計にも対応しています。

## 主な機能

- **公式番組風の出場歌手一覧ポスター生成**
  - 紅組（最大21組）・白組（最大22組）・特別企画（最大4組）・合計最大47組の枠数上限を常時表示＆自動制御
  - 四隅の和柄（市松模様・青海波）SVG・タイトル内「紅」「白」丸ロゴ・マイク＆音符イラスト・並び順連動注記
  - 比率切替（`4:5` X/Bluesky最適・`1:1` 正方形・`9:16` ストーリー/壁紙）とフル47組自動フィット
- **歌手・楽曲検索＆カバー曲対応**
  - 歌手マスター182組（2025年終了時点の出場回数基準）・楽曲マスター287曲を収録
  - 五十音タブ・ひらがな/カタカナ/英字/略称の正規化あいまい検索・ジャンル/世代/出場傾向フィルタ
  - 代表曲サジェスト・全楽曲からのカバー曲選択（原曲歌手名を自動付与）・曲名ナシ登録・自由入力
- **出力・シェア＆GAS記録**
  - 高解像度PNG保存（`html-to-image` `pixelRatio: 2.5`）
  - A4縦1枚PDF保存（`window.print()` 専用印刷レイアウト）
  - X（Twitter）シェアインテント＆テキスト一覧コピー
  - GAS WebアプリへのPOST自動記録（`Content-Type: text/plain;charset=utf-8`・10秒クールダウン＆重複防止）

## 技術スタック

- React + TypeScript + Vite
- Tailwind CSS v4
- `lucide-react` / `html-to-image`
- Google Apps Script（任意：[`gas/Code.gs`](./gas/Code.gs)）

## ローカル起動

```bash
npm install
npm run dev
```

ビルド確認：

```bash
npm run lint
npm run build
```

## Googleスプレッドシート（GAS）連携

1. Googleスプレッドシートを新規作成し、「拡張機能」→「Apps Script」に [`gas/Code.gs`](./gas/Code.gs) を貼り付けます。
2. 「デプロイ」→「新しいデプロイ」→「ウェブアプリ」（実行ユーザー：自分、アクセスできるユーザー：全員）で発行されたURLを環境変数 `VITE_GAS_ENDPOINT` に設定します（[`.env.example`](./.env.example) 参照）。
3. `VITE_GAS_ENDPOINT` が未設定でもエラーにならず、ローカルで画像保存まで動作します。

## デプロイ（Vercel / Cloudflare Pages / GitHub Pages）

- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**: `VITE_GAS_ENDPOINT`（任意）
