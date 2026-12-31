// 글(MDX)에서 React 컴포넌트를 client:* 지시어 없이 쓴 곳을 찾는다.
// 지시어가 없으면 Astro는 오류 없이 정적 HTML만 내보내서, 화면에는 보이는데
// 눌러도 반응이 없는 상태가 된다.
//
// 일부러 정적으로만 그리려면 태그에 data-static 속성을 붙인다.
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const CONTENT_DIR = "src/content";
const FRAMEWORK_SOURCE = /\.(tsx|jsx)$/;

async function* mdxFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* mdxFiles(path);
    else if (entry.name.endsWith(".mdx")) yield path;
  }
}

function importedComponents(source) {
  const names = new Set();
  const pattern = /^import\s+([^;]+?)\s+from\s+["']([^"']+)["']/gm;
  for (const [, clause, from] of source.matchAll(pattern)) {
    if (!FRAMEWORK_SOURCE.test(from)) continue;
    const named = clause.match(/\{([^}]*)\}/);
    const defaultName = clause
      .replace(/\{[^}]*\}/, "")
      .replace(/,/g, "")
      .trim();
    if (defaultName) names.add(defaultName);
    for (const part of named ? named[1].split(",") : []) {
      const name = part
        .trim()
        .split(/\s+as\s+/)
        .pop();
      if (name) names.add(name);
    }
  }
  return names;
}

const problems = [];
let checked = 0;

for await (const file of mdxFiles(CONTENT_DIR)) {
  checked += 1;
  const source = await readFile(file, "utf8");
  // 코드 블록 안의 예시는 검사하지 않는다. 줄 번호가 유지되게 줄바꿈은 남긴다.
  const body = source.replace(/```[\s\S]*?```/g, (block) =>
    block.replace(/[^\n]/g, " "),
  );
  for (const name of importedComponents(source)) {
    const tag = new RegExp(`<${name}(?=[\\s/>])([^>]*)>`, "g");
    for (const match of body.matchAll(tag)) {
      if (
        /\bclient:[a-z]+/.test(match[1]) ||
        /\bdata-static\b/.test(match[1])
      ) {
        continue;
      }
      const line = body.slice(0, match.index).split("\n").length;
      problems.push(`${relative(".", file)}:${line}  <${name}>`);
    }
  }
}

if (problems.length > 0) {
  console.error("client:* 지시어가 없는 React 컴포넌트:");
  for (const problem of problems) console.error(`  ${problem}`);
  console.error(
    "\nclient:visible 같은 지시어를 붙이거나, 정적으로만 그릴 것이면 data-static을 붙이세요.",
  );
  process.exit(1);
}

console.log(`client:* 지시어 확인: MDX ${checked}개 통과`);
