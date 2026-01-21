export type MessageType =
  | 'TEXT_SELECTED'
  | 'GET_SELECTED_TEXT'
  | 'TRANSLATE_TEXT'
  | 'DETECT_LANGUAGE';

export interface TextSelectedMessage {
  type: 'TEXT_SELECTED';
  text: string;
}

export interface GetSelectedTextMessage {
  type: 'GET_SELECTED_TEXT';
}

export interface TranslateTextMessage {
  type: 'TRANSLATE_TEXT';
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface DetectLanguageMessage {
  type: 'DETECT_LANGUAGE';
  text: string;
}

export type ChromeMessage =
  | TextSelectedMessage
  | GetSelectedTextMessage
  | TranslateTextMessage
  | DetectLanguageMessage;
