# 작업 규칙

- 커밋 메시지와 PR 제목은 `태그: 설명` 형식입니다. 태그(`feat`, `fix`, `docs`, `style`, `refactor`, `test`, `ci`, `chore`)는 영어 소문자, 설명은 한글로 쓰고 명사형으로 끝냅니다(`feat: 태그 목록 추가`, `fix: 수식 첨자 위치 수정`). 범위가 있으면 `fix(search): …`처럼 씁니다. 본문에는 왜 바꿨는지를 쓰고, 문장은 존대어가 아니라 명사형으로 끝냅니다.
- PR 본문의 문장도 명사형으로 끝냅니다.
- 브랜치 이름은 `태그/짧은-주제` 형식입니다(`feat/tag-page`, `fix/katex-version`). 소문자와 하이픈만 씁니다.
- 푸시 전에 `pnpm check`와 `pnpm build`가 통과해야 합니다. 포맷은 `pnpm format`으로 맞춥니다.
- PR은 CI가 통과하면 자동으로 squash 병합됩니다(README "CI와 병합"). 병합하면 안 되는 PR은 초안으로 엽니다.
- 워크플로를 늘리기 전에 기존 `ci.yml`의 단계로 넣을 수 있는지 먼저 봅니다. 같은 검사를 두 번 돌리지 않습니다.

## 알아 둘 것

- 이 Astro 버전은 학습 자료와 다를 수 있습니다. 설정이나 API를 바꿀 때는 https://docs.astro.build 의 해당 문서를 먼저 확인합니다.
- Markdown 처리기는 기본값(Sätteri)이 아니라 `unified`입니다. 수식에 `remark-math`, `rehype-katex`가 필요해서입니다.
- `katex`는 `rehype-katex`가 쓰는 버전과 같아야 합니다. 다르면 오류 없이 수식 배치만 틀어집니다. `pnpm check`가 확인합니다.
- 글(`src/content/`)은 Prettier 대상에서 뺐습니다. 손으로 쓴 줄바꿈과 수식을 그대로 둡니다.
- 색은 `src/styles/global.css`의 CSS 변수로만 씁니다. 테마 전환은 `<html data-theme>` 값만 바꿉니다.
- 저장소가 공개이므로 개인 연락처나 실제 비밀값을 넣지 않습니다.
