import { getPosts, postUrl } from "@/lib/posts";
import { excerpt, formatDate, plainText } from "@/lib/text";

// 검색 화면이 받아 가는 색인. 글이 수백 편으로 늘면 Pagefind 같은 도구로 바꾼다.
export async function GET() {
  const posts = await getPosts();
  const items = posts.map((post) => ({
    url: postUrl(post),
    title: post.data.title,
    date: formatDate(post.data.date),
    tags: post.data.tags,
    excerpt: post.data.description ?? excerpt(post.body ?? ""),
    text: plainText(post.body ?? "").toLowerCase(),
  }));
  return new Response(JSON.stringify(items), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
