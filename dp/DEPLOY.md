# dp.mylinks.bar — деплой

Сайт полностью статический: `index.html`, `styles.css`, `app.js`, `icons/`, `fonts/`,
`icons-manifest.js`. Сборки нет, бэкенда нет, внешних запросов нет.

## Что нужно от домена

Домен `mylinks.bar` живёт на NS `ns1.spaceweb.ru … ns4.spaceweb.pro`, `www` указывает
на `77.222.53.114`. Поддомен настраивается в панели SpaceWeb: раздел DNS → добавить
запись.

## Вариант A — GitHub Pages (проще всего, сервер не трогаем)

1. Создать репозиторий `dp-mylinks` (public) и залить туда папку `dp-mylinks`.
2. В репозитории: Settings → Pages → Source: `Deploy from a branch`, ветка `main`,
   папка `/ (root)`. Получится `https://<user>.github.io/dp-mylinks/`.
3. В корне репозитория положить файл `CNAME` с одной строкой:
   ```
   dp.mylinks.bar
   ```
4. В DNS SpaceWeb добавить запись:
   ```
   Тип: CNAME   Имя: dp   Значение: <user>.github.io.
   ```
5. Подождать 5–30 минут. Pages сам выпустит сертификат (Enforce HTTPS включить в
   настройках Pages).

Плюс: ничего не ставить на сервер. Минус: `github.io` из РФ иногда медленный,
и это внешняя зависимость.

## Вариант B — свой сервер + Caddy (надёжнее для РФ)

На том же сервере, где живёт `mylinks.bar`:

```caddy
dp.mylinks.bar {
	root * /var/www/dp.mylinks.bar
	file_server
	encode gzip zstd

	header {
		Cache-Control "public, max-age=300"
		X-Content-Type-Options "nosniff"
	}
}
```

Проверить конфиг и перезагрузить:

```bash
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

DNS в SpaceWeb:

```
Тип: A   Имя: dp   Значение: 77.222.53.114
```

Caddy сам получит сертификат по HTTP-01, если 80-й порт открыт.

## Автоматическая выгрузка

### B1. GitHub Actions → SSH на сервер (рекомендую для варианта B)

`.github/workflows/deploy.yml` в репозитории:

```yaml
name: deploy
on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: rsync to server
        uses: burnett01/rsync-deployments@7.0.1
        with:
          switches: -avzr --delete --exclude .git --exclude .github
          path: ./
          remote_path: /var/www/dp.mylinks.bar/
          remote_host: ${{ secrets.DEPLOY_HOST }}
          remote_user: ${{ secrets.DEPLOY_USER }}
          remote_key: ${{ secrets.DEPLOY_SSH_KEY }}
```

Секреты в Settings → Secrets and variables → Actions:
`DEPLOY_HOST` (IP сервера), `DEPLOY_USER` (например `root` или `deploy`),
`DEPLOY_SSH_KEY` (приватный ключ, публичная часть — в `~/.ssh/authorized_keys`).

### B2. Или простой git pull по вебхуку

На сервере один раз:

```bash
cd /var/www && git clone git@github.com:<user>/dp-mylinks.git
```

и обновление — `git -C /var/www/dp-mylinks pull` (вручную или по cron).

## Локальная проверка

```bash
node _tools/serve.mjs dp-mylinks 5173
# http://127.0.0.1:5173
```

## Чек-лист перед публикацией

- [ ] `dp` резолвится в нужный адрес (`nslookup dp.mylinks.bar`)
- [ ] HTTPS открывается без предупреждений
- [ ] `index.html` отдаёт 200 без редиректа на `www`
- [ ] иконки и шрифты грузятся с того же домена (в DevTools нет запросов на googleapis)
- [ ] мобильная ширина 390 px: нет горизонтального скролла
