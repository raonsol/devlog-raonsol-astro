# devlog-raonsol-astro

[Astro](https://astro.build)로 만든 정적 개발 블로그입니다. 글은 MDX로 쓰고, 글 안에 React 컴포넌트를 넣어 동적인 기능을 붙일 수 있습니다.

## 시작하기

Node.js 22.23.4 이상과 pnpm이 필요합니다. pnpm 버전은 `package.json`의 `packageManager`를 따릅니다.

```bash
pnpm install
pnpm dev      # 개발 서버 (http://localhost:4321)
pnpm build    # dist/ 에 정적 파일 생성
pnpm preview  # 빌드 결과 미리 보기
```

| 명령          | 하는 일                                                 |
| ------------- | ------------------------------------------------------- |
| `pnpm format` | Prettier로 포맷                                         |
| `pnpm check`  | 포맷 확인, 글의 `client:*` 지시어·katex 버전 확인, 타입 |

## 글 쓰기

`src/content/blog/`에 `.md` 또는 `.mdx` 파일을 추가합니다. 프론트매터 항목과 문법 예시는 [작성 가이드 글](src/content/blog/writing-guide/index.mdx)에 있습니다.

- `my-post.mdx`와 `my-post/index.mdx` 모두 주소는 `/my-post/`입니다.
- 프론트매터 형식은 `src/content.config.ts`의 스키마로 검사하고, 틀리면 빌드가 실패합니다.
- `draft: true`인 글은 개발 서버에서만 보입니다.

## 글 안의 동적 컴포넌트

1. `src/components/widgets/`에 React 컴포넌트를 만듭니다.
2. 글(`.mdx`)에서 불러와 `client:*` 지시어와 함께 씁니다.

```mdx
import Counter from "@/components/widgets/Counter.tsx";

<Counter client:visible initial={3} />
```

- 지시어가 없으면 정적 HTML만 나가서 눌러도 반응하지 않습니다. `pnpm check`가 이런 곳을 찾습니다. 일부러 정적으로만 그릴 때는 `data-static` 속성을 붙입니다.
- 한 글 안의 컴포넌트끼리는 React Context를 나눠 쓰지 못합니다. 값을 주고받으려면 `src/stores/`에 [Nano Stores](https://github.com/nanostores/nanostores) 저장소를 두고 양쪽에서 `useStore`로 구독합니다(`TemperatureSlider`, `TemperatureReadout` 참고).
- 컴포넌트에 넘기는 props는 직렬화할 수 있는 값만 됩니다. 함수는 넘길 수 없습니다.

## 구조

```text
src/
  content/blog/      글
  content.config.ts  프론트매터 스키마
  components/        Astro 컴포넌트 (widgets/ 는 글에 넣는 React 컴포넌트)
  layouts/Base.astro 공통 틀, SEO 메타, 테마 초기화
  lib/               글 목록·태그·시리즈, 요약·읽는 시간 계산
  pages/             주소별 페이지, rss.xml, search.json
  stores/            컴포넌트끼리 나눠 쓰는 상태
  styles/global.css  색 변수(밝은·어두운 테마)와 본문 스타일
  site.config.ts     블로그 이름, 링크, 댓글 설정
scripts/             pnpm check 가 돌리는 검사
```

## 설정

- **사이트 주소**: `astro.config.mjs`의 `site`. RSS, sitemap, 공유 메타 태그의 주소가 여기서 나옵니다. `public/robots.txt`의 sitemap 주소도 함께 바꿉니다.
- **댓글**: `src/site.config.ts`의 `comments.repo`에 `owner/repo`를 적으면 [utterances](https://utteranc.es) 댓글이 켜집니다. 그 저장소에 utterances 앱이 설치되어 있어야 합니다. 비워 두면 댓글 영역이 없습니다.
- **공유 이미지**: `public/og-image.png` (1200×630).

## CI와 병합

`.github/workflows/ci.yml` 하나만 있습니다.

- PR에서만 돕니다. 초안 PR에서는 돌지 않습니다.
- `pnpm check`와 `pnpm build`가 통과하면 같은 작업의 마지막 단계에서 PR을 squash로 병합하고 브랜치를 지웁니다.
- 병합을 막으려면 PR을 초안으로 두거나 `no-automerge` 라벨을 붙입니다. 라벨만 떼어서는 다시 돌지 않으니, 그때는 직접 병합하거나 커밋을 올립니다.
- squash 커밋 제목이 PR 제목이 되므로 PR 제목도 커밋 규칙을 따릅니다.
- main에 push될 때는 검사를 다시 돌리지 않습니다. 대신 검사가 도는 사이 main에 다른 커밋이 들어왔으면 병합하지 않고 실패로 끝납니다. 그때는 main을 PR 브랜치에 합쳐 다시 올립니다.
- Dependabot PR은 검사만 하고 병합하지 않습니다.

`GITHUB_TOKEN`으로 한 병합은 다른 워크플로의 `push` 트리거를 일으키지 않습니다. 배포를 GitHub Actions로 붙일 때는 이 점을 고려해야 합니다(예: 호스팅 쪽의 Git 연동 빌드 사용).

## 배포

아직 정해 두지 않았습니다. `pnpm build`가 만드는 `dist/`를 정적 호스팅에 올리면 됩니다.
