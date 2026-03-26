const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/a2a/available`,
    headers: buildHeaders(bundle),
  }, 'Find Crew');

  const rows = Array.isArray(response.data) ? response.data : [];
  const query = String(bundle.inputData?.query || '').trim().toLowerCase();
  const filtered = query
    ? rows.filter((row) => {
        const haystack = `${row.id || ''} ${row.crew_id || ''} ${row.name || ''} ${row.description || ''}`.toLowerCase();
        return haystack.includes(query);
      })
    : rows;

  return filtered.map((row, index) => ({
    id: row.id || row.crew_id || row.slug || `${index}`,
    ...row,
  }));
};

module.exports = {
  key: 'search_crews',
  noun: 'Crew',
  display: {
    label: 'Find Crew',
    description: 'Search/list available crews from Ordify',
  },
  operation: {
    inputFields: [
      {
        key: 'query',
        label: 'Query',
        type: 'string',
        required: false,
        helpText: 'Optional crew name/id filter',
      },
    ],
    perform,
    sample: {
      id: 'crew_123',
      crew_id: 'crew_123',
      name: 'Research Crew',
      description: 'Search/list available crews from Ordify',
    },
  },
};
