#!/usr/bin/env bash
set -euo pipefail
umask 077
export MSYS_NO_PATHCONV=1

DIR="$HOME/.keystores"
KS="$DIR/baldeacao.p12"
SENHA_ARQ="$DIR/baldeacao.senha"
mkdir -p "$DIR"

gh auth status >/dev/null 2>&1 || { echo "Rode 'gh auth login' antes."; exit 1; }

if [ -e "$KS" ]; then
  # Nunca recria: uma chave nova impediria atualizar o app instalado.
  echo "A chave já existe em $KS. Só vou reenviar os secrets."
else
  TMP="$(mktemp -d)"
  trap 'rm -rf "$TMP"' EXIT

  openssl rand -hex 24 | tr -d '\r\n' > "$SENHA_ARQ"
  openssl req -x509 -newkey rsa:2048 -nodes -days 10000 -subj "/CN=Baldeacao" \
    -keyout "$TMP/key.pem" -out "$TMP/cert.pem" 2>/dev/null
  openssl pkcs12 -export -name baldeacao -inkey "$TMP/key.pem" -in "$TMP/cert.pem" \
    -out "$TMP/baldeacao.p12" -passout "file:$SENHA_ARQ"
  mv "$TMP/baldeacao.p12" "$KS"
fi

openssl base64 -A -in "$KS" | gh secret set ANDROID_KEYSTORE_BASE64
gh secret set ANDROID_KEYSTORE_PASSWORD < "$SENHA_ARQ"

echo "Secrets enviados. A chave está em $DIR. Faça uma cópia de segurança dessa pasta."
