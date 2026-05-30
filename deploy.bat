@echo off
REM ============================================================
REM  deploy.bat — Gabriel Machado · machadogbr.com.br
REM  Roda no seu computador (Windows)
REM  Requer: Node.js 18+ instalado (https://nodejs.org)
REM ============================================================

REM Defina suas credenciais como variáveis de ambiente do sistema, não aqui.
REM Painel Cloudflare → My Profile → API Tokens
set CLOUDFLARE_API_TOKEN=%CLOUDFLARE_API_TOKEN%
set CLOUDFLARE_ACCOUNT_ID=%CLOUDFLARE_ACCOUNT_ID%
set PROJECT=machadogbr

echo.
echo  Iniciando deploy -- machadogbr.com.br
echo  ----------------------------------------

where wrangler >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
  echo  Instalando wrangler...
  npm install -g wrangler
)

echo.
echo  Fazendo deploy no Cloudflare Pages...
wrangler pages deploy . --project-name %PROJECT% --branch main --commit-message "deploy: site machadogbr"

echo.
echo  Deploy concluido!
echo.
echo  PROXIMO PASSO -- conectar dominio:
echo    1. Acesse: https://dash.cloudflare.com
echo    2. Workers & Pages ^> machadogbr
echo    3. Aba "Custom Domains" ^> Set up a custom domain
echo    4. Digite: machadogbr.com.br
echo    5. Confirme e aguarde ate 5 min
echo.
pause
