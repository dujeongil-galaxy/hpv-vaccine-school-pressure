# CHANGELOG

## 2026-12-30 首次建站

- 新增 `index.html`：家长签字拒绝后学校仍施压的报道页，正文文案按交付稿原样落地，未作改写。
- 插画沿用页面内联 SVG，无外部图片请求；全站唯一外部链接为页面末尾的来源原文。
- 补齐站点标配：`README.md`、`LICENSE`（MIT，No Claude）、`robots.txt`、`sitemap.xml`、`favicon.svg`、`.nojekyll`。
- 补齐 SEO 元数据：`canonical`、`og:*`、`twitter:card`、`NewsArticle` 结构化数据；favicon 由空 `data:` 改为本地 `favicon.svg`。
- 友链区块按根仓库真源分发写入，收录分类为「社会事件 · 公共议题」；另加本站深色模式适配样式（只覆盖配色，不动区块结构）。
- 新增校验：`scripts/verify-site.mjs`（站点自身）、`scripts/verify-friendlinks.mjs`（友链卡片）、`scripts/test-all.mjs`（全量 + 故障注入）、`.githooks/pre-push`、`.github/workflows/verify.yml`。
