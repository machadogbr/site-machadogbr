/**
 * Gabriel Machado — WhatsApp Proxy Worker
 * Proxy seguro para envio de mensagens via Chatiops
 */

const CHATIOPS_BASE = 'https://api.chatiops.tiops.com.br';

const ALLOWED_ORIGINS = [
  'https://machadogbr.com.br',
  'https://machadogbr.pages.dev',
];

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(data, status = 200, origin = '') {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  });
}

function err(msg, status = 400, origin = '') {
  return json({ error: msg }, status, origin);
}

// Rate limiting simples por IP via contador em memória (reset por instância)
const rateLimitMap = new Map();
function checkRateLimit(ip) {
  const now = Date.now();
  const window = 60_000; // 1 minuto
  const maxRequests = 10;
  const entry = rateLimitMap.get(ip) || { count: 0, start: now };
  if (now - entry.start > window) {
    rateLimitMap.set(ip, { count: 1, start: now });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count++;
  rateLimitMap.set(ip, entry);
  return true;
}

async function sendWpp(env, number, message, priority = 'media') {
  const clean = number.replace(/\D/g, '');
  const destino = clean.startsWith('55') ? clean : `55${clean}`;
  const res = await fetch(`${CHATIOPS_BASE}/api/messages/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.CHATIOPS_TOKEN}`,
    },
    body: JSON.stringify({ number: destino, body: message, priority }),
  });
  return res;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    // Preflight CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // Validação de origem
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return err('Origem não autorizada', 403, origin);
    }

    // Rate limiting por IP
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(ip)) {
      return err('Muitas requisições. Tente novamente em 1 minuto.', 429, origin);
    }

    // ── PROXY WHATSAPP (/wpp) ─────────────────────────────────────────────
    if (url.pathname === '/wpp' && request.method === 'POST') {
      let body;
      try { body = await request.json(); } catch { return err('Body inválido', 400, origin); }

      const { number, message, priority = 'media' } = body;
      if (!number || !message) return err('Campos obrigatórios: number, message', 400, origin);

      // Validação básica do número
      const cleanNumber = number.replace(/\D/g, '');
      if (cleanNumber.length < 10 || cleanNumber.length > 15) {
        return err('Número de telefone inválido', 400, origin);
      }

      // Limitar tamanho da mensagem
      if (message.length > 2000) {
        return err('Mensagem muito longa (máx. 2000 caracteres)', 400, origin);
      }

      try {
        const res = await sendWpp(env, number, message, priority);
        const data = await res.json();
        return json(data, res.status, origin);
      } catch (e) {
        return err('Erro ao enviar mensagem', 500, origin);
      }
    }

    return err('Rota não encontrada', 404, origin);
  },
};
