#!/usr/bin/env bash
# Ставит сервер: вход, выкладка, токен, бот, адрес в игру. Можно запускать повторно.
# С адресом (up.sh https://…workers.dev) делает только последний шаг: бот и адрес в игру.
# up.sh token: заменить токен бота.
set -euo pipefail
cd "$(dirname "$0")"
# рабочие ключи Cloudflare из окружения сюда попасть не должны
unset CLOUDFLARE_API_TOKEN CLOUDFLARE_API_KEY CLOUDFLARE_EMAIL CLOUDFLARE_ACCOUNT_ID CF_API_TOKEN CF_API_KEY CF_EMAIL CF_ACCOUNT_ID
# wrangler нужен Node 22.19+. Если стоит старее, берём свежий только на этот запуск, установленный не трогаем
if ! node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 19) ? 0 : 1)'; then
  if [[ -n "${FRESH_NODE:-}" ]]; then
    echo "Не вышло взять свежий Node, сейчас $(node -v). Нужен 22.19 или новее."
    exit 1
  fi
  echo "Node $(node -v) староват, на время запуска беру 24-й. Твой не меняю."
  export FRESH_NODE=1
  exec npx --yes -p node@24 -- bash "$PWD/up.sh" "$@"
fi
# внешний npx оставляет свои настройки в окружении, вложенному они мешают
unset npm_config_package npm_config_call
w() { npx --yes wrangler@4.177.0 "$@"; }

out=$(mktemp)
url="${1:-}"
fresh=""
want=""
[[ "$url" == token ]] && { fresh=1; url=""; }
if [[ -z "$url" ]]; then

echo "1/4. Аккаунт Cloudflare"
who=$(w whoami 2>&1 || true)
if ! grep -qi "logged in" <<<"$who" || grep -qi "not logged in" <<<"$who"; then
  w login
  who=$(w whoami 2>&1 || true)
fi
echo "$who"
if ! grep -qi "logged in" <<<"$who"; then
  echo "Войти не получилось. Пришли мне вывод выше."
  exit 1
fi
read -r -p "Это твой личный аккаунт, не рабочий? [y/N] " ok
if [[ ! "$ok" =~ ^[yYдД]$ ]]; then
  echo "Остановилась. Выйди командой: npx wrangler logout, потом запусти скрипт снова."
  exit 1
fi

echo "2/4. Выкладка"
WRANGLER_OUTPUT_FILE_PATH="$out" w deploy
url=$(node -e '
const t = require("fs").readFileSync(process.argv[1], "utf8").split("\n").filter(Boolean).map((x) => JSON.parse(x));
const d = t.filter((x) => x.type === "deploy").pop();
const u = (d?.targets || []).find((x) => /workers\.dev/.test(x)) || "";
process.stdout.write(u && !u.startsWith("http") ? "https://" + u : u);
' "$out")
if [[ -z "$url" ]]; then
  echo "Не нашла адрес сервера в ответе wrangler. Пришли мне вывод выше."
  exit 1
fi
url="${url%/}"
want=$(node -e '
const t = require("fs").readFileSync(process.argv[1], "utf8").split("\n").filter(Boolean).map((x) => JSON.parse(x));
process.stdout.write(t.filter((x) => x.type === "deploy").pop()?.version_id || "");
' "$out")

if [[ -z "$fresh" ]] && w secret list 2>/dev/null | grep -q BOT_TOKEN; then
  echo "3/4. Токен бота уже на месте"
else
  echo "3/4. Токен бота: вставь его из BotFather и нажми Enter, на экране он не появится"
  w secret put BOT_TOKEN
  want="" # с новым токеном номер версии уже другой
fi

fi

echo "4/4. Подключаю бота. Новому адресу нужно время на сертификат, обычно до 15 минут"
code=000
for i in $(seq 1 120); do
  code=$(curl -s -m 15 -o "$out" -w '%{http_code}' "$url/setup" || true)
  # новая версия расходится по сети не мгновенно: ждём ответа именно от неё
  if [[ "$code" != 000 ]] && { [[ "$code" != 200 || -z "$want" ]] || grep -q "$want" "$out"; }; then break; fi
  printf '.'
  sleep 8
done
echo
if [[ "$code" == 000 ]]; then
  echo "Адрес пока не отвечает. Подожди и доделай одной командой, токен вводить не надо:"
  echo "  bash server/up.sh $url"
  exit 1
elif [[ "$code" != 200 ]]; then
  echo "Не вышло ($code): $(cat "$out")"
  exit 1
fi
node -e '
const fs = require("fs"), f = "../src/config.js";
fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/API = .*;/, `API = "${process.argv[1]}";`.replace(/"/g, "\x27")));
' "$url"
echo
echo "Сервер работает: $url"
echo "Если ставишь впервые, сразу напиши боту /stats: отчёты будут приходить тому, кто сделал это первым."
