import { ArrowRightLeftIcon, CopyIcon } from 'lucide-react';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { logger } from './shared';

const LANGUAGES = [
  { code: 'en', name: '英语(English)' },
  { code: 'zh', name: '中文(Chinese)' },
  { code: 'ja', name: '日语(日本語)' },
  { code: 'ko', name: '韩语(한국어)' },
  { code: 'es', name: '西班牙语(Español)' },
  { code: 'fr', name: '法语(Français)' },
  { code: 'de', name: '德语(Deutsch)' },
  { code: 'it', name: '意大利语(Italiano)' },
  { code: 'pt', name: '葡萄牙语(Português)' },
  { code: 'ru', name: '俄语(Русский)' },
];

function PopupApp() {
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('zh');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    logger.log('Language changed', { sourceLanguage, targetLanguage });
  }, [sourceLanguage, targetLanguage]);

  const swapLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      setError('Please enter text to translate');
      return;
    }

    logger.log('Translate button clicked', {
      sourceLanguage,
      targetLanguage,
    });
    setIsLoading(true);
    setError('');
    setTranslatedText('');

    try {
      await new Promise<void>((resolve) => {
        chrome.runtime.sendMessage(
          {
            type: 'DETECT_LANGUAGE',
            text: sourceText,
          },
          (detectResponse: any) => {
            if (detectResponse?.error) {
              logger.error('Language detection failed', {
                error: detectResponse.error,
              });
              setError(detectResponse.error);
              setIsLoading(false);
              resolve();
              return;
            }

            const detectedLanguage = detectResponse?.detectedLanguage;

            if (!detectedLanguage || detectedLanguage === 'und') {
              logger.error('Unable to detect language');
              setError('Unable to detect language. Please check your input.');
              setIsLoading(false);
              resolve();
              return;
            }

            logger.log('Language detected', { detectedLanguage });
            setSourceLanguage(detectedLanguage);

            chrome.runtime.sendMessage(
              {
                type: 'TRANSLATE',
                text: sourceText,
                sourceLanguage: detectedLanguage,
                targetLanguage,
              },
              (translateResponse: any) => {
                if (translateResponse?.error) {
                  logger.error('Translation failed', {
                    error: translateResponse.error,
                  });
                  setError(translateResponse.error);
                } else if (translateResponse?.result) {
                  logger.log('Translation succeeded');
                  setTranslatedText(translateResponse.result);
                }
                setIsLoading(false);
                resolve();
              },
            );
          },
        );
      });
    } catch (error) {
      logger.error('Translation error', { error: String(error) });
      setError('Translation failed');
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (translatedText) {
      navigator.clipboard.writeText(translatedText);
      logger.log('Translation result copied');
    }
  };

  return (
    <div className="w-96 bg-white">
      <div className="p-4 space-y-4">
        <h1 className="text-xl font-bold text-gray-900">Nano Translator</h1>

        <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
          <select
            value={sourceLanguage}
            onChange={(e) => setSourceLanguage(e.target.value)}
            className="flex-1 bg-transparent text-sm font-medium outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={swapLanguages}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
            title="Swap languages"
          >
            <ArrowRightLeftIcon size={18} />
          </button>

          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="flex-1 bg-transparent text-sm font-medium outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Enter text to translate..."
          className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          type="button"
          onClick={handleTranslate}
          disabled={isLoading || !sourceText.trim()}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-medium py-2 rounded-lg transition-colors"
        >
          {isLoading ? 'Translating...' : 'Translate'}
        </button>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {translatedText && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-600">Translation</p>
              <button
                type="button"
                onClick={handleCopy}
                className="p-1 hover:bg-blue-100 rounded transition-colors"
                title="Copy translation"
              >
                <CopyIcon size={16} className="text-gray-600" />
              </button>
            </div>
            <p className="text-gray-900 text-sm leading-relaxed">
              {translatedText}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function main() {
  const root = document.getElementById('root');

  if (!root) {
    throw new Error('no root element');
  }

  createRoot(root).render(
    <StrictMode>
      <PopupApp />
    </StrictMode>,
  );
}

main();
