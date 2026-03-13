import dayjs from "dayjs";
import { getCodeChallenge } from "../utils/functions";

const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const redirectUri = 'https://192.168.10.136:5173/';

export const getUserAuthorization = async () => {
  const scope = 'user-read-private user-read-email user-library-read user-read-recently-played streaming user-read-currently-playing user-read-playback-state user-modify-playback-state';
  const authUrl = new URL("https://accounts.spotify.com/authorize")

  const code_challenge = await getCodeChallenge();

  const params =  {
    response_type: 'code',
    client_id: clientId,
    scope,
    code_challenge_method: 'S256',
    code_challenge: code_challenge,
    redirect_uri: redirectUri,
  }

  authUrl.search = new URLSearchParams(params).toString();
  window.location.href = authUrl.toString();
}

export const getToken = async (code: string) => {
  const token = localStorage.getItem('access_token');

  if (token) {
    const expiration = localStorage.getItem('expires_at');
    if (dayjs().isBefore(dayjs(expiration))) {
      return;
    }
    else {
      getRefreshToken();
    }
  }

  const codeVerifier = localStorage.getItem('code_verifier');

  if (!codeVerifier) {
    throw new Error('Code verifier not found');
  }

  const url = "https://accounts.spotify.com/api/token";
  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    }),
  }

  const body = await fetch(url, payload);
  const response = await body.json();

  localStorage.setItem('access_token', response.access_token);
  localStorage.setItem('refresh_token', response.refresh_token);
  localStorage.setItem('expires_at', dayjs().add(response.expires_in, 'second').toISOString());
}

const getRefreshToken = async () => {
  // refresh token that has been previously stored
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    throw new Error('Refresh token not found');
  }
  const url = "https://accounts.spotify.com/api/token";

  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId
    }),
  }
  const body = await fetch(url, payload);
  const response = await body.json();

  localStorage.setItem('access_token', response.access_token);
  if (response.refresh_token) {
    localStorage.setItem('refresh_token', response.refresh_token);
    localStorage.setItem('expires_at', dayjs().add(response.expires_in, 'second').toISOString());
  }
}

export const request = async (url: string) => {
  let token
  token = localStorage.getItem('access_token');
  if (!token) throw new Error('Access token not found');
  const expiration = localStorage.getItem('expires_at');
  if (!dayjs().isBefore(dayjs(expiration))) {
    await getRefreshToken();
    token = localStorage.getItem('access_token');
  }
  const base_url = "https://api.spotify.com/v1/"
  const payload = {
    method: "GET", headers: { Authorization: `Bearer ${token}` }
  }
  const response = await fetch(base_url + url, payload);
  return response.json();
}