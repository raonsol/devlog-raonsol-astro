# devlog-raonsol-astro

[Astro](https://astro.build)로 만든 정적 개발 블로그입니다. 글은 MDX로 쓰고, 글 안에 React 컴포넌트를 넣어 동적인 기능을 붙일 수 있습니다.

## 시작하기

Node.js 22.23.4 이상과 pnpm이 필요합니다. pnpm 버전은 `package.json`의 `packageManager`를 따릅니다.

```bash
pnpm install
pnpm dev      # 개발 서버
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

```mermaid
flowchart TD
    pr["PR 열기 · 커밋 추가"] --> draft{"초안인가?"}
    draft -->|예| wait["검사하지 않음"]
    draft -->|아니요| check["pnpm check · pnpm build"]
    check -->|실패| fix["고쳐서 다시 커밋"]
    fix --> pr
    check -->|통과| label{"no-automerge 라벨?"}
    label -->|없음| merge["squash 자동 병합"]
    label -->|있음| manual["직접 병합"]
    merge -->|workflow_dispatch| enabled{"DEPLOY_ENABLED가 true?"}
    manual -->|push| enabled
    enabled -->|아니요| skip["배포하지 않음"]
    enabled -->|예| build["main을 새로 빌드"]
    build -->|"rsync (SSH)"| nginx["서버의 nginx"]
    nginx --> site["블로그"]
```

- 검사는 PR에서만 돕니다. 초안 PR에서는 돌지 않습니다.
- `pnpm check`와 `pnpm build`가 통과하면 같은 작업의 마지막 단계에서 PR을 squash로 병합하고 브랜치를 지웁니다.
- 병합을 막으려면 PR을 초안으로 두거나 `no-automerge` 라벨을 붙입니다. 라벨만 떼어서는 다시 돌지 않으니, 그때는 직접 병합하거나 커밋을 올립니다.
- squash 커밋 제목이 PR 제목이 되므로 PR 제목도 커밋 규칙을 따릅니다.
- main에 push될 때는 검사를 다시 돌리지 않습니다. 대신 검사가 도는 사이 main에 다른 커밋이 들어왔으면 병합하지 않고 실패로 끝납니다. 그때는 main을 PR 브랜치에 합쳐 다시 올립니다.
- Dependabot PR은 검사만 하고 병합하지 않습니다.
- 병합한 뒤에는 main을 새로 빌드해 배포합니다. `GITHUB_TOKEN`으로 한 병합은 `push` 트리거를 일으키지 않으므로, 병합 단계 다음에 `workflow_dispatch`로 배포를 실행합니다. 직접 병합하면 `push`로 배포합니다.

## 배포

nginx가 정적 파일을 내보냅니다. CI의 `deploy` 작업이 `dist/`를 서버의 `/var/www/도메인/html/`로 전송합니다(`scripts/deploy.sh`). 저장소 변수 `DEPLOY_ENABLED`를 `true`로 만들기 전에는 배포하지 않습니다.

수동으로 다시 배포하려면 Actions의 CI 워크플로에서 `Run workflow`를 누릅니다.

### 서버 준비 (처음 한 번)

Debian 12, Ubuntu 24.04 이상을 기준으로 합니다. 아래에서 도메인은 `astro.config.mjs`의 `site`에 적은 것입니다. 먼저 도메인의 DNS가 서버를 가리키고 80, 443 포트가 열려 있어야 합니다. 블로그는 HTTPS로만 내보내므로 인증서가 꼭 필요합니다.

1. 패키지를 설치하고, 배포 계정과 폴더를 만듭니다.

   ```bash
   DOMAIN=도메인
   sudo apt install nginx rsync certbot
   sudo useradd --create-home --shell /bin/sh blog-deploy
   sudo install -d -o blog-deploy -g blog-deploy -m 755 "/var/www/$DOMAIN" "/var/www/$DOMAIN/html"
   ```

2. 인증서를 준비합니다. 설정 파일은 서버에 이미 있는 와일드카드 인증서를 씁니다. 다른 인증서를 쓰려면 설정 파일의 `ssl_certificate`, `ssl_certificate_key` 경로를 바꿉니다.

3. 이 저장소의 `deploy/nginx/`에 있는 설정 파일을 서버로 복사해 설치합니다. 이 파일은 CI가 올리지 않으므로 고칠 때마다 다시 설치합니다.

   ```bash
   sudo install -m 644 "$DOMAIN.conf" /etc/nginx/sites-available/
   sudo ln -s "/etc/nginx/sites-available/$DOMAIN.conf" /etc/nginx/sites-enabled/zz-blog.conf
   sudo nginx -t && sudo systemctl reload nginx
   ```

   연결 이름의 `zz-`는 다른 사이트 설정보다 뒤에 읽히게 합니다. 먼저 읽히면 블로그가 443의 기본 서버가 되어 다른 도메인의 요청까지 받습니다.

4. 배포 전용 키를 자기 컴퓨터에서 만듭니다.

   ```bash
   ssh-keygen -t ed25519 -N "" -C blog-deploy -f blog-deploy
   ```

   서버의 `/home/blog-deploy/.ssh/authorized_keys`에 공개 키를 아래처럼 한 줄로 넣습니다. 이 키로는 블로그 폴더에 쓰는 일만 할 수 있습니다.

   ```text
   command="/usr/bin/rrsync -wo /var/www/도메인",restrict ssh-ed25519 AAAA... blog-deploy
   ```

   `.ssh`는 `blog-deploy` 소유에 권한 700, `authorized_keys`는 600이어야 합니다.

### GitHub 설정 (처음 한 번)

Settings → Environments에서 `production`을 만들고, 배포 브랜치를 `main`으로 제한한 뒤 비밀값을 넣습니다. 저장소가 공개라 서버 주소도 비밀값으로 둡니다.

| 비밀값               | 내용                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `DEPLOY_HOST`        | 서버 주소. Cloudflare 프록시를 켰다면 SSH가 통하지 않으므로 도메인 대신 실제 주소를 적습니다. |
| `DEPLOY_PORT`        | SSH 포트. 22면 생략합니다.                                                                    |
| `DEPLOY_USER`        | `blog-deploy`                                                                                 |
| `DEPLOY_SSH_KEY`     | 개인 키 파일 `blog-deploy`의 내용 전체                                                        |
| `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan -p 포트 서버주소`의 출력. 서버의 실제 지문과 같은지 확인하고 넣습니다.           |

마지막으로 Settings → Secrets and variables → Actions → Variables에 `DEPLOY_ENABLED`를 `true`로 추가합니다.
