# imnzak · README 产品卡片

与主页产品卡片同源的浅色宽卡片（1200 × 600），使用真实产品图标与真实截图，少文案，可直接放进各产品 GitHub README。

## 可直接引用的 PNG

导出目录：`brand/cards/export/`

| 产品 | 文件 | 状态 |
| --- | --- | --- |
| ZakChat | `export/zakchat.png` | LIVE · 0.1.2 |
| ZakMusic | `export/zakmusic.png` | BUILDING |
| ZakTodo | `export/zaktodo.png` | BUILDING |
| LinkerFrame | `export/linkerframe.png` | EARLY PREVIEW |
| USACO AKer | `export/usaco-aker.png` | BUILDING |
| USACO Cert | `export/usaco-cert.png` | LIVE · 非官方 |
| 总览 | `export/overview.png` | 6 张拼图 |

README 引用示例（仓库 push 后可用 raw 地址）：

```markdown
![ZakChat](./brand/cards/export/zakchat.png)
```

或：

```markdown
![ZakChat](https://raw.githubusercontent.com/EasonTechno/imnzak-homepage/main/brand/cards/export/zakchat.png)
```

各产品 README 若在同一仓库内复制卡片文件，请同步复制或引用 `assets/icons/` 与 `assets/products/` 中的真实素材。

## 源文件

```text
brand/cards/
├── cards.css          卡片样式（1200×600，浅色宽卡片）
├── cards.html         6 张卡片预览页
├── export.mjs         Playwright 批量导出 PNG
├── export/            导出的 PNG
└── README.md
```

## 卡片规格

- 尺寸：1200 × 600（`.readme-card`），浅暖白底 `#fbf9f3`，34px 圆角，1px 细描边。
- 左侧信息列（356px）：编号、层级、状态胶囊、88px 真实产品图标、产品名（44px）、技术 chips、底部产品链接与 `imnzak.cn`。
- 右侧视觉列：产品真实截图；手机产品用真实手机框，桌面/网页产品用真实窗口框。
- 状态色：
  - live：`#0a7c59`
  - building：`#f2542d`
  - preview：`#3558e8`
- 图层色：用户级 `#f2542d`、开发者级 `#3558e8`、竞赛生态 `#0c8663`。
- 字体：`Manrope`（变量）+ `Instrument Serif`，与主页共用 `assets/fonts/`。
- 文案：只保留产品名、状态、技术栈、产品入口；无说明性副标题/营销文案。

## 真实素材来源

- 图标：`assets/icons/`（ZakChat 0.1.2 启动图标、ZakMusic `docs/brand/icon-512.png`、ZakTodo `assets/icon.svg`、LinkerFrame `assets/logo.svg`、USACO AKer `build/icon.png`、USACO Cert `web/public/icons/icon-512.png`）。
- 截图：`assets/products/`（ZakChat 0.1.2 真实截图、ZakMusic 真实播放器截图、ZakTodo 仓库真实截图、LinkerFrame 官网截图、USACO AKer 真实界面截图、USACO Cert 线上站点截图）。

## 重新导出

需要 Playwright（本机全局已安装）：

```sh
NODE_PATH="$(npm root -g)" node brand/cards/export.mjs
```

先打开 `brand/cards/cards.html` 可预览全部卡片。更新产品状态或截图时，修改 `cards.html` 并重新运行导出即可。
