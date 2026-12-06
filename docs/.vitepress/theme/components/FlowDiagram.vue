<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

defineProps<{
  variant: 'ua-branch' | 'v4-dispatch' | 'slot-relay'
}>()

const { lang } = useData()
const uiLang = computed<'zh' | 'en' | 'ja'>(() => {
  if (lang.value.startsWith('en')) return 'en'
  if (lang.value.startsWith('ja')) return 'ja'
  return 'zh'
})
</script>

<template>
  <div class="kipfel-flow">
    <!-- English -->
    <template v-if="uiLang === 'en'">
      <template v-if="variant === 'ua-branch'">
        <div class="kipfel-flow__head">v3 / v4 Request Routing (Two Separate Requests)</div>
        <div class="kipfel-flow__grid">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">01 · Video Player</div>
            <div class="kipfel-flow__desc">UA without <code>Unity</code> and no <code>json=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--green">302 Redirect to direct media stream</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">02 · Lyrics / Danmaku Widget</div>
            <div class="kipfel-flow__desc">UA contains <code>Unity</code> (case-insensitive) or <code>json=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--indigo">Returns Danmaku / Lyrics / Cover JSON</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">03 · Stream URL + Metadata Together</div>
            <div class="kipfel-flow__desc">Unity UA or <code>json=1</code> with <code>media=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--amber">Includes top-level <code>url</code> in JSON</div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'v4-dispatch'">
        <div class="kipfel-flow__head">v4 Unified Auto-Dispatch (/v4/vrc &amp; /v4/url)</div>
        <div class="kipfel-flow__grid">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">Music URLs / mode=lyric / music</div>
            <div class="kipfel-flow__desc">NetEase / QQ Music / Kugou / Kuwo / Qishui</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--indigo">Lyrics JSON (with word timing &amp; BC1 cover) or 302 audio</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">Video URLs / Default</div>
            <div class="kipfel-flow__desc">Bilibili / AcFun (pass <code>world</code> to allocate parts)</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--amber">Danmaku JSON (with <code>playback</code> parts) or 302 video</div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'slot-relay'">
        <div class="kipfel-flow__head">VRChat World Slot Relay Workflow</div>
        <div class="kipfel-flow__steps">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 1 · Load Source</div>
            <div class="kipfel-flow__desc"><code>GET /p?world=demo&amp;u=...</code><br />Import a playlist or Bilibili parts/collection</div>
          </div>
          <div class="kipfel-flow__arrow">→</div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 2 · Poll Slot List</div>
            <div class="kipfel-flow__desc"><code>GET /poll?world=demo&amp;pool=...</code><br />Read items and server-assigned slot ID <code>i</code></div>
          </div>
          <div class="kipfel-flow__arrow">→</div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 3 · Play Pre-baked VRCUrl</div>
            <div class="kipfel-flow__desc">
              Music <code>/s/{i}?world=demo</code> · Video <code>/sell/{i}?world=demo</code><br />
              Cover <code>/s/{i}/cover-gpu.png?world=demo</code>
            </div>
          </div>
        </div>
      </template>
    </template>

    <!-- Japanese -->
    <template v-else-if="uiLang === 'ja'">
      <template v-if="variant === 'ua-branch'">
        <div class="kipfel-flow__head">v3 / v4 リクエスト分岐（独立した 2 回のリクエスト）</div>
        <div class="kipfel-flow__grid">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">01 · 動画プレイヤー本体</div>
            <div class="kipfel-flow__desc">UA に <code>Unity</code> を含まず、<code>json=1</code> も未指定</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--green">メディア直リンクへ 302 リダイレクト</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">02 · 弾幕 / 歌詞コンポーネント</div>
            <div class="kipfel-flow__desc">UA に <code>Unity</code> を含む（大文字小文字不問）または <code>json=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--indigo">弾幕・歌詞・ジャケット JSON を返却</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">03 · 直リンクも同時に取得</div>
            <div class="kipfel-flow__desc">Unity UA または <code>json=1</code> に <code>media=1</code> を追加</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--amber">JSON 最上位に再生用 <code>url</code> を同梱</div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'v4-dispatch'">
        <div class="kipfel-flow__head">v4 統合エンドポイント自動振り分け（/v4/vrc &amp; /v4/url）</div>
        <div class="kipfel-flow__grid">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">音楽リンク / mode=lyric / music</div>
            <div class="kipfel-flow__desc">網易雲・QQ音楽・酷狗・酷我・汽水音楽</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--indigo">歌詞 JSON（文字単位 words・BC1 ジャケット）または 302 音声</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">動画リンク / デフォルト</div>
            <div class="kipfel-flow__desc">Bilibili・AcFun（<code>world</code> 指定でパート番号割り当て可）</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--amber">弾幕 JSON（<code>playback</code> 分 P/合集付き）または 302 動画</div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'slot-relay'">
        <div class="kipfel-flow__head">VRChat ワールド スロットリレーの流れ</div>
        <div class="kipfel-flow__steps">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 1 · リスト読込</div>
            <div class="kipfel-flow__desc"><code>GET /p?world=demo&amp;u=...</code><br />プレイリストや Bilibili 分 P/合集を読み込む</div>
          </div>
          <div class="kipfel-flow__arrow">→</div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 2 · スロット取得</div>
            <div class="kipfel-flow__desc"><code>GET /poll?world=demo&amp;pool=...</code><br />一覧とサーバー割り当て番号 <code>i</code> を取得</div>
          </div>
          <div class="kipfel-flow__arrow">→</div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 3 · 事前登録 URL で再生</div>
            <div class="kipfel-flow__desc">
              音楽 <code>/s/{i}?world=demo</code> · 動画 <code>/sell/{i}?world=demo</code><br />
              ジャケット <code>/s/{i}/cover-gpu.png?world=demo</code>
            </div>
          </div>
        </div>
      </template>
    </template>

    <!-- Chinese -->
    <template v-else>
      <template v-if="variant === 'ua-branch'">
        <div class="kipfel-flow__head">v3 / v4 请求分流机制（两次独立请求）</div>
        <div class="kipfel-flow__grid">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">01 · 视频播放器</div>
            <div class="kipfel-flow__desc">UA 不含 <code>Unity</code> 且未传 <code>json=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--green">302 重定向到媒体直链</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">02 · 弹幕 / 歌词组件</div>
            <div class="kipfel-flow__desc">UA 含 <code>Unity</code>（不区分大小写）或传 <code>json=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--indigo">返回弹幕 / 歌词 / 封面 JSON</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">03 · 单次同时取直链</div>
            <div class="kipfel-flow__desc">Unity UA 或 <code>json=1</code> 额外附带 <code>media=1</code></div>
            <div class="kipfel-flow__pill kipfel-flow__pill--amber">JSON 顶层附带 <code>url</code> 直链</div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'v4-dispatch'">
        <div class="kipfel-flow__head">v4 统一入口自动路由（/v4/vrc &amp; /v4/url）</div>
        <div class="kipfel-flow__grid">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">音乐链接 / mode=lyric / music</div>
            <div class="kipfel-flow__desc">网易云 / QQ 音乐 / 酷狗 / 酷我 / 汽水</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--indigo">歌词 JSON（含逐字 words 与 BC1 封面）或 302 音频</div>
          </div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">视频链接 / 默认模式</div>
            <div class="kipfel-flow__desc">B 站 / AcFun 等视频平台（传 <code>world</code> 可分配分 P）</div>
            <div class="kipfel-flow__pill kipfel-flow__pill--amber">弹幕 JSON（附带 <code>playback</code> 分 P/合集）或 302 视频</div>
          </div>
        </div>
      </template>

      <template v-else-if="variant === 'slot-relay'">
        <div class="kipfel-flow__head">VRChat 世界槽位中继工作流</div>
        <div class="kipfel-flow__steps">
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 1 · 导入列表</div>
            <div class="kipfel-flow__desc"><code>GET /p?world=demo&amp;u=...</code><br />导入网易云歌单或 B 站分 P / 合集</div>
          </div>
          <div class="kipfel-flow__arrow">→</div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 2 · 轮询槽位</div>
            <div class="kipfel-flow__desc"><code>GET /poll?world=demo&amp;pool=...</code><br />读取列表与服务器分配编号 <code>i</code></div>
          </div>
          <div class="kipfel-flow__arrow">→</div>
          <div class="kipfel-flow__card">
            <div class="kipfel-flow__step">STEP 3 · 预设地址播放</div>
            <div class="kipfel-flow__desc">
              音乐 <code>/s/{i}?world=demo</code> · 视频 <code>/sell/{i}?world=demo</code><br />
              封面 <code>/s/{i}/cover-gpu.png?world=demo</code>
            </div>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.kipfel-flow {
  margin: 20px 0;
  padding: 18px;
  border: 1px solid var(--kipfel-border);
  border-radius: 12px;
  background: var(--kipfel-surface);
  box-shadow: var(--kipfel-shadow-sm);
}

.kipfel-flow__head {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin-bottom: 14px;
}

.kipfel-flow__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.kipfel-flow__steps {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 10px;
}

.kipfel-flow__steps .kipfel-flow__card {
  flex: 1;
  min-width: 200px;
}

.kipfel-flow__card {
  padding: 14px;
  border-radius: 9px;
  background: var(--kipfel-surface-alt);
  border: 1px solid var(--kipfel-border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

.kipfel-flow__step {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-1);
}

.kipfel-flow__desc {
  font-size: 12px;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.kipfel-flow__arrow {
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.kipfel-flow__pill {
  padding: 6px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
}

.kipfel-flow__pill--green {
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
}

.kipfel-flow__pill--indigo {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.kipfel-flow__pill--amber {
  background: rgba(245, 158, 11, 0.12);
  color: #f59e0b;
}

@media (max-width: 720px) {
  .kipfel-flow__arrow {
    display: none;
  }
}
</style>
