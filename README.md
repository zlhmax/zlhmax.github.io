# standpie-astro（lhZhang 站）

按参考站 **standpie.com** 的版式用 **Astro** 建的双栏阅读博客：首页（全文流）／Journal（按年月归档）／文章详情／About，
带日/夜模式、字标竖排固定、View Transition、RSS 与 sitemap。

内容：BLOG 10 篇 + Itinerary 7 组照片 + About 文案（均来自原站 lhzhang.cn）；站名 **lhZhang**，字标为文字版（`Wordmark.astro`）。

## 快速开始

```bash
pnpm install        # 首次
pnpm dev            # 开发：http://localhost:4321
pnpm build          # 产出 dist/
pnpm serve          # 本地预览构建产物：http://127.0.0.1:8100（目录式输出：/journal/、/posts/<slug>/、/page/2/）
pnpm check          # Astro 类型检查（0 errors）
```

## 如何新增一篇博客文章（唯一要做的步骤）

1. 在 **`src/content/posts/`** 里新建一个 Markdown 文件，文件名就是文章的 URL slug：
   `src/content/posts/my-first-trip.md` → `https://你的域名/posts/my-first-trip/`
2. 顶部写 YAML frontmatter（**必填只有 `pubDate`**）：

```md
---
title: "周末去爬了梧桐山"        # 可省略；省略时列表/浏览处显示日期
pubDate: 2026-12-23T09:30:00.000Z  # 排序与显示的日期（ISO 格式）
description: "一句话摘要"          # 可省略；省略时自动取正文前 140 字
# draft: true                     # 可选；true 时只在 pnpm dev 可见，build 不发布
---

正文用普通 Markdown 写：

- 段落用空行分隔
- 支持 **加粗**、*斜体*、`代码`、> 引用、- 列表、--- 分隔线、![图片](/images/foo.jpg)
- 行内换行：行尾加反斜杠 `\`（或写作 <br>）

## 小标题（h2 会自动套用标题字号）
```

3. 保存后：

| 动作 | 效果 |
|---|---|
| `pnpm dev` | 立刻可见；草稿 `draft: true` 也可见 |
| `pnpm build` | 生成 `dist/posts/<slug>/`，并自动出现在首页（每页 5 篇，按 `pubDate` 倒序）、`/journal/` 归档、`/rss.xml`、`/sitemap-index.xml` |

其它自动行为：
- 文章页右侧「继续阅读」按时间自动给出 `上一篇`（较新）/ `下一篇`（较旧）；「最近文章」自动列出最新的 5 篇（不含当前篇）。
- Journal 页：有 `title` 显示标题，没有标题显示正文前 30 字 + `…`；按 `pubDate` 的年/月分组。
- 图片放 `public/images/`，正文里用 `/images/xxx.jpg` 引用。

## 如何新增一个 Itinerary 行程

1. 在 `src/content/itinerary/<slug>.md` 新建文件（slug 即 URL：`/itinerary/<slug>/`）：

```md
---
title: "Angkor Wat"
location: "Cambodia · Siem Reap"   # 可选
year: 2026                          # 可选
order: 1                            # 列表排序（小的在前）
summary: "一句话介绍"               # 可选；也用于详情页导语与 meta description
gallery:
  - image: /images/itinerary/angkor-wat/IMG_xxx.jpg
    alt: "Angkor Wat — photograph 1" # 可选
---

正文（Markdown），会显示在照片墙下方
```

2. 照片放进 `public/images/itinerary/<slug>/`，正文/画廊里用 `/images/itinerary/...` 绝对路径引用。
3. `pnpm build` 后自动出现：`/itinerary/` 列表页（`src/pages/itinerary.astro`，左封面右文字）、`/itinerary/<slug>/` 详情页（`src/pages/itinerary/[slug].astro`：标题·年份·地点 → 导语 → 横向轮播照片墙（TripGallery）→ 正文；右栏「更多行程」+「最近文章」）。

## 改站点设置

