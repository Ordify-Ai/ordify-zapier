const {
  normalizeBaseUrl,
  buildHeaders,
  parseSseText,
  getResponseText,
  requestWithRetry,
} = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const chatMode = bundle.inputData.chat_mode || 'general';
  const isSpecificAgent = chatMode === 'specific_agent';
  const agentId = bundle.inputData.agent_id;
  if (isSpecificAgent && !agentId) {
    throw new Error('agent_id is required when chat_mode is Specific Agent Chat');
  }
  const body = {
    message: bundle.inputData.message,
    context: bundle.inputData.context || undefined,
    use_thinking: bundle.inputData.use_thinking || false,
    use_grounding: bundle.inputData.use_grounding || false,
    rag_enabled: bundle.inputData.rag_enabled || false,
    agent_mode: bundle.inputData.agent_mode || false,
  };
  const url = isSpecificAgent
    ? `${baseUrl}/chat/agents/${encodeURIComponent(agentId)}`
    : `${baseUrl}/chat`;

  const response = await requestWithRetry(z, {
    method: 'POST',
    url,
    headers: buildHeaders(bundle),
    body,
    json: true,
    raw: true,
  }, 'Chat');

  const raw = await getResponseText(response);
  const parsed = parseSseText(raw);
  let text = parsed.text;
  if (!text) {
    try {
      const json = JSON.parse(raw || '{}');
      text = json.text || json.message || json.response || '';
    } catch (_) {
      text = raw;
    }
  }
  return {
    id: `${Date.now()}`,
    text,
    chunk_count: parsed.chunks.length,
    chunks: parsed.chunks,
    raw,
  };
};

module.exports = {
  key: 'chat',
  noun: 'Chat',
  display: {
    label: 'Chat',
    description: 'Send a chat message to Ordify',
  },
  operation: {
    inputFields: [
      (z, bundle) => {
        const mode = bundle.inputData?.chat_mode || 'general';
        return [
          { key: 'message', label: 'Chat Message', type: 'text', required: true },
          {
            key: 'chat_mode',
            label: 'Chat Mode',
            type: 'string',
            required: true,
            default: 'general',
            choices: {
              general: 'General Chat',
              specific_agent: 'Specific Agent Chat',
            },
            altersDynamicFields: true,
          },
          ...(mode === 'specific_agent'
            ? [{
                key: 'agent_id',
                label: 'Agent ID',
                type: 'string',
                required: true,
                helpText: 'Required when using Specific Agent Chat',
                dynamic: 'search_agents.id.name',
              }]
            : []),
          { key: 'context', label: 'Context', type: 'text', required: false },
          { key: 'use_thinking', label: 'Use Thinking', type: 'boolean', required: false },
          { key: 'use_grounding', label: 'Use Grounding', type: 'boolean', required: false },
          { key: 'rag_enabled', label: 'RAG Enabled', type: 'boolean', required: false },
          { key: 'agent_mode', label: 'Agent Mode', type: 'boolean', required: false },
        ];
      },
    ],
    perform,
    sample: {
      id: '1',
      text: 'Hello from Ordify',
      chunk_count: 1,
      chunks: ['Hello from Ordify'],
      raw: 'data: {"text":"Hello from Ordify"}',
    },
    outputFields: [
      { key: 'id', label: 'ID' },
      { key: 'text', label: 'Text' },
      { key: 'chunk_count', label: 'Chunk Count', type: 'integer' },
      { key: 'chunks[]', label: 'Chunks' },
      { key: 'raw', label: 'Raw SSE' },
    ],
  },
};
