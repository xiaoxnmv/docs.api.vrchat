---
layout: home

# SEO：首页独立标题与描述。titleTemplate: false 表示不再追加「 | kipfel.link 接口文档」。
title: kipfel.link 接口文档 - VRChat 视频解析 API
titleTemplate: false
description: "kipfel.link 官方接口文档站入口：面向 VRChat 的免费视频解析 API、弹幕与歌词接口的完整说明，提供简体中文、English 与日本語三个版本。"
# 本页只是跳转页，规范地址归并到中文首页，避免搜索引擎收录一个空白页。
canonical: /zh/
---

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vitepress'

const router = useRouter()

onMounted(() => {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en']
  const primary = (langs[0] || 'en').toLowerCase()

  if (primary.startsWith('zh')) {
    router.go('/zh/')
  } else if (primary.startsWith('ja')) {
    router.go('/ja/')
  } else {
    router.go('/en/')
  }
})
</script>

# kipfel.link 接口文档

面向 VRChat 的免费视频解析 API 的官方文档站，提供简体中文、English 与日本語三个语言版本。

本页会根据您的浏览器语言自动跳转到对应语言首页。如果没有自动跳转，请直接选择要阅读的语言：

- [简体中文文档](/zh/)
- [English documentation](/en/)
- [日本語ドキュメント](/ja/)
