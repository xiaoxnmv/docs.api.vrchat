---
outline: deep
description: "kipfel.link ビデオ解析 API 概要：ベース URL、エンドポイント早見表、Unity UA 分岐ルール、エラーコード一覧と非対応プラットフォーム。"
prev:
  text: "ホーム"
  link: "/ja/"
next:
  text: "v1 コア API"
  link: "/ja/video-parser/v1"
---

# API 概要・基本仕様

VRChat プレイヤーやワールド制作者向けの無料メディア解析サービスです。動画・音楽の直リンク再生から、Bilibili 弾幕、文字単位のカラオケ歌詞、GPU ジャケット画像、事前登録（プレベイク）式のワールド点歌スロットまで対応しています。

## ベース URL

| 接続先 | URL | 用途 |
|---|---|---|
| **メイン** | `https://api.kipfel.link` | 通常はこちらを使用してください |
| **予備** | `https://api.kipfel.vrchat.org.cn` | ネットワーク環境によってメインに繋がらない場合の予備 |

---

## どのエンドポイントを使うべき？

作りたいギミックに合わせて、以下の早見表から選んでください：

| やりたいこと | 使うエンドポイント | 詳細ページ |
|---|---|---|
| 動画・音楽の直リンクだけ取得したい（または基本 JSON） | `/v1/vrc`・`/v1/music` | [v1 コア API](/ja/video-parser/v1) |
| 伴奏（カラオケ）・ボーカル音量・CDN 回線を指定したい | `track=acc`・`vocal`・`cdn` | [v1 コア API](/ja/video-parser/v1#music-playback) |
| Bilibili の弾幕コメントを取得したい | `/v3/vrc-danmaku` | [v3 弾幕・歌詞・カバー](/ja/video-parser/v3#danmaku) |
| 文字単位歌詞（`words`）とジャケット画像を取得したい | `/v3/vrc-lyric` | [v3 弾幕・歌詞・カバー](/ja/video-parser/v3#lyric) |
| シェーダーで BC1 GPU ジャケットを復号したい | `/cover-gpu.png`・`/s/{i}/cover-gpu.png` | [v3 弾幕・歌詞・カバー](/ja/video-parser/v3#bc1-cover) |
| 動画も音楽も 1 つの URL で自動振り分けしたい | `/v4/vrc`・`/v4/url` | [v4 統合エンドポイント](/ja/video-parser/v4) |
| 網易雲（NetEase）プレイリストを読み込みたい | `/v1/playlist`・`/v4/playlist` | [プレイリスト・スロット・検索](/ja/video-parser/advanced#playlist) |
| ワールドに固定 `VRCUrl` を焼いて選曲機能を作りたい | `/p`・`/poll`・`/s/{i}`・`/sell/{i}` | [プレイリスト・スロット・検索](/ja/video-parser/advanced#slot-relay) |
| ワールド内から直接曲や動画を検索したい | `/search`・`/v4/search` | [プレイリスト・スロット・検索](/ja/video-parser/advanced#search) |

---

## Unity User-Agent による分岐ルール

<FlowDiagram variant="ua-branch" />

::: warning VRChat では「2 回の別リクエスト」になります
- **プレイヤーとギミックは別々**：動画プレイヤー本体（UA に `Unity` を含まない）と、歌詞・弾幕取得スクリプト（UA に `Unity` を含む）は、それぞれ**独立してリクエスト**を送ります。
- **ブラウザや外部スクリプトで JSON を取るには**：v3 / v4 は `json=1` を付けます。v1 は `-json` サフィックス（`/v1/vrc-json` 等）、`json=1`、または `Accept: application/json` ヘッダーで取得できます。
- v3 / v4 では `Accept` や `format` ヘッダーによる JSON 判定は行われません。
:::

---

## エラーレスポンスと「ソフトエラー」

### エラー形式の違い

- **v1 / v3 / v4** は JSON 内に `status` フィールドを含みます：

```json
{
  "error": true,
  "status": 400,
  "code": "PARSE_ERROR",
  "message": "解析に失敗しました。URL を確認してください"
}
```

- **スロットリレー系**（`/p`・`/poll`・`/slots`・`/pocl`・`/s/{n}`・`/sell/{n}`・`/video-info/{n}`）は `error`・`code`・`message`（場合により `details`）のみを返し、**`status` フィールドはありません**。HTTP ステータスコードはヘッダーから直接読み取ってください。

### 主なエラーコード一覧

| code | HTTP | 意味 |
|---|---|---|
| `METHOD_NOT_ALLOWED` | 405 | `url` パラメータが指定されていません |
| `IM_A_TEAPOT` | 418 | `url` パラメータが空です |
| `INVALID_URL` / `UNSUPPORTED_PLATFORM` | 422 | 無効な URL、または非対応のプラットフォームです |
| `CONTENT_RESTRICTED` | 451 | 制限対象のコンテンツです |
| `PARSE_ERROR` | 400 / 403 | 再生または非 Unity JSON の解析失敗（ルールブロック時は 403） |
| `INVALID_WORLD` / `INVALID_POOL` | 400 | ワールド ID またはプール名が不正です |
| `INVALID_INPUT` / `INVALID_LIST_SCOPE` | 400 | リスト元が未指定、または `scope` が不正です |
| `UNSUPPORTED_PLAYLIST` | 400 | 非対応のプレイリストプラットフォームです |
| `WORLD_OR_SLOT_NOT_FOUND` | 404 | ワールドまたはスロット番号が見つかりません |
| `WORLD_DISABLED` | 403 | このワールド ID は無効化されています |
| `SLOT_POOL_FULL` | 409 | プールが満杯で、既存スロットが保護期間中です |
| `SLOT_MEDIA_ERROR` | 502 | スロットに紐づくメディア直リンクの解決に失敗しました |
| `INVALID_TRACK` / `INVALID_VOCAL_LEVEL` | 400 | `track` または `vocal`（`0`〜`100` の整数）が不正です |
| `ACCOMPANIMENT_UNAVAILABLE` | 422 | 伴奏が利用できません（インスト曲や会員限定など） |
| `STEMS_NOT_READY` | 503 | 伴奏を処理中です。数秒後に同じ URL を再試行してください |

::: tip 「ソフトエラー」に注意
- **v3 / v4 の Unity 分岐**：パラメータ検証を通過した後は、内部で解析に失敗しても HTTP 200・`success: true` の空データ（弾幕は `platform: "generic"` / `comments: []`、歌詞は `generic` と空配列）を返します。
- **v1 の JSON 分岐**：解析失敗時も HTTP 200 で `code: -1` を返す場合があります（ルールブロック時は 403）。**HTTP 200 だけで成功と判断しないでください。**
:::

---

## 非対応プラットフォーム

以下のプラットフォームは制限対象のため解析できません：

- 騰訊視頻（Tencent Video）
- 愛奇藝（iQIYI）
- 優酷（Youku）
- 芒果TV（Mango TV）
- Bilibili 番劇（公式アニメ配信）
- 西瓜視頻（Xigua Video）
- 捜狐視頻（Sohu Video）

---

## 関連ページ

- [v1 コア API](/ja/video-parser/v1) —— 直リンク再生・伴奏設定
- [チュートリアル](/ja/video-parser/guide) —— プレイヤーへの組み込み手順
- [よくある質問 (FAQ)](/ja/video-parser/faq) —— 再生トラブルの切り分け
- [CDN ドメイン一覧](/ja/video-parser/cdn) —— ワールドのホワイトリスト用ドメイン
