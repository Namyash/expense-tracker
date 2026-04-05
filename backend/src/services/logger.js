const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const CURRENT_LEVEL = LOG_LEVELS[process.env.LOG_LEVEL || 'info'];

function log(level, context, message, meta = {}) {
  if (LOG_LEVELS[level] < CURRENT_LEVEL) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    context,
    message,
    ...meta
  };

  if (level === 'error') {
    console.error(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

module.exports = {
  debug: (ctx, msg, meta) => log('debug', ctx, msg, meta),
  info: (ctx, msg, meta) => log('info', ctx, msg, meta),
  warn: (ctx, msg, meta) => log('warn', ctx, msg, meta),
  error: (ctx, msg, meta) => log('error', ctx, msg, meta),
};
