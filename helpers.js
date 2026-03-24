const DEFAULT_BASE_URL = 'https://r.ordify.ai/';

const normalizeBaseUrl = (value) => {
  const raw = (value || DEFAULT_BASE_URL).trim();
  return raw.replace(/\/+$/, '');
};

const buildHeaders = (bundle) => ({
  'content-type': 'application/json',
  'api-key': bundle.authData.api_key,
});

const parseSseText = (raw) => {
  const lines = String(raw || '').split('\n');
  const chunks = [];
  let text = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    try {
      const parsed = JSON.parse(payload);
      if (typeof parsed.text === 'string' && parsed.text.length > 0) {
        chunks.push(parsed.text);
        text += parsed.text;
      }
    } catch (_) {
      // Ignore malformed SSE chunks and continue.
    }
  }

  return { text, chunks };
};

const throwForResponse = (response, context) => {
  if (response.status >= 200 && response.status < 300) return;
  const detail =
    response.data?.detail ||
    response.data?.message ||
    response.content ||
    response.statusText ||
    'Request failed';
  throw new Error(`${context} failed (${response.status}): ${detail}`);
};

const sleep = async (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const requestWithRetry = async (z, request, context, maxRetries = 2) => {
  let lastResponse = null;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const response = await z.request(request);
    lastResponse = response;
    if (response.status < 400) return response;
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === maxRetries) {
      throwForResponse(response, context);
    }
    await sleep((attempt + 1) * 1000);
  }
  throwForResponse(lastResponse, context);
};

module.exports = {
  DEFAULT_BASE_URL,
  normalizeBaseUrl,
  buildHeaders,
  parseSseText,
  throwForResponse,
  requestWithRetry,
};
