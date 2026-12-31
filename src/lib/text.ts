/** Markdown·MDX 원문에서 읽는 글자만 남긴다. 검색 색인과 읽는 시간 계산에 쓴다. */
export function plainText(source: string): string {
  return source
    .replace(/^(import|export)\s.*$/gm, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function excerpt(source: string, length = 200): string {
  const text = plainText(source);
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

// 한국어는 낱말 수보다 글자 수가 읽는 시간에 가깝다. 분당 500자(공백 제외)로 잡는다.
const CHARS_PER_MINUTE = 500;

export function readingMinutes(source: string): number {
  const chars = plainText(source).replace(/\s/g, "").length;
  return Math.max(1, Math.round(chars / CHARS_PER_MINUTE));
}

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}
