#!/usr/bin/env bash
# Выгружает прототип из dp/ в подкаталог dp/ на хостинге Beget.
# Вне каталога dp/ ничего не меняет: остальные сайты на аккаунте остаются как есть.
set -euo pipefail

HOST="${BEGET_FTP_HOST:-}"
USER_NAME="${BEGET_FTP_USER:-}"
PASS="${BEGET_FTP_PASSWORD:-}"
BASE_DIR="${BEGET_FTP_DIR:-}"
DP_URL="${DP_URL:-https://dp.mylinks.bar/}"

if [ -z "$HOST" ] || [ -z "$USER_NAME" ] || [ -z "$PASS" ]; then
  echo "Secrets BEGET_FTP_HOST / BEGET_FTP_USER / BEGET_FTP_PASSWORD are not set"; exit 1
fi

HOST="$(echo "$HOST" | sed -E 's#^[a-z]+://##; s#/.*$##; s/[[:space:]]//g')"
echo "FTP host: $HOST"

if ! command -v lftp > /dev/null; then
  echo "== install lftp"
  sudo apt-get update -qq || true
  sudo apt-get install -y -qq lftp > /dev/null
fi

ftp() { # ftp <tls yes|no> <commands...>
  local tls="$1"; shift
  timeout "${FTP_TIMEOUT:-180}" lftp -u "$USER_NAME","$PASS" "$HOST" -e "
    set ftp:ssl-allow $tls
    set ssl:verify-certificate no
    set ssl:priority NORMAL:-VERS-TLS1.3
    set ftp:passive-mode on
    set net:timeout 15
    set net:max-retries 5
    set net:reconnect-interval-base 5
    set net:persist-retries 0
    set cmd:fail-exit yes
    $*
    bye"
}

TLS=""
for mode in yes no; do
  if listing=$(FTP_TIMEOUT=60 ftp "$mode" "cls -1" 2>&1); then TLS="$mode"; break; fi
done
[ -n "$TLS" ] || { echo "Cannot log in to FTP"; exit 1; }
echo "Logged in (TLS=$TLS). Корень FTP (не трогаем его содержимое):"
echo "$listing" | head -n 40

# Как и основной деплой: определяем документ-рут mylinks.bar, если секрет пуст.
if [ -z "$BASE_DIR" ]; then
  if echo "$listing" | grep -qx 'mylinks.bar/\?'; then
    BASE_DIR="mylinks.bar/public_html"
  elif echo "$listing" | grep -qx 'public_html/\?'; then
    BASE_DIR="public_html"
  elif echo "$listing" | grep -qx 'index.html'; then
    BASE_DIR="."
  else
    echo "Не удалось определить каталог сайта автоматически. Задайте BEGET_FTP_DIR (например mylinks.bar/public_html)."
    exit 1
  fi
fi

TARGET="${BASE_DIR%/}/dp"
echo "Документ-рут сайта: $BASE_DIR"
echo "Цель выгрузки: $TARGET (пишем только сюда)"

# Показываем, что уже лежит в dp/, до перезаписи.
FTP_TIMEOUT=60 ftp "$TLS" "cls -1 ${TARGET}" 2>/dev/null | head -n 10 || echo "(каталог dp/ ещё не создан — создастся при загрузке)"

echo "== Upload (только ${TARGET})"
echo "mkdir -p ${TARGET}"
FTP_TIMEOUT=120 ftp "$TLS" "mkdir -p ${TARGET}" || true
echo "mirror ./dp/ -> ${TARGET}/"
FTP_TIMEOUT=900 ftp "$TLS" "cd ${TARGET}; mirror -R --parallel=2 --no-perms --verbose=1 --exclude-glob README.md --exclude-glob DEPLOY.md --exclude-glob scripts ./dp/ ./"

echo "== Проверка"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$DP_URL" || true)
echo "$DP_URL -> $code"
if [ "$code" != "200" ]; then
  echo "Сайт пока не отвечает 200. Проверьте поддомен dp.mylinks.bar в панели Beget и DNS."
fi
if curl -fsS --max-time 20 "$DP_URL" | grep -q 'mylinks.bar'; then
  echo "Deploy OK"
else
  echo "Файлы загружены, но страница не отдала ожидаемую разметку"; exit 1
fi
