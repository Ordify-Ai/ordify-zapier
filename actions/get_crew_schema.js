const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const crewId = bundle.inputData.crew_id;
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/a2a/${encodeURIComponent(crewId)}`,
    headers: buildHeaders(bundle),
  }, 'Get Crew Schema');
  return { id: crewId, crew_id: crewId, ...response.data };
};

module.exports = {
  key: 'get_crew_schema',
  noun: 'Crew Schema',
  display: {
    label: 'Get Crew Schema',
    description: 'Get crew schema and agent card from /a2a/{crew_id}',
  },
  operation: {
    inputFields: [
      {
        key: 'crew_id',
        label: 'Crew ID',
        type: 'string',
        required: true,
      },
    ],
    perform,
    sample: {
      id: 'crew_123',
      crew_id: 'crew_123',
      name: 'Research Crew',
      description: 'Crew schema details',
    },
  },
};
