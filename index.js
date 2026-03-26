const authentication = require('./authentication');
const chatAction = require('./actions/chat');
const listAgentsAction = require('./actions/list_agents');
const listCrewsAction = require('./actions/list_crews');
const getCrewSchemaAction = require('./actions/get_crew_schema');
const createTaskAction = require('./actions/create_task');
const getTaskAction = require('./actions/get_task');
const getTaskResultAction = require('./actions/get_task_result');
const searchCrews = require('./searches/list_crews');
const searchAgents = require('./searches/list_agents');

module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,
  authentication,
  beforeRequest: [],
  afterResponse: [],
  creates: {
    chat: chatAction,
    list_agents: listAgentsAction,
    list_crews: listCrewsAction,
    get_crew_schema: getCrewSchemaAction,
    create_task: createTaskAction,
    get_task: getTaskAction,
    get_task_result: getTaskResultAction,
  },
  searches: {
    search_agents: searchAgents,
    search_crews: searchCrews,
  },
  triggers: {},
};
