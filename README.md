![fbc_logo](./public/images/fbcstack_ogp.png)



# FBC-Stack

![Vercel](http://therealsujitk-vercel-badge.vercel.app/?app=fbc-stack) ![License](https://img.shields.io/badge/license-MIT-blue)

FBC Stackは、FBC(Fjord Boot Camp)の卒業生が作成したサービスの技術スタックデータベースです。
サービスを構成するツール（技術要素）について紹介しています。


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



# MCPサーバ

サービスや技術スタックをAIエージェントから検索できるリモートMCPサーバ（読み取り専用・認証なし）を公開しています。

- エンドポイント（Streamable HTTP）: `https://fbc-stack.vercel.app/api/mcp`
- ツール: `search_services` / `get_service` / `list_technologies` / `get_technology`

| クライアント | 登録方法 |
| --- | --- |
| Claude Code | `claude mcp add -s user --transport http fbc-stack https://fbc-stack.vercel.app/api/mcp` |
| Codex CLI | `codex mcp add fbc-stack --url https://fbc-stack.vercel.app/api/mcp` |
| Gemini CLI | `gemini mcp add --transport http fbc-stack https://fbc-stack.vercel.app/api/mcp` |
| その他 | 設定ファイルやコネクタ設定にエンドポイントのURLを登録 |


# Author

* [GitHub](https://github.com/mh-mobile)
* [Qiita](https://qiita.com/mh_mobiler)
* [Zenn](https://zenn.dev/mh)
* [Twitter](https://twitter.com/mh_mobiler)

# ライセンス

本ソフトウェアは、MITライセンスの元提供されています。
