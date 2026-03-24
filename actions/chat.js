const {
  normalizeBaseUrl,
  buildHeaders,
  parseSseText,
  requestWithRetry,
} = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const body = {
    message: bundle.inputData.message,
    context: bundle.inputData.context || undefined,
    use_thinking: bundle.inputData.use_thinking || false,
    use_grounding: bundle.inputData.use_grounding || false,
    rag_enabled: bundle.inputData.rag_enabled || false,
    agent_mode: bundle.inputData.agent_mode || false,
  };

  const response = await requestWithRetry(z, {
    method: 'POST',
    url: `${baseUrl}/chat`,
    headers: buildHeaders(bundle),
    body,
    json: true,
    raw: true,
  }, 'Chat');

  const raw = response.content || '';
  const parsed = parseSseText(raw);
  return [
    {
      id: `${Date.now()}`,
      text: parsed.text,
      chunk_count: parsed.chunks.length,
      chunks: parsed.chunks,
      raw,
    },
  ];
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
      { key: 'message', label: 'Message', type: 'text', required: true },
      { key: 'context', label: 'Context', type: 'text', required: false },
      { key: 'use_thinking', label: 'Use Thinking', type: 'boolean', required: false },
      { key: 'use_grounding', label: 'Use Grounding', type: 'boolean', required: false },
      { key: 'rag_enabled', label: 'RAG Enabled', type: 'boolean', required: false },
      { key: 'agent_mode', label: 'Agent Mode', type: 'boolean', required: false },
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
