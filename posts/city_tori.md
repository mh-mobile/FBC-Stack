---
title: 'CityTori'
date: '2026-12-11'
author: yokomaru
code:
  - repository: 'https://github.com/yokomaru/CityTori'
    description: ''
blog: 'https://memointhe.hatenadiary.jp/entry/2026/12/12/093116'
website: 'https://citytori.com'
published: true
hasAudio: false
stack:
  - name: フロントエンド
    detail:
      - name: Hotwire
      - name: Turbo
      - name: Stimulus
      - name: Tailwind CSS
        version: 4.3.3
      - name: Leaflet
        version: 1.9.4
      - name: Compressor.js
        version: 1.3.0
      - name: Geolocation API

  - name: バックエンド
    detail:
      - name: Ruby
        version: 4.0.10
      - name: Ruby on Rails
        version: 8.1.4.1
      - name: Active Storage
      - name: libvips

  - name: テスト
    detail:
      - name: RSpec
      - name: Capybara
      - name: Selenium WebDriver

  - name: Linter/Formatter
    detail:
      - name: RuboCop
      - name: ESLint
      - name: Prettier
      - name: Herb
      - name: Brakeman

  - name: 認証
    detail:
      - name: Google OAuth
      - name: OmniAuth

  - name: 外部サービス・API
    detail:
      - name: OpenStreetMap
      - name: Sentry

  - name: データベース
    detail:
      - name: PostgreSQL
        version: '18'

  - name: CI/CD
    detail:
      - name: GitHub Actions

  - name: インフラ
    detail:
      - name: さくらのVPS
      - name: Kamal
      - name: Docker
      - name: Cloudflare R2
---

街で見つけたものを写真に撮り、しりとりをしながら街歩きを楽しむサービスです。

スマートフォンで写真とことばを記録し、散歩のあとにタイムラインや地図で振り返れます。散歩の記録はPCでも閲覧できます。
