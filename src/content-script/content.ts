interface SelectedTextInfo {
  text: string;
  x: number;
  y: number;
}

let selectedTextInfo: SelectedTextInfo | null = null;
let floatingIconElement: HTMLElement | null = null;

document.addEventListener('mouseup', () => {
  const selection = window.getSelection();
  const selectedText = selection?.toString().trim();

  if (selectedText && selectedText.length > 0) {
    const range = selection?.getRangeAt(0);
    if (range) {
      const rect = range.getBoundingClientRect();
      selectedTextInfo = {
        text: selectedText,
        x: rect.right + window.scrollX,
        y: rect.top + window.scrollY,
      };

      console.log('[Content] Text selected, showing translation icon');
      showTranslationIcon();
    }
  } else {
    hideTranslationIcon();
    selectedTextInfo = null;
  }
});

document.addEventListener('mousedown', () => {
  hideTranslationIcon();
  selectedTextInfo = null;
});

function showTranslationIcon() {
  if (!selectedTextInfo) return;

  console.log('[Content] Creating translation icon');

  if (floatingIconElement) {
    floatingIconElement.remove();
  }

  const icon = document.createElement('div');
  icon.id = 'nano-translator-icon';
  icon.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-2-5h4M10 9h4"></path></svg>';

  icon.style.cssText = `
    position: fixed;
    left: ${selectedTextInfo.x + 5}px;
    top: ${selectedTextInfo.y - 30}px;
    width: 28px;
    height: 28px;
    background: #1f2937;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    z-index: 2147483647;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    transition: background-color 0.2s;
    padding: 0;
  `;

  icon.addEventListener('mouseenter', () => {
    icon.style.backgroundColor = '#111827';
  });

  icon.addEventListener('mouseleave', () => {
    icon.style.backgroundColor = '#1f2937';
  });

  icon.addEventListener('click', (e) => {
    e.stopPropagation();
    console.log('[Content] Translation icon clicked');
    showTranslationPopup();
  });

  document.body.appendChild(icon);
  floatingIconElement = icon;
  console.log('[Content] Translation icon displayed');
}

function hideTranslationIcon() {
  if (floatingIconElement) {
    floatingIconElement.remove();
    floatingIconElement = null;
  }
}

function showTranslationPopup() {
  if (!selectedTextInfo) return;

  console.log('[Content] Opening translation popup');

  let popup = document.getElementById('nano-translator-popup') as HTMLElement;

  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'nano-translator-popup';
    document.body.appendChild(popup);
  }

  popup.style.cssText = `
    position: fixed;
    left: ${Math.max(10, selectedTextInfo.x - 180)}px;
    top: ${selectedTextInfo.y + 30}px;
    width: 360px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    z-index: 2147483646;
    padding: 16px;
  `;

  const content = `
    <div style="display: flex; flex-direction: column; gap: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
      <div style="display: flex; gap: 8px;">
        <select id="nano-source-lang" style="flex: 1; padding: 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px; outline: none;">
          <option value="en">English</option>
          <option value="zh">中文</option>
          <option value="ja">日本語</option>
          <option value="ko">한국어</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
          <option value="ru">Русский</option>
          <option value="pt">Português</option>
          <option value="ar">العربية</option>
        </select>
        <button id="nano-swap-lang" style="width: 36px; height: 36px; border: 1px solid #d1d5db; background: white; border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center;">⇄</button>
        <select id="nano-target-lang" style="flex: 1; padding: 8px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px; outline: none;">
          <option value="en">English</option>
          <option value="zh" selected>中文</option>
          <option value="ja">日本語</option>
          <option value="ko">한국어</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
          <option value="ru">Русский</option>
          <option value="pt">Português</option>
          <option value="ar">العربية</option>
        </select>
      </div>
      <div style="background: #f3f4f6; padding: 10px; border-radius: 4px; max-height: 80px; overflow-y: auto; word-break: break-word; font-size: 14px; color: #374151;">
        ${escapeHtml(selectedTextInfo.text)}
      </div>
      <button id="nano-translate-btn" style="width: 100%; padding: 10px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; font-size: 14px;">Translate</button>
      <div id="nano-result-container" style="min-height: 40px; background: #eff6ff; padding: 10px; border-radius: 4px; display: none; word-break: break-word; font-size: 14px; color: #374151;">
      </div>
    </div>
  `;

  popup.innerHTML = content;

  const translateBtn = popup.querySelector(
    '#nano-translate-btn',
  ) as HTMLButtonElement;
  const resultContainer = popup.querySelector(
    '#nano-result-container',
  ) as HTMLElement;
  const sourceLangSelect = popup.querySelector(
    '#nano-source-lang',
  ) as HTMLSelectElement;
  const targetLangSelect = popup.querySelector(
    '#nano-target-lang',
  ) as HTMLSelectElement;
  const swapBtn = popup.querySelector('#nano-swap-lang') as HTMLButtonElement;

  translateBtn.addEventListener('click', () => {
    if (!selectedTextInfo) return;

    console.log('[Content] Translate button clicked:', {
      sourceLanguage: sourceLangSelect.value,
      targetLanguage: targetLangSelect.value,
    });

    translateBtn.disabled = true;
    translateBtn.textContent = 'Translating...';
    resultContainer.style.display = 'none';

    chrome.runtime.sendMessage(
      {
        type: 'TRANSLATE',
        text: selectedTextInfo.text,
        sourceLanguage: sourceLangSelect.value,
        targetLanguage: targetLangSelect.value,
      },
      (response: any) => {
        if (response?.result) {
          console.log('[Content] Translation succeeded');
          resultContainer.textContent = response.result;
          resultContainer.style.display = 'block';
        } else if (response?.error) {
          console.error('[Content] Translation failed:', response.error);
          resultContainer.textContent = `Error: ${response.error}`;
          resultContainer.style.display = 'block';
          resultContainer.style.background = '#fee2e2';
          resultContainer.style.color = '#dc2626';
        } else {
          console.error('[Content] Translation failed: no response');
          resultContainer.textContent = 'Translation failed';
          resultContainer.style.display = 'block';
          resultContainer.style.background = '#fee2e2';
          resultContainer.style.color = '#dc2626';
        }
        translateBtn.disabled = false;
        translateBtn.textContent = 'Translate';
      },
    );
  });

  swapBtn.addEventListener('click', () => {
    const temp = sourceLangSelect.value;
    sourceLangSelect.value = targetLangSelect.value;
    targetLangSelect.value = temp;
    console.log('[Content] Languages swapped');
  });

  document.addEventListener('click', (e) => {
    if (
      popup &&
      !popup.contains(e.target as Node) &&
      e.target !== floatingIconElement
    ) {
      console.log('[Content] Closing popup');
      popup.style.display = 'none';
    }
  });

  console.log('[Content] Translation popup opened');
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

console.log('[Content] Content script loaded');
