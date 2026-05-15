#!/bin/bash
set -e

LAN_IP=$(ipconfig getifaddr en0 2>/dev/null || ifconfig | grep 'inet ' | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
echo "LAN IP: $LAN_IP"

CERT_DIR="/tmp/certs"
mkdir -p "$CERT_DIR"

openssl req -x509 -newkey rsa:2048 \
  -keyout "$CERT_DIR/key.pem" \
  -out "$CERT_DIR/cert.pem" \
  -days 365 -nodes \
  -subj "/CN=$LAN_IP" \
  -addext "subjectAltName=DNS:$LAN_IP,IP:$LAN_IP,IP:127.0.0.1,DNS:localhost" \
  2>/dev/null

echo "Cert generated for $LAN_IP"

export HTTPS_CERT="$CERT_DIR/cert.pem"
export HTTPS_KEY="$CERT_DIR/key.pem"

npx vue-cli-service serve
