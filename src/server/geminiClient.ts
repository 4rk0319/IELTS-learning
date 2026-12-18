import { GoogleGenAI } from '@google/genai';

function createClient(apiVersion?: 'v1beta') {
  const options: {
    apiKey: string | undefined;
    apiVersion?: 'v1beta';
    httpOptions: { headers: Record<string, string> };
  } = {
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  };
  if (apiVersion) {
    options.apiVersion = apiVersion;
  }
  return new GoogleGenAI(options);
}

export const ai = createClient();
export const audioAi = createClient('v1beta');

export function extractGeminiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; statusCode?: number; message?: string };
  const rawMessage = anyErr?.message || 'Gemini APIとの通信中にエラーが発生しました。';
  const status = anyErr?.status || anyErr?.statusCode || 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message:
        'GEMINI_API_KEY が設定されていません。Settings > Secrets パネルで API キーを設定するか、生成されたプロンプトをコピーして外部AIでご活用ください。',
    };
  }
  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'APIキーが無効または権限がありません。Settings > Secrets パネルで設定をご確認ください。',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'リクエスト上限（Quota）に達しました。少し待ってから再試行してください。',
    };
  }
  return { status: typeof status === 'number' && status >= 400 ? status : 500, message: rawMessage };
}
