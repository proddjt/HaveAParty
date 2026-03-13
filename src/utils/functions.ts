export const safe = (prom: Promise<object>) => prom.then((res) => [null, res]).catch((err) => [err]);

const generateRandomString = (length: number) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], "");
}

const sha256 = async (plain: string) => {
  const encoder = new TextEncoder()
  const data = encoder.encode(plain)
  return window.crypto.subtle.digest('SHA-256', data)
}

const base64encode = (input: ArrayBuffer) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export const getCodeChallenge = async () => {
  const codeVerifier = generateRandomString(64)
  console.log(codeVerifier);
  window.localStorage.setItem('code_verifier', codeVerifier);
  
  const digest = await sha256(codeVerifier)
  return base64encode(digest)
}