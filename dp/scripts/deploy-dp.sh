#!/usr/bin/env bash
# Выгружает прототип из dp/ в подкаталог dp/ на хостинге Beget по FTP.
# Вне каталога dp/ ничего не меняет: остальные сайты на аккаунте остаются как есть.
#
# Загрузка через curl (есть на любом runner'е) — без lftp и без apt,
# чтобы не зависеть от установки пакетов и особенностей FTP-клиента.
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

ftp_list() { # ftp_list <path>
  local path="$1"
  curl -sS --ssl-reqd -k --max-time 60 \
    --user "$USER_NAME:$PASS" \
    "ftp://$HOST/${path}" 2>/dev/null || \
  curl -sS -k --max-time 60 \
    --user "$USER_NAME:$PASS" \
    "ftp://$HOST/${path}" 2>/dev/null
}

echo "== Диагностика окружения"
echo "host_len=${#HOST} user_len=${#USER_NAME} pass_len=${#PASS} base_dir='${BASE_DIR}'"

echo "== Корень FTP (только читаем)"
ROOT_LISTING="$(ftp_list '')"
if [ -z "$ROOT_LISTING" ]; then
  echo "Список корня пуст — показываю ответ сервера:"
  curl -sS -v --max-time 30 --user "$USER_NAME:$PASS" "ftp://$HOST/" 2>&1 | tail -n 30 || true
  curl -sS -v -k --max-time 30 --user "$USER_NAME:$PASS" "ftp://$HOST/" 2>&1 | tail -n 30 || true
  echo "Не удалось прочитать корень FTP"; exit 1
fi
echo "$ROOT_LISTING" | head -n 40 | awk '{print "   " $NF}'

# Как и основной деплой: определяем документ-рут mylinks.bar, если секрет пуст.
if [ -z "$BASE_DIR" ]; then
  if echo "$ROOT_LISTING" | awk '{print $NF}' | grep -qx 'mylinks.bar'; then
    BASE_DIR="mylinks.bar/public_html"
  elif echo "$ROOT_LISTING" | awk '{print $NF}' | grep -qx 'public_html'; then
    BASE_DIR="public_html"
  elif echo "$ROOT_LISTING" | awk '{print $NF}' | grep -qx 'index.html'; then
    BASE_DIR=""
  else
    echo "Не удалось определить каталог сайта. Задайте BEGET_FTP_DIR (например mylinks.bar/public_html)."
    echo "Корень FTP выглядит так:"
    echo "$ROOT_LISTING" | head -n 20
    exit 1
  fi
fi

TARGET="${BASE_DIR%/}/dp"
TARGET="${TARGET#/}"
echo "Документ-рут сайта: ${BASE_DIR:-<корень FTP>}"
echo "Цель выгрузки: /$TARGET (пишем только сюда)"

echo "== Что уже лежит в /$TARGET"
echo "$(ftp_list "$TARGET/")" | head -n 10 | awk '{print "   " $NF}' || echo "   (пусто или каталога ещё нет)"

FILES=$(printf '%s\n' index.html styles.css app.js icons-manifest.js
  find icons -type f 2>/dev/null
  find fonts -type f 2>/dev/null
)
COUNT=$(echo "$FILES" | wc -l)
echo "== Upload: $COUNT файлов"

upload_one() { # upload_one <file>
  local file="$1"
  local url="ftp://$HOST/$TARGET/$file"
  curl -sS --fail --ssl-reqd -k --ftp-create-dirs --max-time 120 \
    --user "$USER_NAME:$PASS" -T "$file" "$url" && return 0
  curl -sS --fail -k --ftp-create-dirs --max-time 120 \
    --user "$USER_NAME:$PASS" -T "$file" "$url" && return 0
  return 1
}

failed=0
n=0
while IFS= read -r file; do
  [ -z "$file" ] && continue
  n=$((n + 1))
  if ! upload_one "$file"; then
    echo "   ! не удалось: $file"
    failed=$((failed + 1))
  elif [ $((n % 10)) -eq 0 ]; then
    echo "   ... $n / $COUNT"
  fi
done <<< "$FILES"

echo "Загружено: $((COUNT - failed)) из $COUNT"
if [ "$failed" -gt 0 ]; then
  echo "Есть ошибки загрузки — деплой не считается успешным"; exit 1
fi

echo "== Проверка"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$DP_URL" || true)
echo "$DP_URL -> $code"
if [ "$code" != "200" ]; then
  echo "Файлы загружены, но сайт не отвечает 200."
  echo "Проверьте: поддомен dp.mylinks.bar в панели Beget указывает на каталог ${TARGET} и включён SSL."
  exit 0
fi
if curl -fsS --max-time 20 "$DP_URL" | grep -q 'mylinks.bar'; then
  echo "Deploy OK"
else
  echo "Страница отдала неожиданную разметку"; exit 1
fi
