#!/usr/bin/env bash
# dist/ 를 서버로 전송한다. CI의 deploy 작업이 쓴다. 필요한 값은 README "배포"에 있다.
set -euo pipefail

: "${DEPLOY_HOST:?}" "${DEPLOY_USER:?}" "${DEPLOY_SSH_KEY:?}" "${DEPLOY_KNOWN_HOSTS:?}"

# 빌드가 비었는데 --delete로 서버 파일을 지우는 일을 막는다.
test -s dist/index.html

keys=$(mktemp -d)
trap 'rm -rf "$keys"' EXIT
(
  umask 077
  printf '%s\n' "$DEPLOY_SSH_KEY" >"$keys/id"
  printf '%s\n' "$DEPLOY_KNOWN_HOSTS" >"$keys/known_hosts"
)

# --checksum, 시간 보존 안 함: 내용이 같은 파일은 건드리지 않아 nginx의 ETag가 유지된다.
# --delay-updates, --delete-after: 새 파일을 다 받은 뒤 한꺼번에 바꾸고, 옛 파일은 마지막에 지운다.
# html/ 은 서버의 rrsync가 정한 폴더(/var/www/blog.raonsol.dev) 기준이다.
rsync --recursive --links --checksum --compress --chmod=D755,F644 \
  --delay-updates --delete-after --stats \
  -e "ssh -p ${DEPLOY_PORT:-22} -i $keys/id -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$keys/known_hosts" \
  dist/ "$DEPLOY_USER@$DEPLOY_HOST:html/"
