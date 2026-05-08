const axios = require('axios');

const VALID_STACKS = ['backend', 'frontend'];
const VALID_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'];

const VALID_BACKEND_PACKAGES = [
  'cache', 'controller', 'cron_job', 'db', 'domain',
  'handler', 'repository', 'route', 'service',
  'auth', 'config', 'middleware', 'utils'
];

const VALID_FRONTEND_PACKAGES = [
  'api', 'component', 'hook', 'page', 'state', 'style',
  'auth', 'config', 'middleware', 'utils'
];

async function Log(stack, level, pkg, message) {
  try {
    const lowerStack = stack.toLowerCase();
    const lowerLevel = level.toLowerCase();
    const lowerPkg = pkg.toLowerCase();

    if (!VALID_STACKS.includes(lowerStack)) {
      console.error(`Invalid stack: ${stack}. Allowed values: ${VALID_STACKS.join(', ')}`);
      return;
    }

    if (!VALID_LEVELS.includes(lowerLevel)) {
      console.error(`Invalid level: ${level}. Allowed values: ${VALID_LEVELS.join(', ')}`);
      return;
    }

    if (lowerStack === 'backend' && !VALID_BACKEND_PACKAGES.includes(lowerPkg)) {
      console.error(`Invalid backend package: ${pkg}. Allowed values: ${VALID_BACKEND_PACKAGES.join(', ')}`);
      return;
    }

    if (lowerStack === 'frontend' && !VALID_FRONTEND_PACKAGES.includes(lowerPkg)) {
      console.error(`Invalid frontend package: ${pkg}. Allowed values: ${VALID_FRONTEND_PACKAGES.join(', ')}`);
      return;
    }

    const payload = {
      stack: lowerStack,
      level: lowerLevel,
      package: lowerPkg,
      message: message
    };
    const token = process.env.LOG_API_TOKEN || process.env.REACT_APP_LOG_API_TOKEN || 'YOUR_AUTH_TOKEN_HERE';

    const response = await axios.post('http://4.224.186.213/evaluation-service/logs', payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    return response.data;
  } catch (error) {
    console.error('Failed to send log to evaluation service:', error.message);
  }
}

module.exports = { Log };
