import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  // 上线时把这里改成你的域名（canonical / RSS / sitemap 都用它）
  site: "https://www.lhzhang.cn",
  // URL 采用 Astro 默认的目录式（build.format: "directory"）：/posts/<slug>/、/itinerary/<slug>/、/journal/、/page/2/
  // 代码块语法着色：与原站一致（Shiki css-variables 主题 + 正文里的 --astro-code-* 变量）
  markdown: { shikiConfig: { theme: "css-variables" } },
  integrations: [sitemap()],
});
