/**
 * Twitch 認証トークンおよびデバイス ID (Cookie) 取得モジュール
 */

/**
 * ドメイン文字列が正規の twitch.tv ドメイン（またはサブドメイン）か判定する
 */
function isTwitchCookieDomain(domain?: string): boolean {
  if (!domain) return false;
  const lower = domain.toLowerCase();
  return lower === 'twitch.tv' || lower.endsWith('.twitch.tv');
}

/**
 * cookies.getAll の結果から正規 twitch.tv ドメインかつセキュアな Cookie を選択する
 * secure === false の平文 Cookie は除外し、secure === true を最優先で採用する
 */
function findValidTwitchCookie(
  cookies?: chrome.cookies.Cookie[] | null
): chrome.cookies.Cookie | undefined {
  if (!cookies || cookies.length === 0) return undefined;
  const candidates = cookies.filter(
    (c) => isTwitchCookieDomain(c.domain) && Boolean(c.value) && c.secure !== false
  );
  if (candidates.length === 0) return undefined;
  return candidates.find((c) => c.secure === true) || candidates[0];
}

/**
 * Twitch の auth-token Cookie を取得する
 * 1. www.twitch.tv の Cookie
 * 2. gql.twitch.tv の Cookie
 * 3. ドメイン名が twitch.tv に一致するセキュアな Cookie (getAll)
 * の優先順位でフォールバック探索を行う
 */
export async function getTwitchAuthToken(): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.cookies) {
      resolve(null);
      return;
    }

    chrome.cookies.get({ url: 'https://www.twitch.tv', name: 'auth-token' }, (cookie) => {
      if (cookie && cookie.value) {
        console.log('[gnb-twipper] Auth-token found via www.twitch.tv URL');
        resolve(cookie.value);
        return;
      }
      chrome.cookies.get({ url: 'https://gql.twitch.tv', name: 'auth-token' }, (cookie2) => {
        if (cookie2 && cookie2.value) {
          console.log('[gnb-twipper] Auth-token found via gql.twitch.tv URL');
          resolve(cookie2.value);
          return;
        }
        chrome.cookies.getAll({ name: 'auth-token' }, (cookies) => {
          const match = findValidTwitchCookie(cookies);
          if (match && match.value) {
            console.log('[gnb-twipper] Auth-token found via cookies.getAll search for twitch.tv');
            resolve(match.value);
          } else {
            console.warn('[gnb-twipper] Auth-token cookie NOT found');
            resolve(null);
          }
        });
      });
    });
  });
}

/**
 * Twitch のデバイス ID (unique_id Cookie) を取得する
 */
export async function getTwitchDeviceId(): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.cookies) {
      resolve(null);
      return;
    }

    chrome.cookies.get({ url: 'https://www.twitch.tv', name: 'unique_id' }, (cookie) => {
      if (cookie && cookie.value) {
        resolve(cookie.value);
      } else {
        chrome.cookies.getAll({ name: 'unique_id' }, (cookies) => {
          const match = findValidTwitchCookie(cookies);
          resolve(match ? match.value : null);
        });
      }
    });
  });
}
