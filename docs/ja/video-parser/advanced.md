---
outline: deep
description: "kipfel.link 上級エンドポイント：プレイリスト解析（/v1/playlist・/v4/playlist）、VRChat ワールド スロットリレー（/p・/poll・/s/{i}・/sell/{i}）、マルチプラットフォーム検索（/search・/v4/search）。"
prev:
  text: "v4 統合エンドポイント"
  link: "/ja/video-parser/v4"
next:
  text: "チュートリアル"
  link: "/ja/video-parser/guide"
---

# プレイリスト・スロット・検索

プレイリスト読み込み、VRChat ワールド内の固定 `VRCUrl` を使った選曲（リクエスト）システム、およびワールド内検索のためのエンドポイントです。

---

## プレイリスト解析 {#playlist}

<ApiEndpoint
  path="/v1/playlist"
  :aliases="['/v4/playlist']"
  :responses="['JSON']"
  summary="網易雲（NetEase）プレイリストの曲一覧を JSON で取得します。Bilibili の分 P / 合集には下の /p を使用してください。"
/>

| パラメータ | 必須 | 説明 |
|---|---|---|
| `url` | はい | NetEase プレイリスト URL |

::: warning 注意
`playlist.tracks[].index` は 1 始まりのリスト連番であり、**ワールドスロット番号ではありません**。再生時は各要素の `tracks[].url` を使用してください。
:::

---

## スロットリレー（VRChat ワールド点歌） {#slot-relay}

Udon では実行時に `VRCUrl` を動的に生成できないため、**あらかじめ固定 URL（`/s/0?world=demo` など）をワールドに焼き込んでおき、サーバー側で番号 `i` と楽曲を動的に紐づける**仕組みです。

<FlowDiagram variant="slot-relay" />

::: warning `world` パラメータの形式と申請方法
- **形式**：英数字・アンダースコア 1〜64 文字を 1 回だけ指定してください（重複・URL エンコード不可）。
- **ワールド ID の申請**：利用したい**ワールド ID / 短縮名**とマップ情報を [admin@kipfel.link](mailto:admin@kipfel.link?subject=World%20ID%20申請) までお送りください。
:::

### 1. リストを読み込む：`GET /p`

<ApiEndpoint
  path="/p"
  :responses="['JSON']"
  summary="NetEase プレイリストや Bilibili 分 P / 合集をワールドのプールに読み込み、更新後のリストを返します。"
/>

| パラメータ | 必須 | 説明 |
|---|---|---|
| `world` | はい | 有効化されたワールド ID |
| `u` | はい | プレイリスト ID または URL（`url` でも可。数字のみは NetEase ID 扱い） |
| `scope` | いいえ | Bilibili 用の範囲指定：`auto`（標準）・`parts`・`collection` |

### 2. 現在のスロット一覧を取得：`GET /poll`

<ApiEndpoint
  path="/poll"
  :aliases="['/slots', '/pocl']"
  :responses="['JSON']"
  summary="各プールの現在のリストを取得します。pool 省略時は music、/pocl は常に video プールを読み取ります。"
/>

| プール (`pool=`) | 配列キー | 再生 / 詳細 URL |
|---|---|---|
| `music` | `songs` | `/s/{i}?world=demo`（Unity UA / `json=1` は歌詞 JSON、他は 302） |
| `video` | `items` | `/sell/{i}?world=demo`（302）、詳細は `/video-info/{i}?world=demo` |
| `collection` | `items` | `/sell/{i}?world=demo&pool=collection` |

<ApiPlayground
  endpoint="/p"
  title="スロット読み込み (/p) URL ビルダー"
  :params="[
    { name: 'world', label: 'ワールド ID', required: true, defaultValue: 'demo', placeholder: 'demo' },
    { name: 'scope', label: 'Bilibili 範囲', type: 'select', defaultValue: '', options: [{ label: 'auto（標準）', value: '' }, { label: 'parts（分P）', value: 'parts' }, { label: 'collection（合集）', value: 'collection' }] },
    { name: 'u', label: 'プレイリスト ID / URL', required: true, placeLast: true, placeholder: '3778678 または Bilibili URL' }
  ]"
/>

---

## マルチプラットフォーム検索・BC1 カバー {#search}

<ApiEndpoint
  path="/search"
  :aliases="['/v4/search']"
  :responses="['JSON', '専用検索プール']"
  summary="音楽（NetEase / Kugou / QQ / Kuwo）と動画（Bilibili / AcFun）の横断検索を行い、wimbc1png1 BC1 ジャケットスロットを割り当てます。"
/>

::: tip VRChat では必ず `q=` を最後に配置してください
固定パラメータ（`w`・`p`・`pl`・`m`・`f`・`st`・`dm`・`n`・`pg`）をすべて前に置き、検索キーワード **`q=` を末尾**にすることで、入力文字に `&` が含まれてもクエリが途切れません。
:::

<ApiPlayground
  endpoint="/search"
  title="マルチプラットフォーム検索ビルダー（q= を自動で末尾配置）"
  :params="[
    { name: 'w', label: 'ワールド ID', defaultValue: 'demo', placeholder: 'demo' },
    { name: 'p', label: 'プラットフォーム', type: 'select', defaultValue: 'a', options: [{ label: 'a（すべて）', value: 'a' }, { label: 'm（音楽のみ）', value: 'm' }, { label: 'v（動画のみ）', value: 'v' }, { label: 'wy（NetEase）', value: 'wy' }, { label: 'qq（QQ音楽）', value: 'qq' }, { label: 'bv（Bilibili）', value: 'bv' }] },
    { name: 'm', label: 'プリセット', type: 'select', defaultValue: 'd', options: [{ label: 'd（標準）', value: 'd' }, { label: 'c（BC1 カバーのみ）', value: 'c' }, { label: 's（カバー＋タイトル）', value: 's' }, { label: 'f（全項目＋統計）', value: 'f' }] },
    { name: 'n', label: '件数 (1-30)', type: 'number', defaultValue: '10' },
    { name: 'f', label: 'カスタム項目コード', placeholder: '例: c,t,vw,lk,dm' },
    { name: 'q', label: '検索キーワード', required: true, placeLast: true, placeholder: '海阔天空' }
  ]"
/>

| 検索プール | 短縮パス | 固定 BC1 ジャケット URL | 固定再生 / 詳細 URL |
|---|---|---|---|
| `search_music` | `m` | `/search/m/{i}/cover-gpu.png?w={world}` | `/search/m/{i}?w={world}` |
| `search_video` | `v` | `/search/v/{i}/cover-gpu.png?w={world}` | `/search/v/{i}?w={world}` |
| `search_all` | `a` | `/search/a/{i}/cover-gpu.png?w={world}` | `/search/a/{i}?w={world}` |
