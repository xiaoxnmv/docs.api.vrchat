import DefaultTheme from 'vitepress/theme'
import { type Theme } from 'vitepress'
import ApiEndpoint from './components/ApiEndpoint.vue'
import ApiPlayground from './components/ApiPlayground.vue'
import FlowDiagram from './components/FlowDiagram.vue'
import GithubShowcase from './components/GithubShowcase.vue'
import './style.css'
import './auto-expand-sidebar'

export default {
  ...DefaultTheme,
  enhanceApp({ app }) {
    app.component('ApiEndpoint', ApiEndpoint)
    app.component('ApiPlayground', ApiPlayground)
    app.component('FlowDiagram', FlowDiagram)
    app.component('GithubShowcase', GithubShowcase)
  }
} satisfies Theme

