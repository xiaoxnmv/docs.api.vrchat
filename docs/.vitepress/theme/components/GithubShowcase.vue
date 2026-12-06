<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

withDefaults(
  defineProps<{
    compact?: boolean
  }>(),
  {
    compact: false
  }
)

const { lang } = useData()
const uiLang = computed<'zh' | 'en' | 'ja'>(() => {
  if (lang.value.startsWith('en')) return 'en'
  if (lang.value.startsWith('ja')) return 'ja'
  return 'zh'
})

const t = computed(() => ({
  zh: {
    copyVpm: '复制 VPM Listing',
    copied: '已复制 VPM 地址',
    viewGithub: '查看 GitHub 仓库',
    desc: '支持任意 VRChat 视频播放器（VizVid / ProTV / YamaPlayer / IWsync / USharpVideo / 原生 VRCVideoPlayer）的通用 GPU 音乐歌词与弹幕舞台，完整对接本接口的 wimbc1png1 BC1 封面、逐字暖金歌词与万条 GPU 弹幕引擎。',
    cap1: 'GPU BC1 封面解码 + 无重影流体光晕 + 逐字暖金歌词',
    cap2: 'GPU 弹幕叠加层（兼容 /v3/vrc-danmaku 与 /v4/vrc）',
    f1t: '单 Pass GPU BC1 解码',
    f1d: 'SleepBC1CoverDecode.shader 直接解码 wimbc1png1 字节图集',
    f2t: '逐字暖金扫光歌词',
    f2d: '兼容网易云 YRC / QQ QRC / 酷狗 KRC words 数组与双语翻译',
    f3t: '万条 GPU 弹幕',
    f3d: '最高 10,000 条分帧解析 + 80 槽位 GPU 顶点驱动滚动',
    f4t: '开箱即用 VPM',
    f4d: '仅依赖 com.vrchat.worlds >= 3.7.0，一键替换域名与世界编号'
  },
  en: {
    copyVpm: 'Copy VPM Listing',
    copied: 'VPM URL Copied',
    viewGithub: 'View on GitHub',
    desc: 'Drop-in GPU lyrics, album cover, and danmaku stage for any VRChat video player (VizVid, ProTV, YamaPlayer, IWsync, USharpVideo, or native VRCVideoPlayer). Built to consume this API’s wimbc1png1 BC1 covers, word-level lyrics, and high-capacity danmaku streams.',
    cap1: 'Single-pass GPU BC1 cover decode + ambient blur + word-by-word lyrics',
    cap2: 'GPU danmaku overlay (works with /v3/vrc-danmaku and /v4/vrc)',
    f1t: 'Single-Pass GPU BC1 Decode',
    f1d: 'SleepBC1CoverDecode.shader decodes wimbc1png1 PNG atlases directly on GPU',
    f2t: 'Word-Level Karaoke Lyrics',
    f2d: 'Supports YRC / QRC / KRC words timing arrays and bilingual translations',
    f3t: '10k+ GPU Danmaku',
    f3d: 'Frame-sliced parsing up to 10,000 comments with 80-slot vertex scrolling',
    f4t: 'Ready-to-Use VPM Package',
    f4d: 'Only requires com.vrchat.worlds >= 3.7.0 with one-click domain & world setup'
  },
  ja: {
    copyVpm: 'VPM URL をコピー',
    copied: 'コピー済み',
    viewGithub: 'GitHub リポジトリを見る',
    desc: 'あらゆる VRChat 動画プレイヤー（VizVid / ProTV / YamaPlayer / IWsync / USharpVideo / 標準 VRCVideoPlayer）に対応する汎用 GPU 歌詞・ジャケット・弾幕ステージ。本 API の wimbc1png1 BC1 ジャケット、文字単位歌詞、高負荷対応 GPU 弾幕をそのまま利用できます。',
    cap1: 'GPU BC1 ジャケット復号 ＋ 流体アンビエント背景 ＋ 文字単位歌詞',
    cap2: 'GPU 弾幕オーバーレイ（/v3/vrc-danmaku・/v4/vrc 対応）',
    f1t: '1パス GPU BC1 デコード',
    f1d: 'SleepBC1CoverDecode.shader で wimbc1png1 アトラスを GPU 上で直接復号',
    f2t: '文字単位カラオケ歌詞',
    f2d: 'YRC / QRC / KRC の words 配列と翻訳歌詞（2言語表示）に対応',
    f3t: '最大 10,000 件の GPU 弾幕',
    f3d: 'フレーム分割パース＋80スロット GPU 頂点スクロールで軽量描画',
    f4t: 'すぐ使える VPM パッケージ',
    f4d: '依存は com.vrchat.worlds >= 3.7.0 のみ。ドメインとワールド ID を一括設定可能'
  }
}[uiLang.value]))

