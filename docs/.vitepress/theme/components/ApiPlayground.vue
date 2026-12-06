<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useData } from 'vitepress'

export interface PlaygroundParam {
  name: string
  label?: string
  placeholder?: string
  defaultValue?: string
  type?: 'text' | 'select' | 'number'
  options?: Array<{ label: string; value: string }>
  required?: boolean
  hint?: string
  placeLast?: boolean
}

const props = withDefaults(
  defineProps<{
    endpoint: string
    title?: string
    params: PlaygroundParam[]
    supportsUnityUa?: boolean
  }>(),
  {
    title: '在线请求拼接器',
    supportsUnityUa: false
  }
)

const { lang } = useData()
const uiLang = computed<'zh' | 'en' | 'ja'>(() => {
  if (lang.value.startsWith('en')) return 'en'
  if (lang.value.startsWith('ja')) return 'ja'
  return 'zh'
})

const i18n = computed(() => ({
  zh: {
    node: '节点',
    primary: '主线 api.kipfel.link',
    backup: '备用 api.kipfel.vrchat.org.cn',
    unityUa: 'cURL 模拟 Unity User-Agent（-A "Unity demo"）',
    copyUrl: '复制 URL',
    copyCurl: '复制 cURL',
    copied: '已复制',
    openTest: '打开测试'
  },
  en: {
    node: 'Endpoint',
    primary: 'Primary · api.kipfel.link',
    backup: 'Backup · api.kipfel.vrchat.org.cn',
    unityUa: 'Simulate Unity User-Agent in cURL (-A "Unity demo")',
    copyUrl: 'Copy URL',
    copyCurl: 'Copy cURL',
    copied: 'Copied',
    openTest: 'Open in New Tab'
  },
  ja: {
    node: '接続先',
    primary: 'メイン · api.kipfel.link',
    backup: '予備 · api.kipfel.vrchat.org.cn',
    unityUa: 'cURL で Unity User-Agent を再現 (-A "Unity demo")',
    copyUrl: 'URL をコピー',
    copyCurl: 'cURL をコピー',
    copied: 'コピー済み',
    openTest: '新しいタブで開く'
  }
}[uiLang.value]))

const baseUrl = ref('https://api.kipfel.link')
const unityUa = ref(false)
const copiedType = ref<'url' | 'curl' | null>(null)

const values = reactive<Record<string, string>>({})
for (const p of props.params) {
  values[p.name] = p.defaultValue ?? ''
}

const orderedParams = computed(() => {
  const normal = props.params.filter((p) => !p.placeLast && p.name !== 'url' && p.name !== 'q')
  const tail = props.params.filter((p) => p.placeLast || p.name === 'url' || p.name === 'q')
  return [...normal, ...tail]
})

const generatedUrl = computed(() => {
  const parts: string[] = []
  for (const p of orderedParams.value) {
    const val = (values[p.name] ?? '').trim()
    if (!val) continue
    parts.push(`${encodeURIComponent(p.name)}=${encodeURIComponent(val)}`)
  }
  const qs = parts.join('&')
  return qs ? `${baseUrl.value}${props.endpoint}?${qs}` : `${baseUrl.value}${props.endpoint}`
})

const curlCommand = computed(() => {
  const uaFlag = props.supportsUnityUa && unityUa.value ? ' -A "Unity demo"' : ''
  return `curl -L${uaFlag} "${generatedUrl.value}"`
})

async function copyText(text: string, type: 'url' | 'curl') {
  try {
    await navigator.clipboard.writeText(text)
    copiedType.value = type
    setTimeout(() => {
      copiedType.value = null
    }, 1600)
  } catch {
    // ignore
  }
}
</script>

