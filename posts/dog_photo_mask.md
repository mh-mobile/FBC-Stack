---
title: 'Dog Photo Mask'
date: '2026-12-23'
author: ryufuta
code:
  - repository: 'https://github.com/ryufuta/dog-photo-mask'
    description: ''
blog: 'https://ryufuta.hatenablog.jp/entry/2026/12/21/224814'
website: 'https://dog-photo-mask.ryufuta.workers.dev'
published: true
hasAudio: false
stack:
  - name: フロントエンド
    detail:
      - name: React
        version: 19.3.1
      - name: TypeScript
        version: 6.0.3
      - name: Vite
        version: 8.3.5
      - name: Tailwind CSS
        version: 4.3.4
      - name: MediaPipe Tasks Vision
        version: 1.3.0
      - name: Konva
        version: 10.9.1

  - name: テスト
    detail:
      - name: Vitest
      - name: Playwright

  - name: Linter/Formatter
    detail:
      - name: ESLint
      - name: Prettier

  - name: 外部サービス・API
    detail:
      - name: Sentry
      - name: Cloudflare Web Analytics

  - name: CI/CD
    detail:
      - name: GitHub Actions
      - name: Workers Builds

  - name: インフラ
    detail:
      - name: Cloudflare Workers
---

犬の写真に写り込んだ人の顔を自動で検出し、スタンプで隠して共有できるWebアプリです。  
検出された顔の位置は編集でき、検出されなかった顔にもスタンプを追加できます。