const vpmUrl = 'https://vrc-lpos.github.io/SleepMusicPlayer-VPM/index.json'
const copied = ref(false)

async function copyVpm() {
  try {
    await navigator.clipboard.writeText(vpmUrl)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    // ignore
  }
}
</script>

<template>
  <div class="gh-card" :class="{ 'gh-card--compact': compact }">
    <div class="gh-card__head">
      <div class="gh-card__title-wrap">
        <div class="gh-card__repo">
          <svg class="gh-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
            />
          </svg>
          <a
            href="https://github.com/vrc-lpos/SleepMusicPlayer-VPM"
            target="_blank"
            rel="noopener noreferrer"
            class="gh-card__link"
          >
            vrc-lpos / SleepMusicPlayer-VPM
          </a>
        </div>
        <div class="gh-card__badges">
          <span class="gh-pill gh-pill--brand">v1.1.16</span>
          <span class="gh-pill">MIT</span>
          <span class="gh-pill">Unity 2022.3</span>
        </div>
      </div>

      <div class="gh-card__actions">
        <button type="button" class="gh-btn" @click="copyVpm">
          {{ copied ? t.copied : t.copyVpm }}
        </button>
        <a
          href="https://github.com/vrc-lpos/SleepMusicPlayer-VPM"
          target="_blank"
          rel="noopener noreferrer"
          class="gh-btn gh-btn--primary"
        >
          {{ t.viewGithub }}
        </a>
      </div>
    </div>

    <p class="gh-card__desc">
      <strong>SleepMusic Player</strong> — {{ t.desc }}
    </p>

    <div v-if="!compact" class="gh-card__media">
      <figure class="gh-figure">
        <img
          src="/showcase/preview-stage.gif"
          :alt="t.cap1"
          loading="lazy"
        />
        <figcaption>{{ t.cap1 }}</figcaption>
      </figure>
      <figure class="gh-figure">
        <img
          src="/showcase/preview-danmaku.gif"
          :alt="t.cap2"
          loading="lazy"
        />
        <figcaption>{{ t.cap2 }}</figcaption>
      </figure>
    </div>

    <div class="gh-card__features">
      <div class="gh-feat">
        <strong>{{ t.f1t }}</strong>
        <span>{{ t.f1d }}</span>
      </div>
      <div class="gh-feat">
        <strong>{{ t.f2t }}</strong>
        <span>{{ t.f2d }}</span>
      </div>
      <div class="gh-feat">
        <strong>{{ t.f3t }}</strong>
        <span>{{ t.f3d }}</span>
      </div>
      <div class="gh-feat">
        <strong>{{ t.f4t }}</strong>
        <span>{{ t.f4d }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gh-card {
  margin: 22px 0;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid var(--kipfel-border);
  background: var(--kipfel-surface);
  box-shadow: var(--kipfel-shadow-sm);
}

.gh-card--compact {
  padding: 16px;
}

.gh-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--kipfel-border);
}

.gh-card__title-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.gh-card__repo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
}

.gh-icon {
  width: 18px;
  height: 18px;
  color: var(--vp-c-text-1);
}

.gh-card__link {
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.gh-card__link:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}

.gh-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.gh-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--kipfel-surface-alt);
  border: 1px solid var(--kipfel-border);
  color: var(--vp-c-text-2);
}

.gh-pill--brand {
  background: var(--vp-c-brand-soft);
  border-color: transparent;
  color: var(--vp-c-brand-1);
}

.gh-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.gh-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 7px;
  border: 1px solid var(--kipfel-border);
  background: var(--kipfel-surface-alt);
  color: var(--vp-c-text-1);
  cursor: pointer;
  text-decoration: none;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.gh-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.gh-btn--primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}

.gh-btn--primary:hover {
  background: var(--vp-c-brand-2);
  border-color: var(--vp-c-brand-2);
  color: #fff;
}

.gh-card__desc {
  margin: 14px 0 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.gh-card__media {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 14px;
}

.gh-figure {
  margin: 0;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--kipfel-border);
  background: var(--kipfel-surface-alt);
}

.gh-figure img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.gh-figure figcaption {
  padding: 8px 12px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  text-align: center;
}

.gh-card__features {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
}

.gh-feat {
  padding: 12px;
  border-radius: 8px;
  background: var(--kipfel-surface-alt);
  border: 1px solid var(--kipfel-border);
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.gh-feat strong {
  font-size: 13px;
  color: var(--vp-c-text-1);
}
</style>
