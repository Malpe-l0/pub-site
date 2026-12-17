#!/bin/bash
# Reimposta la password admin e toglie il blocco "troppi tentativi" sul database Turso.
# Uso: bash scripts/admin-reset-turso.sh [nome-utente]
# L'URL è quello del database; il token viene chiesto senza mostrarlo e non viene salvato.
set -e
read -r -p "URL Turso (libsql://...): " TURSO_DATABASE_URL
read -r -s -p "Token Turso (nascosto): " TURSO_AUTH_TOKEN; echo
export TURSO_DATABASE_URL TURSO_AUTH_TOKEN
exec node scripts/admin-reset.ts "${1:-admin}"
