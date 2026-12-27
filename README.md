# imnzak-homepage

Eason（EasonTechno / EasonZYC）的个人主页与产品矩阵，线上地址：**https://imnzak.cn/**。

首页首屏为原创建构的「产品档案」3D 场景：双层档案架上摆放 6 个磨砂亚克力档案盒，每个档案盒使用对应产品的**真实 App 图标与真实截图**；桌面端左右分栏（左侧 3D 档案架、右侧产品面板），移动端纵向排列并降低粒子/分辨率；无 WebGL 或脚本失败时自动降级为静态产品列表。下方保留产品卡片、系统图、关于与联系。

## 产品矩阵（2026.12）

| 层级 | 产品 | 状态 |
| --- | --- | --- |
| 用户级 | ZakChat | LIVE · 0.1.2（Android） |
| 用户级 | ZakMusic | BUILDING（mochi 界面 + Bilibili 音乐源） |
| 用户级 | ZakTodo | BUILDING（mochi 重做，Android + 桌面端） |
| 开发者级 | LinkerFrame | EARLY PREVIEW |
| 竞赛生态 | USACO AKer | BUILDING（桌面 IDE） |
| 竞赛生态 | USACO Cert | LIVE · 非官方 |

归档项目 InstaBox / ZakAgent 仅在页脚标注为归档，不作为在售产品展示。

## 3D 首屏

- `scene.js`：Three.js（本地打包于 `assets/vendor/`，无外部 CDN）实时场景。
- 低多边形：6 个圆角亚克力档案盒（ExtrudeGeometry）、双层金属档案架、地面网格与同心环、光学核心环、尘埃粒子、程序生成的柔光/接触阴影。
- 真实内容：每个档案盒正面使用 CanvasTexture 绘制真实产品图标、产品名、状态、真实截图、编号与条码刻线；不使用占位图。
- 交互：点击/点按 3D 档案盒、底部产品标签、左右方向键切换；鼠标视差与拖拽旋转；选中档案盒升起并高亮，右侧面板同步显示产品入口与技术栈。
- 性能：DPR 上限桌面 1.75 / 移动 1.5，移动端减少粒子数量、关闭抗锯齿；首屏滚出视口或页面隐藏时暂停渲染；使用 ResizeObserver 自适应尺寸。
- 降级与无障碍：画布 `aria-hidden`，产品内容全部有 DOM 语义版本（标签页 + 右侧面板 + 下方卡片）；`prefers-reduced-motion` 下停止自动运动并只渲染静态帧；WebGL 不可用或 `scene.js` 加载失败时 6.5s 内自动切换到静态降级列表。
- 浅色 / 深色主题：读取 CSS 变量重新着色并重绘 CanvasTexture，切换主题时派发 `imnzak-theme` 事件。

## 真实图标与截图

- 图标：`assets/icons/`
  - `zakchat.png` — ZakChat 0.1.2 启动图标（Freebuff Z）
  - `zakmusic.png` — ZakMusic `docs/brand/icon-512.png`
  - `zaktodo.svg` — ZakTodo `assets/icon.svg`
  - `linkerframe.svg` — LinkerFrame `assets/logo.svg`
  - `usaco-aker.png` — USACO AKer `build/icon.png`
  - `usaco-cert.png` — USACO Cert `web/public/icons/icon-512.png`
  - 站点 Logo / favicon 使用 Eason 像素头像 `assets/avatar.jpg`（派生 `favicon-64.png`、`favicon-192.png`、`favicon-512.png`、`apple-touch-icon.png`）
- 截图：`assets/products/`
  - `zakchat-home.webp` — ZakChat 0.1.2 真实首页截图
  - `zakmusic-player.webp` — ZakMusic 真实播放器截图
  - `zaktodo-web.webp` — ZakTodo 仓库真实截图
  - `linkerframe-site.webp` — LinkerFrame 官网截图
  - `usaco-aker.webp` — USACO AKer 真实界面截图
  - `usaco-cert.webp` — USACO Cert 线上站点截图

## README 产品卡片

`brand/cards/` 提供与主页产品卡片同源的 1200×600 浅色宽卡片，供各产品 GitHub README 复用：

- `brand/cards/export/*.png` — 可直接引用的 6 张卡片 + `overview.png` 总览
- `brand/cards/cards.html` / `cards.css` — 预览页与样式源文件
- `brand/cards/export.mjs` — Playwright 批量导出脚本
- `brand/cards/README.md` — 规格、引用方式与素材来源

```sh
NODE_PATH="$(npm root -g)" node brand/cards/export.mjs
```

## 页面特性

- 单页静态站点：3D 首屏 + 产品卡片 + 系统图 + 关于 + 联系，另有 404 页。
- 无运行时框架、无外部 CDN；仅首屏 3D 使用本地 Three.js 模块（`three.module.min.js` + `three.core.min.js` + `RoomEnvironment.js`，MIT，许可证见 `assets/vendor/LICENSE-three.txt`）。
- 浅色 / 深色模式跟随系统，可手动切换并记住偏好。
- 产品筛选、滚动进度条、滚动揭示、卡片指针高光、复制邮箱、移动端菜单。
- 自托管字体：Manrope（变量）与 Instrument Serif；中文使用系统字体栈。
- SEO：canonical、Open Graph、Twitter Card、JSON-LD（Person + ItemList）、`robots.txt`、`sitemap.xml`、`site.webmanifest`。
- 无障碍：语义化结构、跳过导航、键盘标签页导航、焦点样式、`prefers-reduced-motion` 支持。

