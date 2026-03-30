const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const jobId = bundle.inputData.job_id;
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/jobs/${encodeURIComponent(jobId)}`,
    headers: buildHeaders(bundle),
  }, 'Get Task');
  return { id: jobId, job_id: jobId, ...response.data };
};

module.exports = {
  key: 'get_task',
  noun: 'Task',
  display: {
    label: 'Get Job Status',
    description: 'Get job status via GET /jobs/{job_id}',
  },
  operation: {
    inputFields: [
      {
        key: 'job_id',
        label: 'Job ID',
        type: 'string',
        required: true,
      },
    ],
    perform,
    sample: {
      id: 'job_123',
      job_id: 'job_123',
      status: 'running',
    },
  },
};
