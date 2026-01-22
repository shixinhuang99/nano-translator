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

type RequestMessage = TranslationRequest | DetectLanguageRequest | LogRequest;

function handleLog(request: LogRequest) {
  const logFn = console[request.level];
  if (request.message.length) {
    logFn(...request.message);
  }
}

chrome.runtime.onMessage.addListener(
  (
    request: RequestMessage,
    _sender: any,
    sendResponse: (response: any) => void,
  ) => {
    if (request.type === 'LOG') {
      handleLog(request as LogRequest);
      return;
    }

    if (request.type === 'TRANSLATE') {
      console.log('Translate request received', {
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
      });
      handleTranslate(
        request.text,
        request.sourceLanguage,
        request.targetLanguage,
      )
        .then((result) => {
          console.log('Translation succeeded');
          sendResponse({ result });
        })
        .catch((error) => {
          console.error('Translation failed:', error);
          sendResponse({ error });
        });
      return true;
    }

    if (request.type === 'DETECT_LANGUAGE') {
      console.log('Language detection request received');
      handleDetectLanguage(request.text)
        .then((result) => {
          console.log('Language detection succeeded', {
            language: result.language,
            confidence: result.confidence,
          });
          sendResponse({
            detectedLanguage: result.language,
            confidence: result.confidence,
          });
        })
        .catch((error) => {
          console.error('Language detection failed:', error);
          sendResponse({ error });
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
  console.log('Checking translation availability', {
    sourceLanguage,
    targetLanguage,
  });

  const availability = await Translator.availability({
    sourceLanguage,
    targetLanguage,
  });

  console.log('Availability check result', { availability });

  if (availability === 'unavailable') {
    throw new Error(
      `Translation not available for ${sourceLanguage} to ${targetLanguage}`,
    );
  }

  console.log('Creating translator instance');

  const translator = await Translator.create({
    sourceLanguage,
    targetLanguage,
  });

  try {
    console.log('Checking translation quota');
    const totalInputQuota = translator.inputQuota;
    const inputUsage = await translator.measureInputUsage(text);

    console.log('Quota check result', { totalInputQuota, inputUsage });

    if (inputUsage > totalInputQuota) {
      throw new Error('Insufficient quota to translate');
    }

    console.log('Executing translation');
    const result = await translator.translate(text);
    console.log('Translation execution completed');
    return result;
  } finally {
    console.log('Destroying translator instance');
    translator.destroy();
  }
}

async function handleDetectLanguage(
  text: string,
): Promise<{ language: string; confidence: number }> {
  console.log('Creating language detector instance');

  const expectedInputLanguages = [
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
  ];

  const detector = await LanguageDetector.create({
    expectedInputLanguages,
  });

  try {
    console.log('Executing language detection');
    const results = await detector.detect(text);
    console.log('Language detection execution completed');

    if (results && results.length > 0) {
      const topResult = results[0];
      const detectedLanguage = topResult.detectedLanguage || 'und';
      const confidence = topResult.confidence ?? 0;

      if (confidence < 0.6) {
        console.log('Confidence too low', { detectedLanguage, confidence });
        return {
          language: 'und',
          confidence,
        };
      }

      if (!expectedInputLanguages.includes(detectedLanguage)) {
        console.log('Detected language not in expected languages', {
          detectedLanguage,
        });
        return {
          language: 'und',
          confidence,
        };
      }

      return {
        language: detectedLanguage,
        confidence,
      };
    }
    throw new Error('Unable to detect language');
  } finally {
    console.log('Destroying detector instance');
    detector.destroy();
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed');
});
