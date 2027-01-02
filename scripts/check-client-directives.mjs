// 글(MDX)에서 React 컴포넌트를 client:* 지시어 없이 쓴 곳을 찾는다.
// 지시어가 없으면 Astro는 오류 없이 정적 HTML만 내보내서, 화면에는 보이는데
// 눌러도 반응이 없는 상태가 된다.
//
// 일부러 정적으로만 그리려면 태그에 data-static 속성을 붙인다.
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";

const CONTENT_DIR = "src/content";
const FRAMEWORK_SOURCE = /\.(tsx|jsx)$/;
// 글에 넣는 React 컴포넌트를 두는 곳. 여기서 온 것은 index.ts를 거쳐도 검사한다.
const WIDGETS_DIR = resolve("src/components/widgets");
const SUFFIXES = ["", ".tsx", ".jsx", "/index.tsx", "/index.jsx"];

async function* mdxFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* mdxFiles(path);
    else if (entry.name.endsWith(".mdx")) yield path;
  }
}

/** import 경로가 React 컴포넌트 파일을 가리키는지. 확장자를 안 적어도 찾는다. */
function isFrameworkImport(from, file) {
  if (FRAMEWORK_SOURCE.test(from)) return true;
  let base;
  if (from.startsWith("@/")) base = resolve("src", from.slice(2));
  else if (from.startsWith(".")) base = resolve(dirname(file), from);
  else return false;
  if (base === WIDGETS_DIR || base.startsWith(`${WIDGETS_DIR}/`)) return true;
  return SUFFIXES.some(
    (suffix) =>
      FRAMEWORK_SOURCE.test(base + suffix) && existsSync(base + suffix),
  );
}

function importedComponents(source, file) {
  const names = new Set();
  const pattern = /^import\s+([^;]+?)\s+from\s+["']([^"']+)["']/gm;
  for (const [, clause, from] of source.matchAll(pattern)) {
    if (!isFrameworkImport(from, file)) continue;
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

// 줄 번호가 유지되게 줄바꿈은 남기고 나머지를 공백으로 바꾼다.
const blank = (text) => text.replace(/[^\n]/g, " ");

/** 코드 블록(``` 와 ~~~)과 인라인 코드 안의 예시는 검사하지 않는다. */
function withoutCode(source) {
  return source
    .replace(
      /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[`~]*[ \t]*$/gm,
      blank,
    )
    .replace(/(`+)(?!`)[^\n]*?\1(?!`)/g, blank);
}

/**
 * `<Name` 뒤부터 태그가 닫히는 `>`까지의 속성 부분을 돌려준다.
 * 중괄호와 따옴표 안의 `>`(화살표 함수, 비교식, 중첩 JSX)는 태그의 끝이 아니다.
 */
function attributes(body, start) {
  let depth = 0;
  let quote = null;
  for (let index = start; index < body.length; index += 1) {
    const char = body[index];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "{") depth += 1;
    else if (char === "}") depth -= 1;
    else if (char === ">" && depth === 0) return body.slice(start, index);
  }
  return body.slice(start);
}

const problems = [];
let checked = 0;

for await (const file of mdxFiles(CONTENT_DIR)) {
  checked += 1;
  const source = await readFile(file, "utf8");
  const body = withoutCode(source);
  for (const name of importedComponents(source, file)) {
    const tag = new RegExp(`<${name}(?=[\\s/>])`, "g");
    for (const match of body.matchAll(tag)) {
      const attrs = attributes(body, match.index + match[0].length);
      if (/\bclient:[a-z]+/.test(attrs) || /\bdata-static\b/.test(attrs)) {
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
