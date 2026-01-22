interface TranslationRequest {
  type: 'TRANSLATE';
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}

interface DetectLanguageRequest {
  type: 'DETECT_LANGUAGE';
  text: string;
}

interface LogRequest {
  type: 'LOG';
  level: 'log' | 'warn' | 'error';
  message: any[];
}

interface TranslationResponse {
  result?: string;
  error?: string;
}

interface DetectLanguageResponse {
  detectedLanguage?: string;
  confidence?: number;
  error?: string;
}

function sendRequest<T extends TranslationResponse | DetectLanguageResponse>(
  request: TranslationRequest | DetectLanguageRequest | LogRequest,
): Promise<T> {
  try {
    return chrome.runtime.sendMessage(request);
  } catch (error) {
    logger.error('sendRequest error', { error: (error as Error).message });
    throw error;
  }
}

function sendLog(level: 'log' | 'warn' | 'error', message: any[]) {
  const logRequest: LogRequest = {
    type: 'LOG',
    level,
    message,
  };

  chrome.runtime.sendMessage(logRequest);
}

export const logger = {
  log: (...message: any[]) => sendLog('log', message),
  warn: (...message: any[]) => sendLog('warn', message),
  error: (...message: any[]) => sendLog('error', message),
};

export async function detectLanguage(text: string): Promise<string> {
  const request: DetectLanguageRequest = {
    type: 'DETECT_LANGUAGE',
    text,
  };

  const response = await sendRequest<DetectLanguageResponse>(request);

  if (response?.detectedLanguage !== undefined) {
    return response.detectedLanguage;
  }

  throw new Error('Failed to detect language');
}

export async function translate(
  text: string,
  sourceLanguage: string,
  targetLanguage: string,
): Promise<string> {
  const request: TranslationRequest = {
    type: 'TRANSLATE',
    text,
    sourceLanguage,
    targetLanguage,
  };

  const response = await sendRequest<TranslationResponse>(request);

  if (response?.result) {
    return response.result;
  }

  throw new Error('Translation failed');
}
