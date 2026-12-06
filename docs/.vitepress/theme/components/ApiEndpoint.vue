<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const props = withDefaults(
  defineProps<{
    method?: string
    path: string
    aliases?: string[]
    title?: string
    summary?: string
    responses?: string[]
    uaRule?: string
  }>(),
  {
    method: 'GET',
    aliases: () => [],
    responses: () => []
  }
)

const { lang } = useData()
const uiLang = computed<'zh' | 'en' | 'ja'>(() => {
  if (lang.value.startsWith('en')) return 'en'
  if (lang.value.startsWith('ja')) return 'ja'
  return 'zh'
})

const labels = computed(() => ({
  zh: { copy: '复制地址', copied: '已复制', aliases: '别名路由', uaRule: '分流规则', copyTip: '复制完整地址' },
  en: { copy: 'Copy URL', copied: 'Copied', aliases: 'Aliases', uaRule: 'Routing Rule', copyTip: 'Copy full URL' },
  ja: { copy: 'URL をコピー', copied: 'コピー済み', aliases: 'エイリアス', uaRule: '分岐ルール', copyTip: '完全な URL をコピー' }
}[uiLang.value]))

const copied = ref(false)

async function copyPath() {
  try {
    await navigator.clipboard.writeText(`https://api.kipfel.link${props.path}`)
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
  <div class="kipfel-ep">
    <div class="kipfel-ep__top">
      <div class="kipfel-ep__route">
        <span class="kipfel-ep__method">{{ method }}</span>
        <code class="kipfel-ep__path">{{ path }}</code>
      </div>
      <div class="kipfel-ep__actions">
        <span v-for="resp in responses" :key="resp" class="kipfel-ep__tag">
          {{ resp }}
        </span>
        <button
          type="button"
          class="kipfel-ep__copy"
          :title="`${labels.copyTip} https://api.kipfel.link${path}`"
          @click="copyPath"
        >
          {{ copied ? labels.copied : labels.copy }}
        </button>
      </div>
    </div>

    <p v-if="summary" class="kipfel-ep__summary">{{ summary }}</p>

    <div v-if="aliases.length > 0 || uaRule" class="kipfel-ep__meta">
      <div v-if="aliases.length > 0" class="kipfel-ep__meta-row">
        <span class="kipfel-ep__label">{{ labels.aliases }}</span>
        <code v-for="alias in aliases" :key="alias" class="kipfel-ep__alias">{{ alias }}</code>
      </div>
      <div v-if="uaRule" class="kipfel-ep__meta-row">
        <span class="kipfel-ep__label">{{ labels.uaRule }}</span>
        <span>{{ uaRule }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kipfel-ep {
  margin: 18px 0;
  padding: 16px 18px;
  border: 1px solid var(--kipfel-border);
  border-radius: 10px;
  background: var(--kipfel-surface);
}

.kipfel-ep__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.kipfel-ep__route {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex-wrap: wrap;
}

.kipfel-ep__method {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  background: var(--vp-c-brand-1);
  color: #fff;
}

.kipfel-ep__path {
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  background: transparent;
  padding: 0;
  word-break: break-all;
}

.kipfel-ep__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.kipfel-ep__tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: var(--kipfel-surface-alt);
  border: 1px solid var(--kipfel-border);
  color: var(--vp-c-text-2);
}

.kipfel-ep__copy {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 7px;
  border: 1px solid var(--kipfel-border);
  background: var(--kipfel-surface-alt);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.kipfel-ep__copy:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.kipfel-ep__summary {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.kipfel-ep__meta {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--kipfel-border);
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.kipfel-ep__meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.kipfel-ep__label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-3);
}

.kipfel-ep__alias {
  font-size: 12px;
  padding: 1px 7px;
  border-radius: 5px;
  background: var(--kipfel-surface-alt);
  border: 1px solid var(--kipfel-border);
}
</style>
