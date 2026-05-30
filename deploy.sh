#!/bin/bash
# ============================================================
#  deploy.sh — Gabriel Machado · machadogbr.com.br
#  Roda no seu computador (Mac ou Linux)
#  Requer: Node.js 18+ instalado (https://nodejs.org)
# ============================================================

set -e

# Defina suas credenciais como variáveis de ambiente, não aqui.
# export CLOUDFLARE_API_TOKEN="seu-token-aqui"
# export CLOUDFLARE_ACCOUNT_ID="seu-account-id-aqui"
PROJECT="machadogbr"

echo ""
echo "🚀  Iniciando deploy — machadogbr.com.br"
echo "─────────────────────────────────────────"

# Instalar wrangler se não existir
if ! command -v wrangler &> /dev/null; then
  echo "📦  Instalando wrangler..."
  npm install -g wrangler
fi

# Entrar na pasta do site
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo ""
echo "📁  Arquivos a enviar:"
ls -lh index.html _redirects _headers

echo ""
echo "☁️   Fazendo deploy no Cloudflare Pages..."
wrangler pages deploy . \
  --project-name "$PROJECT" \
  --branch main \
  --commit-message "deploy: site machadogbr"

echo ""
echo "✅  Deploy concluído!"
echo ""
echo "─────────────────────────────────────────"
echo "PRÓXIMO PASSO — conectar domínio:"
echo ""
echo "  1. Acesse: https://dash.cloudflare.com"
echo "  2. Workers & Pages → machadogbr"
echo "  3. Aba 'Custom Domains' → Set up a custom domain"
echo "  4. Digite: machadogbr.com.br"
echo "  5. Confirme e aguarde até 5 min"
echo "─────────────────────────────────────────"
echo ""
