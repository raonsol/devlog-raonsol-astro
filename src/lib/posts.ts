import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

/** 글 주소에 쓰는 이름. `guide/index.mdx`와 `guide.mdx` 모두 `guide`가 된다. */
export function postSlug(post: Post): string {
  return post.id.replace(/\/index$/, "");
}

export function postUrl(post: Post): string {
  return `/${postSlug(post)}/`;
}

/** 초안을 뺀 글을 최신순으로 돌려준다. 개발 서버에서는 초안도 보인다. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    "blog",
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  const slugs = new Map<string, string>();
  for (const post of posts) {
    const slug = postSlug(post);
    const other = slugs.get(slug);
    if (other) {
      throw new Error(`글 주소가 겹칩니다: "${other}"와 "${post.id}"`);
    }
    slugs.set(slug, post.id);
  }
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export interface Count {
  name: string;
  count: number;
}

export function countTags(posts: Post[]): Count[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  assertUniqueSlugs("태그", counts.keys());
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ko"));
}

export interface Series {
  name: string;
  /** 오래된 글부터 */
  posts: Post[];
  lastUpdated: Date;
}

export function groupSeries(posts: Post[]): Series[] {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    const name = post.data.series;
    if (!name) continue;
    groups.set(name, [...(groups.get(name) ?? []), post]);
  }
  assertUniqueSlugs("시리즈", groups.keys());
  return [...groups]
    .map(([name, items]) => {
      const sorted = items.sort(
        (a, b) => a.data.date.getTime() - b.data.date.getTime(),
      );
      return {
        name,
        posts: sorted,
        lastUpdated: sorted[sorted.length - 1].data.date,
      };
    })
    .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime());
}

/**
 * 태그·시리즈 이름을 주소 조각(라우트의 params 값)으로 바꾼다. 한글은 그대로 둔다.
 * 주소에서 다른 뜻으로 읽히는 문자는 그대로 두면 링크가 깨지므로 바꾼다:
 * `#`은 `sharp`(C# → Csharp), 공백과 `/ \ ? % &`는 `-`.
 */
export function toSlug(name: string): string {
  return name
    .trim()
    .replace(/#/g, "sharp")
    .replace(/[\s/\\?%&]+/g, "-");
}

/**
 * 이름은 다른데 주소가 같아지는 태그·시리즈가 있으면 빌드를 멈춘다.
 * 대소문자만 다른 것도 막는다. 대소문자를 구분하지 않는 파일 시스템에서 폴더가 겹친다.
 */
function assertUniqueSlugs(kind: string, names: Iterable<string>): void {
  const seen = new Map<string, string>();
  for (const name of names) {
    const key = toSlug(name).toLowerCase();
    const other = seen.get(key);
    if (other !== undefined) {
      throw new Error(
        `${kind} 주소가 겹칩니다: "${other}"와 "${name}". 하나로 통일하세요.`,
      );
    }
    seen.set(key, name);
  }
}

export const tagUrl = (tag: string) => `/tags/${toSlug(tag)}/`;
export const seriesUrl = (name: string) => `/series/${toSlug(name)}/`;
