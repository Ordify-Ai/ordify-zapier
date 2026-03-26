const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/chat/agents`,
    headers: buildHeaders(bundle),
  }, 'List Available Agents');

  const agents = Array.isArray(response.data?.agents) ? response.data.agents : [];
  return {
    id: 'agent_list',
    count: agents.length,
    total: response.data?.total || agents.length,
    user_agents: response.data?.user_agents || 0,
    public_agents: response.data?.public_agents || 0,
    agents,
  };
};

module.exports = {
  key: 'list_agents',
  noun: 'Agent',
  display: {
    label: 'List Available Agents',
    description: 'List available agents from GET /chat/agents',
  },
  operation: {
    perform,
    sample: {
      id: 'agent_list',
      count: 1,
      total: 1,
      user_agents: 1,
      public_agents: 0,
      agents: [
        {
          id: 'agent_123',
          name: 'Support Agent',
          description: 'Handles support questions',
          is_user_agent: true,
        },
      ],
    },
  },
};
