function sendLog(level: 'log' | 'warn' | 'error', message: string, data?: any) {
  let dataStr: string | undefined;

  if (data !== undefined) {
    if (typeof data === 'string') {
      dataStr = data;
    } else {
      try {
        dataStr = JSON.stringify(data);
      } catch {
        dataStr = String(data);
      }
    }
  }

  chrome.runtime.sendMessage({
    type: 'LOG',
    level,
    message,
    data: dataStr,
  });
}

export const logger = {
  log: (message: string, data?: any) => sendLog('log', message, data),
  warn: (message: string, data?: any) => sendLog('warn', message, data),
  error: (message: string, data?: any) => sendLog('error', message, data),
};