<template>
  <div class="kipfel-pg">
    <div class="kipfel-pg__header">
      <div class="kipfel-pg__title-wrap">
        <span class="kipfel-pg__dot" />
        <span class="kipfel-pg__title">{{ title }}</span>
      </div>
      <div class="kipfel-pg__domain">
        <span class="kipfel-pg__domain-label">{{ i18n.node }}</span>
        <select v-model="baseUrl" class="kipfel-pg__select">
          <option value="https://api.kipfel.link">{{ i18n.primary }}</option>
          <option value="https://api.kipfel.vrchat.org.cn">{{ i18n.backup }}</option>
        </select>
      </div>
    </div>

    <div class="kipfel-pg__body">
      <div class="kipfel-pg__grid">
        <div
          v-for="p in params"
          :key="p.name"
          class="kipfel-field"
          :class="{ 'kipfel-field--full': p.placeLast || p.name === 'url' || p.name === 'q' }"
        >
          <label class="kipfel-field__label">
            <code>{{ p.name }}</code>
            <span v-if="p.label" class="kipfel-field__sub">{{ p.label }}</span>
            <span v-if="p.required" class="kipfel-required">*</span>
          </label>

          <select
            v-if="p.type === 'select' && p.options"
            v-model="values[p.name]"
            class="kipfel-input"
          >
            <option v-for="opt in p.options" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

          <input
            v-else
            v-model="values[p.name]"
            :type="p.type === 'number' ? 'number' : 'text'"
            :placeholder="p.placeholder ?? ''"
            class="kipfel-input"
          />

          <span v-if="p.hint" class="kipfel-field__hint">{{ p.hint }}</span>
        </div>
      </div>

      <div v-if="supportsUnityUa" class="kipfel-pg__toggle">
        <label class="kipfel-checkbox">
          <input v-model="unityUa" type="checkbox" />
          <span>{{ i18n.unityUa }}</span>
        </label>
      </div>

      <div class="kipfel-pg__output">
        <div class="kipfel-output-row">
          <span class="kipfel-output-tag">URL</span>
          <code class="kipfel-output-code">{{ generatedUrl }}</code>
          <div class="kipfel-output-btns">
            <button type="button" class="kipfel-btn" @click="copyText(generatedUrl, 'url')">
              {{ copiedType === 'url' ? i18n.copied : i18n.copyUrl }}
            </button>
            <a
              :href="generatedUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="kipfel-btn kipfel-btn--primary"
            >
              {{ i18n.openTest }}
            </a>
          </div>
        </div>

        <div class="kipfel-output-row">
          <span class="kipfel-output-tag">cURL</span>
          <code class="kipfel-output-code">{{ curlCommand }}</code>
          <div class="kipfel-output-btns">
            <button type="button" class="kipfel-btn" @click="copyText(curlCommand, 'curl')">
              {{ copiedType === 'curl' ? i18n.copied : i18n.copyCurl }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kipfel-pg {
  margin: 20px 0;
  border: 1px solid var(--kipfel-border);
  border-radius: 12px;
  background: var(--kipfel-surface);
  box-shadow: var(--kipfel-shadow-sm);
  overflow: hidden;
}

.kipfel-pg__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 18px;
  background: var(--kipfel-surface-alt);
  border-bottom: 1px solid var(--kipfel-border);
}

.kipfel-pg__title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.kipfel-pg__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}

.kipfel-pg__title {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.kipfel-pg__domain {
  display: flex;
  align-items: center;
  gap: 8px;
}

.kipfel-pg__domain-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.kipfel-pg__select {
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--kipfel-border);
  background: var(--kipfel-surface);
  color: var(--vp-c-text-1);
  font-size: 12px;
}

.kipfel-pg__body {
  padding: 18px;
}

.kipfel-pg__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px 16px;
}

.kipfel-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kipfel-field--full {
  grid-column: 1 / -1;
}

.kipfel-field__label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.kipfel-field__sub {
  font-weight: 400;
  color: var(--vp-c-text-2);
}

.kipfel-required {
  color: var(--vp-c-danger-1);
}

.kipfel-input {
  width: 100%;
  padding: 8px 11px;
  border: 1px solid var(--kipfel-border);
  border-radius: 8px;
  background: var(--kipfel-surface-alt);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-family: var(--vp-font-family-mono);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
}

.kipfel-input:focus {
  outline: none;
  background: var(--kipfel-surface);
  border-color: var(--vp-c-text-2);
}

.kipfel-field__hint {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.kipfel-pg__toggle {
  margin-top: 12px;
}

.kipfel-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.kipfel-pg__output {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--kipfel-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kipfel-output-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 8px;
  background: var(--kipfel-surface-alt);
  border: 1px solid var(--kipfel-border);
}

.kipfel-output-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--vp-c-brand-1);
  min-width: 40px;
}

.kipfel-output-code {
  flex: 1;
  min-width: 180px;
  font-size: 12px;
  word-break: break-all;
  background: transparent;
  padding: 0;
  color: var(--vp-c-text-1);
}

.kipfel-output-btns {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.kipfel-btn {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 7px;
  border: 1px solid var(--kipfel-border);
  background: var(--kipfel-surface);
  color: var(--vp-c-text-1);
  cursor: pointer;
  text-decoration: none;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.kipfel-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.kipfel-btn--primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}

.kipfel-btn--primary:hover {
  background: var(--vp-c-brand-2);
  border-color: var(--vp-c-brand-2);
  color: #fff;
}
</style>
