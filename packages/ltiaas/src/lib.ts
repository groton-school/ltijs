import { DatabaseManager, IdToken } from 'ltijs';

export function buildRedirectUrl(
  redirectUrl: string,
  paramName: string,
  nonce: string
) {
  return `${redirectUrl}?${paramName}=${encodeURIComponent(nonce)}`;
}

export function getNonce(paramName: string, req: Request) {
  const token = new URL(req.url).searchParams.get(paramName);
  if (token) {
    return token;
  }
  throw new Error(`Missing ${paramName} query parameter`);
}
