import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// 화면의 날짜는 한국 시간으로 보여 준다. 시간대 없이 적은 시각이 UTC로 읽혀
// 하루 밀리지 않게, 시간대 없는 문자열은 한국 시간으로 읽는다.
const HAS_ZONE = /(Z|[+-]\d{2}:?\d{2})$/i;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const postDate = z.preprocess((value, context) => {
  if (value instanceof Date) {
    // 따옴표 없이 적은 값은 YAML이 먼저 Date로 바꾼다. 날짜만 적었으면 UTC 0시다.
    // 시각이 있으면 시간대를 적었는지 알 수 없으므로 받지 않는다.
    if (value.getTime() % 86_400_000 !== 0) {
      context.addIssue({
        code: "custom",
        message:
          '시각까지 적으려면 따옴표로 감싸세요. 예: "2027-01-01 20:00" (한국 시간)',
      });
      return z.NEVER;
    }
    return value;
  }
  if (typeof value === "string") {
    const text = value.trim();
    if (DATE_ONLY.test(text) || HAS_ZONE.test(text)) return new Date(text);
    return new Date(`${text.replace(" ", "T")}+09:00`);
  }
  return value;
}, z.date());

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: postDate,
    update: postDate.optional(),
    tags: z.array(z.string()).default([]),
    series: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
