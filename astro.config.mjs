import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { unified, rehypeHeadingIds } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

// https://astro.build/config
export default defineConfig({
  site: "https://blog.raonsol.dev",
  trailingSlash: "always",
  integrations: [mdx(), react(), sitemap()],
  markdown: {
    // 수식(remark-math, rehype-katex)에 unified 플러그인이 필요해 기본 처리기 대신 쓴다.
    processor: unified({
      remarkRehype: { footnoteLabel: "각주", footnoteBackLabel: "본문으로" },
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeKatex,
        rehypeHeadingIds,
        [
          rehypeAutolinkHeadings,
          {
            behavior: "append",
            properties: {
              class: "heading-anchor",
              ariaLabel: "이 제목의 링크",
            },
            content: { type: "text", value: "#" },
          },
        ],
      ],
    }),
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
});
