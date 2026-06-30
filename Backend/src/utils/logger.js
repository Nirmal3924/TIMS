// ANSI color codes for professional terminal output
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
  bgRed: '\x1b[41m',
};

const getTimestamp = () => {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
};

const formatMessage = (level, args) => {
  const time = `${colors.gray}${getTimestamp()}${colors.reset}`;
  const message = args
    .map((arg) => (typeof arg === 'object' ? JSON.stringify(arg) : String(arg)))
    .join(' ');

  switch (level) {
    case 'INFO':
      return `${time}  ${colors.green}✓${colors.reset} ${message}`;
    case 'WARN':
      return `${time}  ${colors.yellow}⚠${colors.reset} ${colors.yellow}${message}${colors.reset}`;
    case 'ERROR':
      return `${time}  ${colors.red}✗${colors.reset} ${colors.red}${message}${colors.reset}`;
    case 'SERVER':
      return `${time}  ${colors.cyan}●${colors.reset} ${message}`;
    default:
      return `${time}  ${message}`;
  }
};

module.exports = {
  info: (...args) => console.log(formatMessage('INFO', args)),
  warn: (...args) => console.warn(formatMessage('WARN', args)),
  error: (...args) => console.error(formatMessage('ERROR', args)),
  server: (...args) => console.log(formatMessage('SERVER', args)),
  blank: () => console.log(),
};
