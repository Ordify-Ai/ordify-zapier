const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/a2a/available`,
    headers: buildHeaders(bundle),
  }, 'List Available Crews');

  const rows = Array.isArray(response.data) ? response.data : [];
  const query = String(bundle.inputData?.query || '').trim().toLowerCase();
  const filtered = query
    ? rows.filter((row) => {
        const haystack = `${row.id || ''} ${row.crew_id || ''} ${row.name || ''} ${row.description || ''}`.toLowerCase();
        return haystack.includes(query);
      })
    : rows;

  const crews = filtered.map((row, index) => ({
    id: row.id || row.crew_id || row.slug || `${index}`,
    ...row,
  }));
  return {
    id: `${Date.now()}`,
    count: crews.length,
    crews,
  };
};

module.exports = {
  key: 'list_crews',
  noun: 'Crew',
  display: {
    label: 'List Available Crews',
    description: 'List available Ordify crews from /a2a/available',
  },
  operation: {
    perform,
    sample: {
      id: 'list_123',
      count: 1,
      crews: [
        {
          id: 'crew_123',
          crew_id: 'crew_123',
          name: 'Research Crew',
          description: 'Research and summarize topics',
        },
      ],
    },
  },
};
