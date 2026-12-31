// 수식 HTML은 rehype-katex가 쓰는 KaTeX로 만들고, CSS는 이 프로젝트의 katex에서 불러온다.
// 두 버전이 다르면 오류 없이 첨자와 분수 위치만 틀어지므로 여기서 막는다.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ours = require("katex/package.json").version;
const theirs = createRequire(require.resolve("rehype-katex"))(
  "katex/package.json",
).version;

if (ours !== theirs) {
  console.error(
    `katex 버전이 다릅니다: 프로젝트 ${ours}, rehype-katex ${theirs}\n` +
      `package.json의 katex를 rehype-katex가 쓰는 버전 범위에 맞추세요.`,
  );
  process.exit(1);
}

console.log(`katex 버전 확인: ${ours}`);
