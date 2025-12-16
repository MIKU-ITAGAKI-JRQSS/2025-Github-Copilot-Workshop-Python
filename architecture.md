# Pomodoro Timer - アーキテクチャ概要

この文書は、本プロジェクトで作成するポモドーロタイマーWebアプリのアーキテクチャ案をまとめたものです。実装方針、主要コンポーネント、API、テスト容易化のための設計改善点、デプロイ方針を記載します。

## 概要
- バックエンド：Flask（ページレンダリングとJSON API）
- フロントエンド：HTML / CSS / JavaScript（主要ロジックはクライアント側、Web Workerで精度確保）
- 永続化：SQLite + SQLAlchemy（軽量、テストでインメモリ差し替え可能）

クライアント側でタイマーの経過計測とUI制御を行い、サーバーは設定・履歴・共有（同期）APIを提供する責務とします。

## 高レベル構成

- Backend (Flask)
  - ルーティングとテンプレート（`/` -> `index.html`）
  - JSON API（設定・履歴のCRUD、セッション開始/終了）
  - アプリファクトリ方式で初期化（`create_app(config=None)`）

- Frontend
  - 単一ページ寄りのUI（タイマー表示、コントロール、設定、履歴）
  - 精度確保のためのWeb Worker（`static/js/worker.js`）
  - Notification API と音再生（ラッパーサービス経由で抽象化）
  - 状態キャッシュは `localStorage`、ネットワーク復帰時に同期

- Data
  - SQLite + SQLAlchemy（モデル例：`Session`, `Setting`）
  - テスト時はインメモリDB（`sqlite:///:memory:`）に差し替え

## 推奨APIエンドポイント（例）

- `POST /api/timer/start` — セッション開始（サーバー記録オプション）
- `POST /api/timer/stop` — セッション停止、履歴保存
- `GET /api/history` — 過去セッション一覧（ページング可能）
- `GET/POST /api/settings` — ユーザー設定の取得・更新

API はシンプルな JSON 入出力を採用し、入力バリデーションを行います（`marshmallow` や `pydantic` を検討）。

## 推奨ディレクトリ/ファイル構成

- `app.py` / `create_app()` — Flask エントリ（ファクトリ）
- `models.py` — SQLAlchemy モデル
- `repositories/` — DBアクセス抽象化（リポジトリパターン）
- `services/` — Notification, Sound, Clock など外部依存のラッパー
- `timer.py` — タイマーの純粋ロジック（副作用なしの関数群）
- `templates/index.html` — メインUI（Jinja minimal）
- `static/js/` — `timer.js`, `worker.js`, `api.js`, `services/*.js`
- `static/css/` — スタイル定義
- `tests/` — `pytest` テスト群、`conftest.py` にフィクスチャ
- `requirements.txt`, `requirements-test.txt`, `Dockerfile`, `README.md`

## テスト容易化のための設計改善点（必須推奨）

1. アプリファクトリ化：`create_app(config=None)` を実装し、テスト用設定を注入できるようにする。
2. 依存注入（DI）：DBセッション、設定、通知サービスなどを外部参照せず注入可能にする。
3. タイマー論理の分離：UI・タイマー表示と計時ロジックを分離し、`timer.py` の純関数をユニットテストでカバーする。
4. Clock 抽象化：`Clock.now()` などのインターフェースを作り、テストで時間を固定/進行させられるようにする。
5. リポジトリレイヤー：SQLAlchemyを直接散らさずリポジトリ経由でDB操作を行う（モック差し替え容易）。
6. 外部APIのラッパー化：Notification、`localStorage`、音再生などは `services/` に集約しテストで置換可能にする。
7. 小さな純関数優先：副作用はサービス層にまとめ、ロジックは関数化して単体でテスト可能にする。
8. フロントJSテスト：計算ロジックはJestで、E2EはPlaywright/Cypressで検証。Web Workerは抽象化してユニットテスト可能にする。

## テスト / CI

- `pytest` を採用。`conftest.py` にテスト用 `app` / `client` / `db_session` フィクスチャを用意。
- GitHub Actions で `lint` と `pytest` を自動実行。

## デプロイ方針

- 開発：`flask run` または `python -m` でローカル起動
- 本番：`Gunicorn` + `Nginx`（あるいは Docker コンテナ化）を推奨

## 拡張案

- WebSocket（`Flask-SocketIO`）で複数デバイス間のリアルタイム同期
- ユーザー認証を追加しクラウド同期（Postgres 等）へ拡張
- 統計ダッシュボードやCSVエクスポート機能

## 次の短期作業（推奨順）

1. `create_app()` と最小ルート（`/`）を実装する。
2. `timer.py` に純粋ロジックを実装しユニットテストを書く。
3. Web Worker と `static/js/timer.js` を作成してブラウザで精度確認。
4. `/api/settings`, `/api/history` の実装とフロント接続。

---

この案に基づき、必要なら `create_app` の雛形、`timer.py` のサンプル、`conftest.py` のフィクスチャなどを順に生成します。どれを最初に作成しますか？
