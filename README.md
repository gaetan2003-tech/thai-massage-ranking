# 全国タイマッサージ店ランキング（thai-massage-ranking.com）

静的サイト（`index.html` + `data/shops.json`）を Cloudflare Pages で公開し、
店舗データは Decap CMS の管理画面（`/admin`）から編集できる構成です。
管理画面で保存すると GitHub にコミットされ、Cloudflare Pages が自動で再デプロイします。

```
index.html          … ランキングページ本体（data/shops.json を読み込んで描画）
data/shops.json     … 店舗データ23店＋エリア別イチオシ（管理画面の編集対象）
admin/index.html    … Decap CMS 管理画面
admin/config.yml    … Decap CMS 設定（★repo の置き換えが必要）
images/hero.webp    … ヒーロー画像
```

## 手順1：GitHub リポジトリ作成

1. GitHub で新規リポジトリ `thai-massage-ranking` を作成（Public / Private どちらでも可）。
2. このフォルダの中身をリポジトリ直下に push する。

   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/thai-massage-ranking.git
   git push -u origin main
   ```

3. `admin/config.yml` の `repo: YOUR_GITHUB_USERNAME/thai-massage-ranking` を
   実際のユーザー名に置き換えて push し直す。

## 手順2：Cloudflare Pages 接続

1. Cloudflare ダッシュボード → Workers & Pages → Create → Pages →
   「Connect to Git」で上記リポジトリを選択。
2. ビルド設定は **フレームワーク: None／ビルドコマンド: 空欄／
   ビルド出力ディレクトリ: `/`（ルート）**。
3. Deploy すると `https://thai-massage-ranking.pages.dev` のようなURLで公開される。
   以後は `main` ブランチへ push するたびに自動デプロイ。

## 手順3：独自ドメイン thai-massage-ranking.com の接続

1. ドメインを取得する（お名前.com、Cloudflare Registrar など）。
   Cloudflare Registrar で取得すると DNS 設定が一番簡単。
2. 他社で取得した場合は、Cloudflare にサイト（ゾーン）を追加し、
   レジストラ側のネームサーバーを Cloudflare 指定のものに変更する。
3. Pages プロジェクト → Custom domains → 「Set up a custom domain」で
   `thai-massage-ranking.com` を追加（DNS レコードは自動作成）。
   あわせて `www.thai-massage-ranking.com` も追加しておくと安心。
4. 数分〜数十分で https://thai-massage-ranking.com が表示されるようになる
   （SSL 証明書も自動発行）。

## 手順4：Decap CMS の GitHub OAuth 設定

Decap CMS は GitHub ログインで編集権限を確認するため、OAuth の中継役
（小さな Cloudflare Worker）が1つ必要です。無料枠で動きます。

1. OAuth プロキシ用 Worker をデプロイする。
   例： [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth)
   （Decap CMS 互換の認証 Worker。README の手順どおりにデプロイ）。
2. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App：
   - Homepage URL: `https://thai-massage-ranking.com`
   - Authorization callback URL: `https://<WorkerのURL>/callback`
   作成後に表示される Client ID / Client Secret を控える。
3. Worker の環境変数（Secrets）に `GITHUB_CLIENT_ID` と
   `GITHUB_CLIENT_SECRET` を設定する（sveltia-cms-auth の README 参照）。
4. `admin/config.yml` のコメントアウトされている2行を有効化し、
   Worker の URL に置き換えて push する。

   ```yaml
   backend:
     name: github
     repo: YOUR_GITHUB_USERNAME/thai-massage-ranking
     branch: main
     base_url: https://<WorkerのURL>
     auth_endpoint: auth
   ```

5. https://thai-massage-ranking.com/admin を開き、
   「Login with GitHub」でログインできれば完了。

## 店舗データの編集について

- 管理画面で店舗の追加・編集・並び替えをして保存すると、
  `data/shops.json` が更新され、数十秒〜数分でサイトに反映されます。
- **順位（rank）** が表示順の基準です。順位を変えたら重複しないよう調整してください。
- **編集部おすすめ固定（featured）** を ON にした店は、どの並び替えでも
  先頭（順位順）に固定表示されます。現在は横浜の3店が ON です。
- 評価・口コミ件数が空欄の店は「―／口コミ集計なし」と表示されます。
- エリア区分（region）の「関東」フィルターには神奈川・横浜の店も含まれます。

## ローカル確認

```bash
python3 -m http.server 8000
# ブラウザで http://localhost:8000/ を開く
```

※ `index.html` をファイルとして直接開くと `data/shops.json` の読み込み
（fetch）がブロックされるため、必ず HTTP サーバー経由で確認してください。
