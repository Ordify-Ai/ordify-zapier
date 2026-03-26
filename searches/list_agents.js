const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/chat/agents`,
    headers: buildHeaders(bundle),
  }, 'Find Agent');

  const agents = Array.isArray(response.data?.agents) ? response.data.agents : [];
  const query = String(bundle.inputData?.query || '').trim().toLowerCase();
  const filtered = query
    ? agents.filter((row) => {
        const haystack = `${row.id || ''} ${row.name || ''} ${row.description || ''}`.toLowerCase();
        return haystack.includes(query);
      })
    : agents;

  return filtered.map((row, index) => ({
    id: row.id || `${index}`,
    ...row,
  }));
};

module.exports = {
  key: 'search_agents',
  noun: 'Agent',
  display: {
    label: 'Find Agent',
    description: 'Search/list available agents from Ordify',
  },
  operation: {
    inputFields: [
      {
        key: 'query',
        label: 'Query',
        type: 'string',
        required: false,
        helpText: 'Optional agent name/id filter',
      },
    ],
    perform,
    sample: {
      id: 'agent_123',
      name: 'Support Agent',
      description: 'Handles support questions',
      is_user_agent: true,
    },
  },
};
