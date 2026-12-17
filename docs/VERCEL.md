# Deploy su Vercel

Il sito usa Turso (database, via `libsql`) e Cloudflare R2 (foto). Senza queste variabili funziona come prima (SQLite + disco, per VPS/Docker).

Variabili d'ambiente su Vercel:
- `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`
- `ADMIN_USERNAME`, `ADMIN_PASSWORD` (solo al primo avvio con database vuoto)
- `APP_ENCRYPTION_KEY` (64 caratteri esadecimali, solo se si usa Instagram)
- `SITE_DOMAIN` (dominio o URL della preview)

Limiti noti: le richieste su Vercel sono max 4,5 MB, quindi le foto caricate dall'admin devono pesare meno di circa 4 MB (la compressione avviene sul server). I backup su disco e la manutenzione dei file non si applicano.
