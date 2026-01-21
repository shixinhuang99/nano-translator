declare const PKG_NAME: string;
declare const PKG_VERSION: string;

declare namespace chrome {
  namespace runtime {
    function sendMessage(
      message: any,
      callback?: (response: any) => void,
    ): void;
    function sendMessage(
      extensionId: string,
      message: any,
      callback?: (response: any) => void,
    ): void;
    const onMessage: {
      addListener(
        callback: (
          request: any,
          sender: MessageSender,
          sendResponse: (response: any) => void,
        ) => void,
      ): void;
    };
    const onInstalled: {
      addListener(callback: (details: any) => void): void;
    };
    const lastError: { message?: string } | undefined;
  }

  namespace storage {
    namespace local {
      function get(
        keys: string[],
        callback: (items: Record<string, any>) => void,
      ): void;
      function get(
        key: string,
        callback: (items: Record<string, any>) => void,
      ): void;
      function set(items: Record<string, any>, callback?: () => void): void;
    }
  }

  namespace tabs {
    function sendMessage(
      tabId: number,
      message: any,
      callback?: (response: any) => void,
    ): void;
  }

  namespace action {
    const onClicked: {
      addListener(callback: (tab: any) => void): void;
    };
  }

  interface MessageSender {
    tab?: any;
    frameId?: number;
    id?: string;
    url?: string;
    tlsChannelId?: string;
  }
}
