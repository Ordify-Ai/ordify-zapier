const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('./helpers');

const testAuth = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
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
      helpText: 'Ordify API base URL',
    },
    {
      key: 'api_key',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText: 'Ordify API key sent via api-key header',
    },
  ],
};
