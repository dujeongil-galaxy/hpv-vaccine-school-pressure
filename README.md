# hpv-vaccine-school-pressure

一个单页事实与观点记录站。安徽池州贵池区一名初三女生的家长已经签署拒绝接种书，学校仍然反复找孩子谈话施压，并称不接种 HPV 疫苗将无法参与校内其他活动；孩子受到惊吓，回家后哭泣。当地教体局把这件事定性为「工作方法不当」。

页面不讨论 HPV 疫苗要不要打——纳入国家免疫规划的适龄女孩免费接种，这件事本身没有争议。页面只收记录一件事：家长已经作出拒绝的决定之后，学校还能不能绕过监护人直接对孩子施压。

> 本站：https://dujeongil-galaxy.github.io/hpv-vaccine-school-pressure/
>
> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

## 页面结构

| 区块 | 页面标题 | 内容 |
| --- | --- | --- |
| 事实卡 | 关键事实 | 四条：家长的决定、学校的条件、官方的定性、收费的九价 |
| 一 | 发生了什么 | 家长签字拒绝后学校仍反复找孩子谈话；不接种不能参加校内活动 |
| 二 | 官方怎么说 | 教体局定性「工作方法不当」；先推免费疫苗，后推每针 1300 余元的九价 |
| 三 | 本站的观点 | 四条判断：签字之后无资格再说服、方法不当是遮羞布、考核与利益至少占一样、自愿的底线不能破 |
| 来源 | 齐鲁晚报 2026 年 12 月 25 日评论 | 页面末尾附原文链接 |

## 四条判断

- 家长签字拒绝之后，学校就没有资格再去说服孩子。绕过监护人直接对未成年人施压，是把孩子当成完成指标的工具。
- 「工作方法不当」是遮羞布。说话太重、流程太急才叫方法不当；拿校内活动资格相要挟，是明知家长拒绝之后仍然施压，性质不同。
- 考核和利益，至少占一样。免费疫苗推不动就换收费九价，第一针免费、后面收费。
- 自愿的底线不能破。知情、同意、自愿，少一个都不行。

仓库地址：https://github.com/dujeongil-galaxy/hpv-vaccine-school-pressure

## 技术说明

- 纯静态单页，无后端、无脚本、无统计，`index.html` 一个文件承载全部内容与样式。
- 插画为内联 SVG，无任何外部图片请求；全站唯一外部链接是页面末尾的来源原文。
- 支持 `prefers-color-scheme` 深浅两套配色。

## 校验

```bash
node scripts/verify-site.mjs        # 站点自身：SEO 元数据、文案锁、无外链图片、sitemap/robots
node scripts/verify-friendlinks.mjs # 友链卡片结构
node scripts/test-all.mjs           # 全量：以上全部 + 故障注入
```

`.githooks/pre-push` 已就位（`git config core.hooksPath .githooks` 后生效）：每次推送先跑全量校验，任一判红直接拒绝推送。禁止 `--no-verify` 绕过，禁止推完再补验。

## 友链

友链区块由根仓库 `dujeongil-galaxy.github.io` 的 `friendlinks.json` 统一分发，本站不手工编辑友链区块。收录分类：社会事件 · 公共议题。

## 许可

[MIT License](LICENSE) · Copyright (c) 2026 dujeongil-galaxy · No Claude
