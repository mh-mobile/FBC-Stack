![fbc_logo](./public/images/fbcstack_ogp.png)



# FBC-Stack

![Vercel](http://therealsujitk-vercel-badge.vercel.app/?app=fbc-stack) ![License](https://img.shields.io/badge/license-MIT-blue)

FBC Stackは、FBC(Fjord Boot Camp)の卒業生が作成したサービスの技術スタックデータベースです。
サービスを構成するツール（技術要素）について紹介しています。


# MCPサーバ

AIエージェントから、サービスや技術スタックを検索できるリモートMCPサーバを公開しています（読み取り専用・認証なし）。

エンドポイント（Streamable HTTP）: `https://fbc-stack.vercel.app/api/mcp`

## Claude Code

```
$ claude mcp add -s user --transport http fbc-stack https://fbc-stack.vercel.app/api/mcp
```

`-s user` を付けるとどのディレクトリからでも使えます（省略するとそのディレクトリだけ）。

## Codex CLI

```
$ codex mcp add fbc-stack --url https://fbc-stack.vercel.app/api/mcp
```

## Gemini CLI

```
$ gemini mcp add --transport http fbc-stack https://fbc-stack.vercel.app/api/mcp
```

## VS Code（GitHub Copilot）

```
$ code --add-mcp '{"name":"fbc-stack","type":"http","url":"https://fbc-stack.vercel.app/api/mcp"}'
```

## Cursor

`~/.cursor/mcp.json` に追加します。

```json
{
  "mcpServers": {
    "fbc-stack": { "url": "https://fbc-stack.vercel.app/api/mcp" }
  }
}
```

## Claude（Web・Desktop）

設定 → コネクタ → カスタムコネクタを追加 で、URL に `https://fbc-stack.vercel.app/api/mcp` を入力します。

## その他のクライアント

リモートMCPサーバ（Streamable HTTP）に対応したクライアントなら、上記のURLを登録すれば使えます。

登録後は「FBC StackでRailsとHotwireを使っているサービスを探して」のように話しかけると、AIエージェントがツールを呼び出します。

## 提供ツール

| ツール | 内容 |
| --- | --- |
| `search_services` | キーワード・技術・登録年でサービスを検索 |
| `get_service` | サービスの技術スタック・リポジトリ・似たサービス |
| `list_technologies` | 技術の採用数ランキング（全期間・年別） |
| `get_technology` | 技術の採用推移・よく併用される技術・採用サービス |


# 技術スタック

[![FBCStack](http://img.shields.io/badge/FBC-Stack-0690fa.svg?style=flat)](https://fbc-stack.vercel.app/posts/fbc_stack)

<img src="https://fbc-stack.vercel.app/api/images/fbc_stack" width="600"/>


# 使い方

## インストール

```
$ npm i
```

## 開発環境の起動

```
$ npm run dev
```

## 本番環境の起動
```
$ npm run build
$ npm run start
```

## Linterの実行

```
$ npm run lint
```

## Formatterの実行

```
$ npm run format
```

## テスト

```
$ npm run e2e
```

## 本番環境設定

OGP用のURLとGAの設定を環境変数で設定します。

| 環境変数 | 説明 |
| --- | --- |
| NEXT_PUBLIC_BASE_URL | デプロイ先のベースURL (ex: https://example.com) |
| NEXT_PUBLIC_GA_ID　| Google AnalyticsのトラッキングID |



# Author

* [GitHub](https://github.com/mh-mobile)
* [Qiita](https://qiita.com/mh_mobiler)
* [Zenn](https://zenn.dev/mh)
* [Twitter](https://twitter.com/mh_mobiler)

# ライセンス

本ソフトウェアは、MITライセンスの元提供されています。
