const { normalizeBaseUrl, buildHeaders, requestWithRetry } = require('../helpers');

const perform = async (z, bundle) => {
  const baseUrl = normalizeBaseUrl(bundle.authData.base_url);
  const jobId = bundle.inputData.job_id;
  const response = await requestWithRetry(z, {
    method: 'GET',
    url: `${baseUrl}/jobs/${encodeURIComponent(jobId)}/result`,
    headers: buildHeaders(bundle),
  }, 'Get Task Result');
  return { id: jobId, job_id: jobId, ...response.data };
};

module.exports = {
  key: 'get_task_result',
  noun: 'Task Result',
  display: {
    label: 'Get Job Result',
    description: 'Get completed task output via GET /jobs/{job_id}/result',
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
      status: 'complete',
      result: 'Task output',
      output_files: [],
    },
  },
};
