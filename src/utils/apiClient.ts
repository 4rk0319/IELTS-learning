export type ApiCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; isStaticHost: boolean; error: string };

const STATIC_HOST_FALLBACK_MESSAGE =
  'この静的公開環境（GitHub Pages 等）にはAI実行用バックエンドが接続されていません。上部の「コピー」「ChatGPTへ自動入力 / コピーしてChatGPTへ」「Claudeへ自動入力 / コピーしてClaudeへ」をご利用いただくか、バックエンドサーバーのURLを VITE_API_BASE_URL に設定してください。';

export function resolveApiUrl(path: string, configuredBaseUrl?: string): string {
  const envBase =
    configuredBaseUrl !== undefined
      ? configuredBaseUrl
      : (typeof import.meta !== 'undefined' &&
          (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL) ||
        '';
  const normalizedBase = envBase.trim().replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return normalizedBase ? `${normalizedBase}${normalizedPath}` : normalizedPath;
}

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

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(resolveApiUrl('/api/health'), { method: 'GET' });
    const parsed = await parseApiResponse<{ ok?: boolean }>(res, '');
    return parsed.ok && parsed.data.ok === true;
  } catch {
    return false;
  }
}

export async function postJsonApi<T>(
  url: string,
  body: unknown,
  fallbackError = 'サーバーとの通信に失敗しました。'
): Promise<ApiCallResult<T>> {
  try {
    const res = await fetch(resolveApiUrl(url), {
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
