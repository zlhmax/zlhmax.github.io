import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  // 上线时把这里改成你的域名（canonical / RSS / sitemap 都用它）
  site: "https://www.lhzhang.cn",
  trailingSlash: "ignore",
  // 让文章页输出成 p/37.html、分页输出成 page/2.html，和参考站 URL 形状一致
  build: { format: "file" },
  // 代码块语法着色：与原站一致（Shiki css-variables 主题 + 正文里的 --astro-code-* 变量）
  markdown: { shikiConfig: { theme: "css-variables" } },
  integrations: [sitemap()],
});