| 要改什么 | 文件 |
|---|---|
| 站名 / 域名 / 描述 / 导航 / 每页篇数 | `src/consts.ts`（域名同时改 `astro.config.mjs` 的 `site` 和 `public/robots.txt` 的 Sitemap 地址） |
| 站名 | `src/consts.ts` 的 `name`（标题/页头等文字）|
| 字标图形 | `public/assets/wordmark.svg`（SVG 轮廓；由 Inter Tight wght 800 转曲生成，两半 `#lh` / `#zhang`）；尺寸由 `journal.css` 的 `--mark-width` × `--mark-scale` 控制，`site.css` 里微调为 `min(29.4vw, 448px)` |
| 主题色、正文字体 | `src/styles/style.css` 顶部变量（`--accent` / `--body-font` 等），夜晚色在同文件 `[data-theme="night"]` |
| About 页正文 + 右栏「别处」链接 | `src/content/pages/about.md`（正文 Markdown，链接写在 frontmatter `links:`） |
| 评论 | `src/components/CommentsDialog.astro` 为占位弹窗；接 giscus 时把 giscus 容器与脚本填进去即可 |

## 目录结构

```
public/
  assets/                  theme.js / wordmark.js / journal.js / post-transition.js / 字标 / 插画 / 漫画 / favicon
  robots.txt
src/
  consts.ts                站点设置（site / nav / PAGE_SIZE）
  content.config.ts        Content Collections 定义（posts、pages 的 schema）
  content/
    posts/*.md             文章（一篇一个 .md，文件名 = URL slug）
    pages/about.md         About 页
  layouts/
    ReadingLayout.astro    双栏外壳：BaseHead + wordmark 头 + main + 页脚 + 右栏导航/侧栏插槽
  components/
    BaseHead.astro         <head> 公共 meta（generator / canonical / OG / RSS / sitemap）
    Wordmark.astro         SVG 字标（<use> 引用 public/assets/wordmark.svg 的 #lh / #zhang 两半，小写 lhzhang）
    SiteNav.astro          Home / Journal / About / RSS + 日夜切换按钮
    RecentPosts.astro      「最近文章」列表（首页用锚点 ↓，其他页 ↗）
    Pagination.astro       迷你分页 01 / 02 / …
    HomeFeed.astro         首页文章流（每页 5 篇）
    CommentsDialog.astro   COMMENTS / GUESTBOOK 弹窗
    TripGallery.astro      行程照片墙轮播（移植原站 GalleryCarousel：等高横向滚动、圆钮/键盘切换）
  pages/
    index.astro            首页（第 1 页）
    page/[page].astro      /page/2 …
    posts/[slug].astro         文章详情（getStaticPaths 来自 posts 集合）
    journal.astro          归档
    itinerary.astro        行程列表（/itinerary）
    itinerary/[slug].astro 行程详情（照片墙 + 正文 + 更多行程）
    about.astro            About
    rss.xml.ts             RSS（@astrojs/rss）
    404.astro              电视测试卡风格的 404 页
  lib/posts.ts             排序 / 日期格式 / 摘要 / 纯文本描述
  styles/
    style.css              参考站原样样式（日/夜配色变量）
    journal.css            双栏版式、is-pinned 竖排字标、悬停半截渐隐
    dialog.css             弹窗样式
    not-found.css          404 页样式
    site.css               站名文字字标、导航间距、About 头像等本站微调
    itinerary.css          Itinerary 列表与详情（照片墙）样式
    prose-extras.css       表格 / kbd / mark 的最小样式
scripts/serve.py           本地预览 dist/ 的路由映射（/posts/<slug>/→posts/<slug>/index.html）
```

## 部署

- `pnpm build` 后把 `dist/` 当纯静态站部署（GitHub Pages / Cloudflare Pages / Netlify 均可）。
- 用 Astro 默认的 `build.format: "directory"`，产物是 `journal/index.html`、`page/2/index.html`、`posts/<slug>/index.html`、`itinerary/<slug>/index.html`，
  URL 即 `/journal/`、`/page/2/`、`/posts/<slug>/`、`/itinerary/<slug>/`（带尾斜杠，GitHub Pages / 任意静态主机原生支持）。
- 上线前把 `astro.config.mjs` 的 `site`、`src/consts.ts` 的 `domain`、`public/robots.txt` 的 Sitemap 三处域名改成自己的。
