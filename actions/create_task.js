const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const sleep = async (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const TERMINAL_STATUSES = new Set([
  'complete',
  'completed',
  'failed',
  'cancelled',
  'canceled',
  'timeout',
  'timed_out',
  'error',
]);

const isTerminal = (status) => TERMINAL_STATUSES.has(String(status || '').toLowerCase());

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const crewId = bundle.inputData.crew_id;
  const executionMode = bundle.inputData.execution_mode || 'async';
  const inputDataRaw = bundle.inputData.input_data_json;
  const inputDataProvided =
    inputDataRaw !== undefined &&
    inputDataRaw !== null &&
    String(inputDataRaw).trim() !== '';
  let inputData = {};
  if (inputDataProvided) {
    try {
      inputData = JSON.parse(String(inputDataRaw));
    } catch (error) {
      throw new Error('input_data_json must be valid JSON object text');
    }
    // Treat explicit JSON null as "no structured input".
    if (inputData === null) {
      inputData = {};
    }
    if (typeof inputData !== 'object' || Array.isArray(inputData)) {
      throw new Error('input_data_json must be a JSON object');
    }
  }

  const payload = {
    role: 'user',
    parts: [],
  };
  const message = String(bundle.inputData.message || '').trim();
  if (message) {
    payload.parts.push({ kind: 'text', text: message });
  }
  // If user explicitly provided input_data_json (including "{}"), send it.
  if (inputDataProvided || Object.keys(inputData).length > 0) {
    payload.parts.push({ kind: 'data', data: inputData });
  }
  // Allow no-message/no-input crews to run with an empty data payload.
  if (payload.parts.length === 0) {
    payload.parts.push({ kind: 'data', data: {} });
  }

  const response = await requestWithRetry(z, {
    method: 'POST',
    url: `${baseUrl}/a2a/${encodeURIComponent(crewId)}`,
    headers: buildHeaders(bundle),
    body: payload,
    json: true,
  }, 'Create Task');

  const data = response.data || {};
  if (!data.job_id) {
    throw new Error('Create Task response missing job_id');
  }

  if (executionMode !== 'wait_for_completion') {
    return { id: data.job_id, crew_id: crewId, execution_mode: 'async', ...data };
  }

  const timeoutSeconds = Number(bundle.inputData.wait_timeout_seconds || 180);
  const pollIntervalMs = 2000;
  const maxAttempts = Math.max(1, Math.ceil((timeoutSeconds * 1000) / pollIntervalMs));

  let statusData = {};
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const statusResponse = await requestWithRetry(z, {
      method: 'GET',
      url: `${baseUrl}/jobs/${encodeURIComponent(data.job_id)}`,
      headers: buildHeaders(bundle),
    }, 'Get Task');
    statusData = statusResponse.data || {};
    if (isTerminal(statusData.status)) break;
    await sleep(pollIntervalMs);
  }

  if (!isTerminal(statusData.status)) {
    throw new Error(`Task ${data.job_id} did not reach terminal status within ${timeoutSeconds}s`);
  }

  let resultData = null;
  if (['complete', 'completed'].includes(String(statusData.status || '').toLowerCase())) {
    const resultResponse = await requestWithRetry(z, {
      method: 'GET',
      url: `${baseUrl}/jobs/${encodeURIComponent(data.job_id)}/result`,
      headers: buildHeaders(bundle),
    }, 'Get Task Result');
    resultData = resultResponse.data || null;
  }

  return {
    id: data.job_id,
    crew_id: crewId,
    execution_mode: 'wait_for_completion',
    ...data,
    final_status: statusData.status,
    job: statusData,
    result: resultData,
  };
};

module.exports = {
  key: 'create_task',
  noun: 'Task',
  display: {
    label: 'Execute Crew',
    description: 'Execute a crew via POST /a2a/{crew_id} with async/wait modes',
  },
  operation: {
    inputFields: [
      (z, bundle) => {
        const mode = bundle.inputData?.execution_mode || 'async';
        return [
          {
            key: 'crew_id',
            label: 'Crew ID',
            type: 'string',
            required: true,
          },
          { key: 'message', label: 'Message', type: 'text', required: false },
          {
            key: 'input_data_json',
            label: 'Input Data JSON',
            type: 'text',
            required: false,
            default: '{}',
            helpText: 'Optional JSON object for structured crew inputs',
          },
          {
            key: 'execution_mode',
            label: 'Execution Mode',
            type: 'string',
            required: true,
            default: 'async',
            altersDynamicFields: true,
            choices: {
              async: 'Async (Return Job ID Immediately)',
              wait_for_completion: 'Wait For Completion',
            },
          },
          ...(mode === 'wait_for_completion'
            ? [{
                key: 'wait_timeout_seconds',
                label: 'Wait Timeout Seconds',
                type: 'integer',
                required: false,
                default: 180,
                helpText: 'Maximum time to poll for terminal status',
              }]
            : []),
        ];
      },
    ],
    perform,
    sample: {
      id: 'job_123',
      job_id: 'job_123',
      status: 'starting',
      context_id: 'ctx_123',
      status_url: '/jobs/job_123/result',
    },
  },
};
