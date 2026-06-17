const formatMessage = (level, args) => {
  const timestamp = new Date().toISOString();
  const message = args
    .map((arg) => (typeof arg === 'object' ? JSON.stringify(arg) : String(arg)))
    .join(' ');
  return `[${timestamp}] [${level}] ${message}`;
};

module.exports = {
  info: (...args) => console.log(formatMessage('INFO', args)),
  warn: (...args) => console.warn(formatMessage('WARN', args)),
  error: (...args) => console.error(formatMessage('ERROR', args)),
};
