# Deploy (home box, Docker, Tailscale only)

The app is a single node process and one SQLite file, reachable only from your tailnet.
No port is opened and there is no login: the tailnet is the login.

## One time, on the box

```sh
# Tailscale admin console → DNS → enable HTTPS certificates
sudo mkdir -p /srv/hestia && sudo chown "$USER": /srv/hestia
git clone <repo> /srv/hestia && cd /srv/hestia
echo 'ORIGIN=https://<name>.<tailnet>.ts.net' > .env   # name from `tailscale status`
docker compose up -d --build
sudo tailscale serve --bg 3000                         # or grant: tailscale set --operator=$USER
```

Then open that URL from any device in the tailnet. Use `serve`, never `funnel` —
funnel publishes it to the internet, where there is no auth.

The server starts with an empty list. **Do not copy your dev `local.db` over**: it was
built with `db:push`, has no migration history, and the migrator would fail on it (the
container then restart-loops; no data is lost, but the site stays down).

## Update

```sh
docker compose exec -T hestia node scripts/backup.js   # snapshot before a schema change
git pull && docker compose up -d --build
```

Migrations run at container start, so a new schema lands before the app serves.

## Backup

```sh
# crontab -e   (cron's PATH may need the full path to docker)
30 3 * * * cd /srv/hestia && /usr/bin/docker compose exec -T hestia node scripts/backup.js
```

Keeps the last 7 dated copies in `data/backups/`. That folder is on the same disk as the
database — sync it somewhere else if the disk is all you have.

Restore, with the container stopped so nothing is writing:

```sh
docker compose stop
sudo cp data/backups/hestia-YYYY-MM-DD.db data/hestia.db
docker compose start
```

## If something is wrong

- **Forms do nothing / 403**: `ORIGIN` does not match the URL in the address bar.
- **Camera will not start**: you are on an `http://` address. The scanner needs the
  `https://…ts.net` URL.
- **500 on every page**: the volume is not mounted, or `data/` is not writable by the
  container user (`sudo chown -R "$USER": data`).
