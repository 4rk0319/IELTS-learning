export type ApiCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; isStaticHost: boolean; error: string };

const STATIC_HOST_FALLBACK_MESSAGE =
  'この静的公開環境（GitHub Pages 等）ではバックエンドAIサーバーが動作していないため、サーバーAI実行は利用できません。上部の「コピー」「ChatGPTへ自動入力 / コピーしてChatGPTへ」「Claudeへ自動入力 / コピーしてClaudeへ」や、サンプル問題・ブラウザ音声再生をご活用ください。';

export async function parseApiResponse<T>(res: Response, fallbackError: string): Promise<ApiCallResult<T>> {
  const contentType = res.headers.get('content-type') || '';
  const rawText = await res.text();

  if (!contentType.includes('application/json')) {
    if (res.status === 404 || res.status === 405 || rawText.trimStart().startsWith('<')) {
      return {
        ok: false,
        isStaticHost: true,
        error: STATIC_HOST_FALLBACK_MESSAGE,
      };
    }
    return {
      ok: false,
      isStaticHost: false,
      error: fallbackError,
    };
  }

  try {
    const parsed = JSON.parse(rawText) as T & { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        isStaticHost: false,
        error: parsed.error || fallbackError,
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      isStaticHost: false,
      error: fallbackError,
    };
  }
}

export async function postJsonApi<T>(
  url: string,
  body: unknown,
  fallbackError = 'サーバーとの通信に失敗しました。'
): Promise<ApiCallResult<T>> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return await parseApiResponse<T>(res, fallbackError);
  } catch {
    return {
      ok: false,
      isStaticHost: false,
      error: fallbackError,
    };
  }
}
