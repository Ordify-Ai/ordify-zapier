const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('./helpers');

const validateBaseUrl = (value) => {
  const normalized = normalizeBaseUrl(value);
  let parsed;
  try {
    parsed = new URL(normalized);
  } catch (_) {
    throw new Error('Base URL must be a valid URL, for example https://r.ordify.ai');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Base URL must start with http:// or https://');
  }
  if (!parsed.hostname) {
    throw new Error('Base URL must include a hostname');
  }
  return normalized;
};

const testAuth = async (z, bundle) => {
  const baseUrl = validateBaseUrl(bundle.authData.base_url);
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/a2a/available`,
    headers: buildHeaders(bundle),
  }, 'Authentication test');
  return response.data;
};

module.exports = {
  type: 'custom',
  test: testAuth,
  connectionLabel: '{{bundle.authData.base_url}}',
  fields: [
    {
      key: 'base_url',
      label: 'Base URL',
      type: 'string',
      required: true,
      default: 'https://r.ordify.ai/',
      helpText: 'Ordify API base URL. Example: https://r.ordify.ai/ . Docs: https://ordify.ai',
    },
    {
      key: 'api_key',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText: 'Create your key in Ordify settings. Docs: https://ordify.ai . Sent in the api-key header.',
    },
  ],
};