## 目录结构

```text
.
├── index.html                 首页（3D 首屏 + 产品矩阵）
├── 404.html
├── styles.css                 全站基础样式
├── hero.css                   3D 首屏与真实截图卡片样式
├── scene.js                   Three.js 3D 场景与交互
├── script.js                  主题 / 筛选 / 菜单 / 复制邮箱 / 降级
├── theme-init.js              首屏主题初始化
├── site.webmanifest / robots.txt / sitemap.xml
├── assets/
│   ├── avatar.jpg             像素头像（站点 Logo / favicon 来源）
│   ├── favicon-*.png / apple-touch-icon.png
│   ├── og-image.png           1200×630 分享图
│   ├── fonts/                 自托管字体
│   ├── icons/                 真实产品图标
│   ├── products/              真实产品截图（WebP）
│   └── vendor/                Three.js 本地模块与许可证
├── brand/cards/               README 产品卡片（HTML/CSS/PNG/导出脚本）
├── scripts/                   OG 卡片 / Apple 图标源文件与生成脚本
└── deploy/imnzak.cn.conf      Nginx 站点配置
```

## 本地预览

```sh
python3 -m http.server 8877 --bind 127.0.0.1
# 打开 http://127.0.0.1:8877/
```

## 重新生成资源

```sh
# OG 分享图 + Apple 触控图标（需要全局 Playwright）
NODE_PATH="$(npm root -g)" node scripts/generate-assets.mjs

# README 卡片 PNG（需要全局 Playwright）
NODE_PATH="$(npm root -g)" node brand/cards/export.mjs
```

> 修改 `index.html` 中的 JSON-LD 后，需要同步更新 `deploy/imnzak.cn.conf` 里 CSP 的 `sha256-...` 哈希，否则浏览器会拦截 JSON-LD。可用 `python3` 对 `<script type="application/ld+json">` 内容做 SHA-256 后 base64 计算。

## 部署（82.156.99.214）

站点根目录：`/opt/imnzak-homepage`；Nginx 配置：`/etc/nginx/sites-available/imnzak.cn.conf`；证书：Let's Encrypt（`imnzak.cn`，webroot `/var/www/imnzak-acme`）。

```sh
# 1. 同步静态文件（排除仓库元数据与源文件）
rsync -az --delete \
  --exclude .git --exclude deploy --exclude scripts --exclude brand \
  --exclude README.md --exclude LICENSE --exclude .gitignore --exclude .DS_Store \
  ./ ubuntu@82.156.99.214:/opt/imnzak-homepage/

# 2. 安装 Nginx 配置（首次需要先备份 sites-available / sites-enabled）
sudo install -m 644 /opt/imnzak-homepage/deploy/imnzak.cn.conf /etc/nginx/sites-available/imnzak.cn.conf
sudo ln -sfn /etc/nginx/sites-available/imnzak.cn.conf /etc/nginx/sites-enabled/imnzak.cn.conf
sudo nginx -t && sudo systemctl reload nginx

# 3. 证书（已有证书后续自动续期；首次签发见下）
sudo certbot certonly --webroot -w /var/www/imnzak-acme -d imnzak.cn \
  --cert-name imnzak.cn --key-type ecdsa --non-interactive --agree-tos --keep-until-expiring
sudo certbot renew --cert-name imnzak.cn --dry-run
```

首次签发顺序：先只放 HTTP（ACME webroot + 跳转）的 server 块，`nginx -t && reload` 后签发证书，再启用完整配置。证书续期由 certbot 自带 timer 负责。

DNS：Cloudflare 上 `imnzak.cn` A → `82.156.99.214`，仅 DNS（灰云，`proxied=false`）。不要改 Cloudflare 其他记录。

## 校验清单

```sh
curl -sI http://imnzak.cn | head -5        # 301 → https://imnzak.cn/
curl -sI https://imnzak.cn | head -10      # 200 + CSP/HSTS
curl -s https://imnzak.cn | grep -o '<title>[^<]*'
openssl s_client -connect imnzak.cn:443 -servername imnzak.cn </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates
```

## 维护注意

- 产品状态变化时，同步更新 `index.html`、`scene.js` 中的 `PRODUCTS`、产品卡片与 `brand/cards/`。
- 更换产品图标/截图时，保持 `assets/icons/` 与 `assets/products/` 文件名稳定，重新运行 3D 纹理即可自动读取。
- 修改 JSON-LD 或引入新的内联脚本后，重新计算 CSP 哈希并更新 Nginx 配置。
- 修改 `styles.css` / `hero.css` / `script.js` / `scene.js` 后，更新 `index.html` 中对应的 `?v=` 版本参数，避免浏览器旧缓存导致主题或布局不同步（Nginx 对 CSS/JS 缓存 1 小时）。
- 不要动 `/etc/nginx/sites-enabled/zz-zakchat.conf`（82.156.99.214 443 `default_server`）或其他已有站点配置。
