const listCrewsAction = require('../actions/list_crews');

module.exports = {
  key: 'search_crews',
  noun: 'Crew',
  display: {
    label: 'Find Crew',
    description: 'Search/list available crews from Ordify',
  },
  operation: {
    inputFields: [
      {
        key: 'query',
        label: 'Query',
        type: 'string',
        required: false,
        helpText: 'Optional crew name/id filter',
      },
    ],
    perform: listCrewsAction.operation.perform,
    sample: listCrewsAction.operation.sample,
  },
};
