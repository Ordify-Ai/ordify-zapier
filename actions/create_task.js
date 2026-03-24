const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const crewId = bundle.inputData.crew_id;
  let inputData = {};
  if (bundle.inputData.input_data_json) {
    try {
      inputData = JSON.parse(bundle.inputData.input_data_json);
    } catch (error) {
      throw new Error('input_data_json must be valid JSON object text');
    }
  }

  const payload = {
    role: 'user',
    parts: [
      { kind: 'text', text: bundle.inputData.message },
      ...(Object.keys(inputData).length > 0 ? [{ kind: 'data', data: inputData }] : []),
    ],
  };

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

  return [{ id: data.job_id, crew_id: crewId, ...data }];
};

module.exports = {
  key: 'create_task',
  noun: 'Task',
  display: {
    label: 'Create Task',
    description: 'Execute a crew task via POST /a2a/{crew_id}',
  },
  operation: {
    inputFields: [
      { key: 'crew_id', label: 'Crew ID', type: 'string', required: true },
      { key: 'message', label: 'Message', type: 'text', required: true },
      {
        key: 'input_data_json',
        label: 'Input Data JSON',
        type: 'text',
        required: false,
        helpText: 'Optional JSON object for structured crew inputs',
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
