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

const logger = {
  log: (...message: any[]) => sendLog('log', message),
  warn: (...message: any[]) => sendLog('warn', message),
  error: (...message: any[]) => sendLog('error', message),
};

async function detectLanguage(text: string): Promise<string> {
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

async function translate(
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

interface SelectedTextInfo {
  text: string;
  x: number;
  y: number;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: '英语',
  zh: '中文',
  ja: '日语',
  ko: '韩语',
  es: '西班牙语',
  fr: '法语',
  de: '德语',
  it: '意大利语',
  pt: '葡萄牙语',
  ru: '俄语',
  ar: '阿拉伯语',
};

const MAX_PANEL_HEIGHT = 600;

let selectedTextInfo: SelectedTextInfo | null = null;
let floatingIconElement: HTMLElement | null = null;
let translationPanel: HTMLElement | null = null;
let skipNextMouseup = false;

logger.log('Content script loading');

document.addEventListener('mouseup', () => {
  if (skipNextMouseup) {
    skipNextMouseup = false;
    return;
  }

  const selection = window.getSelection();
  const selectedText = selection?.toString().trim();

  if (selectedText && selectedText.length > 0) {
    logger.log('Text selected', { length: selectedText.length });
    const range = selection?.getRangeAt(0);
    if (range) {
      const rects = range.getClientRects();
      if (rects.length > 0) {
        const lastRect = rects[rects.length - 1];
        selectedTextInfo = {
          text: selectedText,
          x: lastRect.right,
          y: lastRect.bottom,
        };
      } else {
        const rect = range.getBoundingClientRect();
        selectedTextInfo = {
          text: selectedText,
          x: rect.right,
          y: rect.bottom,
        };
      }

      showTranslationIcon();
    }
  } else {
    hideTranslationIcon();
    selectedTextInfo = null;
  }
});

document.addEventListener('mousedown', (e) => {
  const isClickingIcon =
    floatingIconElement &&
    (e.target === floatingIconElement ||
      floatingIconElement.contains(e.target as Node));
  const isClickingPanel =
    translationPanel &&
    (e.target === translationPanel ||
      translationPanel.contains(e.target as Node));

  if (isClickingIcon || isClickingPanel) {
    return;
  }

  window.getSelection()?.removeAllRanges();
  hideTranslationIcon();
  hideTranslationPanel();
  selectedTextInfo = null;
});

function showTranslationIcon() {
  if (!selectedTextInfo) return;

  if (floatingIconElement) {
    floatingIconElement.remove();
  }

  logger.log('Creating translation icon', {
    x: selectedTextInfo.x,
    y: selectedTextInfo.y,
  });

  const icon = document.createElement('div');
  icon.id = 'nano-translator-icon';
  icon.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>';

  icon.style.cssText = `
    position: fixed;
    left: ${selectedTextInfo.x + 5}px;
    top: ${selectedTextInfo.y}px;
    width: 32px;
    height: 32px;
    background: #0f89e6;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2147483647;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.2s ease;
    padding: 0;
    flex-shrink: 0;
  `;

  icon.addEventListener('mouseenter', () => {
    icon.style.backgroundColor = '#0a73c7';
    icon.style.boxShadow = '0 4px 16px rgba(15, 137, 230, 0.25)';
  });

  icon.addEventListener('mouseleave', () => {
    icon.style.backgroundColor = '#0f89e6';
    icon.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
  });

  icon.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    skipNextMouseup = true;
    hideTranslationIcon();
    showTranslationPanel();
  });

  icon.style.pointerEvents = 'auto';

  document.body.appendChild(icon);
  floatingIconElement = icon;
  logger.log('Translation icon created');
}

function hideTranslationIcon() {
  if (floatingIconElement) {
    logger.log('Removing translation icon');
    floatingIconElement.remove();
    floatingIconElement = null;
  }
}

function hideTranslationPanel() {
  if (translationPanel) {
    logger.log('Removing translation panel');
    translationPanel.remove();
    translationPanel = null;
  }
}

