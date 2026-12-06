import { defineConfig } from "astro/config"
import sitemap from "@astrojs/sitemap"
import expressiveCode from "astro-expressive-code"
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers"

// The deployed address: feeds, canonical links and social images are
// absolute URLs built from it. Set SITE_URL when you deploy.
// 现在整站就是根域名（原先挂在 /starter 下），默认值即线上地址
const site = process.env.SITE_URL || "https://www.lhzhang.cn"

export default defineConfig({
  site,
  // 根路径部署（GitHub Pages + CNAME www.lhzhang.cn）
  // 目录式产物 + 尾斜杠：/blog/ → blog/index.html，/posts/x/ → posts/x/index.html
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    sitemap(),
    // 代码块：Expressive Code（与 astro-theme-chapter 同一套）
    // 光明/深色双主题、行号、复制按钮、可选标题栏（```ts title="x.ts"）
    expressiveCode({
      themes: ["github-light", "tokyo-night"],
      useDarkModeMediaQuery: true,
      plugins: [pluginLineNumbers()],
      defaultProps: { showLineNumbers: true },
      styleOverrides: {
        borderRadius: "12px",
        codeFontSize: "14.4px",
        codeLineHeight: "1.65",
        frames: { frameBoxShadowCssValue: "none" },
      },
    }),
  ],
  // Quotes and dashes as the content has them, as Nohead keeps rich text.
  markdown: { smartypants: false },
  // A page is fetched while the pointer rests on a link to it, so moving
  // between pages is instant.
  prefetch: { prefetchAll: true },
  // 字体改为 @fontsource-variable 本地自托管（fontsource API 在内网不可达）
})
