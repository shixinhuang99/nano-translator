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

type RequestMessage = TranslationRequest | DetectLanguageRequest;

chrome.runtime.onMessage.addListener(
  (
    request: RequestMessage,
    _sender: any,
    sendResponse: (response: any) => void,
  ) => {
    if (request.type === 'TRANSLATE') {
      console.log('[ServiceWorker] Received TRANSLATE request:', {
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
      });

      handleTranslate(
        request.text,
        request.sourceLanguage,
        request.targetLanguage,
      )
        .then((result) => {
          console.log('[ServiceWorker] Translation succeeded');
          sendResponse({ result });
        })
        .catch((error) => {
          console.error('[ServiceWorker] Translation failed:', error.message);
          sendResponse({ error: error.message });
        });
      return true;
    }

    if (request.type === 'DETECT_LANGUAGE') {
      console.log('[ServiceWorker] Received DETECT_LANGUAGE request');

      handleDetectLanguage(request.text)
        .then((result) => {
          console.log('[ServiceWorker] Language detection succeeded:', {
            language: result.language,
            confidence: result.confidence.toFixed(2),
          });
          sendResponse({
            detectedLanguage: result.language,
            confidence: result.confidence,
          });
        })
        .catch((error) => {
          console.error(
            '[ServiceWorker] Language detection failed:',
            error.message,
          );
          sendResponse({ error: error.message });
        });
      return true;
    }
  },
);

async function handleTranslate(
  text: string,
  sourceLanguage: string,
  targetLanguage: string,
): Promise<string> {
  console.log('[ServiceWorker] Checking translation availability:', {
    sourceLanguage,
    targetLanguage,
  });

  const availability = await Translator.availability({
    sourceLanguage,
    targetLanguage,
  });

  console.log('[ServiceWorker] Availability check result:', availability);

  if (availability === 'unavailable') {
    throw new Error(
      `Translation not available for ${sourceLanguage} to ${targetLanguage}`,
    );
  }

  console.log('[ServiceWorker] Creating translator instance');

  const translator = await Translator.create({
    sourceLanguage,
    targetLanguage,
  });

  try {
    console.log('[ServiceWorker] Executing translation');
    const result = await translator.translate(text);
    console.log('[ServiceWorker] Translation execution completed');
    return result;
  } finally {
    console.log('[ServiceWorker] Destroying translator instance');
    translator.destroy();
  }
}

async function handleDetectLanguage(
  text: string,
): Promise<{ language: string; confidence: number }> {
  console.log('[ServiceWorker] Creating language detector instance');

  const detector = await LanguageDetector.create({
    expectedInputLanguages: [
      'en',
      'zh',
      'ja',
      'ko',
      'es',
      'fr',
      'de',
      'ru',
      'pt',
      'ar',
    ],
  });

  try {
    console.log('[ServiceWorker] Executing language detection');
    const results = await detector.detect(text);
    console.log('[ServiceWorker] Language detection execution completed');

    if (results && results.length > 0) {
      const topResult = results[0];
      return {
        language: topResult.detectedLanguage || 'und',
        confidence: topResult.confidence ?? 0,
      };
    }
    throw new Error('Unable to detect language');
  } finally {
    console.log('[ServiceWorker] Destroying detector instance');
    detector.destroy();
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('[ServiceWorker] Extension installed');
});