function showTranslationPanel() {
  logger.log('showTranslationPanel called');

  if (!selectedTextInfo) {
    logger.warn('No selected text, cannot open panel');
    return;
  }

  logger.log('Opening translation panel');

  hideTranslationPanel();

  translationPanel = document.createElement('div');
  translationPanel.id = 'nano-translator-panel';

  translationPanel.style.cssText = `
    position: fixed;
    left: ${Math.max(10, selectedTextInfo.x - 180)}px;
    top: ${selectedTextInfo.y}px;
    width: 360px;
    max-height: ${MAX_PANEL_HEIGHT}px;
    overflow-y: auto;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    z-index: 2147483646;
    padding: 16px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const languageInfo = document.createElement('div');
  languageInfo.style.cssText = `
    font-size: 12px;
    color: #6b7280;
    margin-bottom: 12px;
    font-weight: 500;
  `;
  languageInfo.textContent = 'Detecting language...';

  const sourceTextDiv = document.createElement('div');
  sourceTextDiv.style.cssText = `
    background: #f3f4f6;
    padding: 10px;
    border-radius: 4px;
    max-height: 80px;
    overflow-y: auto;
    word-break: break-word;
    font-size: 14px;
    color: #374151;
    margin-bottom: 12px;
  `;
  sourceTextDiv.textContent = selectedTextInfo.text;

  const translatedTextDiv = document.createElement('div');
  translatedTextDiv.style.cssText = `
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    padding: 10px;
    border-radius: 4px;
    min-height: 40px;
    word-break: break-word;
    font-size: 14px;
    color: #374151;
  `;
  translatedTextDiv.textContent = 'Translating...';

  translationPanel.appendChild(languageInfo);
  translationPanel.appendChild(sourceTextDiv);
  translationPanel.appendChild(translatedTextDiv);

  document.body.appendChild(translationPanel);

  adjustPanelPosition(MAX_PANEL_HEIGHT);

  performTranslation(selectedTextInfo.text, languageInfo, translatedTextDiv);

  logger.log('Translation panel opened');
}

function adjustPanelPosition(maxHeight: number) {
  if (!translationPanel) return;

  const viewportHeight = window.innerHeight;
  const BOTTOM_MARGIN = 10;

  if (viewportHeight < maxHeight - BOTTOM_MARGIN) {
    logger.log('Viewport height too small, skipping position adjustment');
    return;
  }

  const rect = translationPanel.getBoundingClientRect();
  const panelHeight = rect.height;
  const panelBottom = rect.bottom;

  if (panelBottom > viewportHeight) {
    const newTop = Math.max(0, viewportHeight - panelHeight - BOTTOM_MARGIN);
    translationPanel.style.top = `${newTop}px`;
    logger.log('Adjusted panel position', { newTop, panelHeight });
  }
}

async function performTranslation(
  text: string,
  languageInfo: HTMLElement,
  resultDiv: HTMLElement,
) {
  try {
    const sourceLanguage = await detectLanguage(text);

    if (sourceLanguage === 'und') {
      resultDiv.textContent = 'Unable to detect language';
      resultDiv.style.background = '#fee2e2';
      resultDiv.style.color = '#dc2626';
      resultDiv.style.borderColor = '#fecaca';
      languageInfo.textContent = '';
      return;
    }

    if (sourceLanguage === 'zh') {
      resultDiv.textContent = 'Source and target languages cannot be the same';
      resultDiv.style.background = '#fee2e2';
      resultDiv.style.color = '#dc2626';
      resultDiv.style.borderColor = '#fecaca';
      languageInfo.textContent = '';
      return;
    }

    const sourceName = LANGUAGE_NAMES[sourceLanguage] || sourceLanguage;
    languageInfo.textContent = sourceName;

    const result = await translate(text, sourceLanguage, 'zh');

    resultDiv.textContent = result;
    resultDiv.style.background = '#eff6ff';
    resultDiv.style.color = '#374151';
    resultDiv.style.borderColor = '#bfdbfe';

    adjustPanelPosition(MAX_PANEL_HEIGHT);
  } catch (error) {
    logger.error('Translation error', { error });
    resultDiv.textContent = `Error: ${error}`;
    resultDiv.style.background = '#fee2e2';
    resultDiv.style.color = '#dc2626';
    resultDiv.style.borderColor = '#fecaca';

    adjustPanelPosition(MAX_PANEL_HEIGHT);
  }
}

logger.log('Content script loaded');
