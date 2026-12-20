import type { StreamInfo } from '../types';

/**
 * チャンネルごとの累積視聴秒数を保持するマップ
 * キー: user_login (小文字)
 * 値: 累積視聴秒数
 */
export const watchTimeMap: Record<string, number> = Object.create(null);

/**
 * 外部から watchTimeMap の状態を置換する（テストやリセット用）
 * オブジェクト参照を維持しながら内容を更新する
 */
export function setWatchTimeMap(map: Record<string, number>): void {
  for (const key of Object.keys(watchTimeMap)) {
    delete watchTimeMap[key];
  }
  for (const [key, value] of Object.entries(map)) {
    watchTimeMap[key] = value;
  }
}

/**
 * 現在の watchTimeMap オブジェクトを取得する
 */
export function getWatchTimeMap(): Record<string, number> {
  return watchTimeMap;
}

/**
 * 取得した配信中ストリーマー一覧に現在の累積視聴時間を付与し、
 * 配信終了した（一覧にない）チャンネルの視聴時間をマップから削除・クリーンアップする
 */
export function attachWatchTimeAndCleanup(fetched: StreamInfo[]): StreamInfo[] {
  const currentLiveLogins = new Set<string>();
  for (const s of fetched) {
    currentLiveLogins.add(s.user_login.toLowerCase());
  }

  // 配信終了したチャンネルの視聴時間をクリア（0秒にリセット、配列アロケーションを回避）
  for (const key in watchTimeMap) {
    if (Object.prototype.hasOwnProperty.call(watchTimeMap, key) && !currentLiveLogins.has(key)) {
      delete watchTimeMap[key];
    }
  }

  return fetched.map((s) => ({
    ...s,
    watch_time_seconds: watchTimeMap[s.user_login.toLowerCase()] || 0,
  }));
}

/**
 * 指定したチャンネルの視聴時間を 1 秒加算し、加算後の視聴秒数を返す
 */
export function incrementWatchTime(login: string): number {
  if (!login || !login.trim()) return 0;
  const key = login.trim().toLowerCase();
  watchTimeMap[key] = (watchTimeMap[key] || 0) + 1;
  return watchTimeMap[key];
}

/**
 * 指定したチャンネルの視聴時間記録を削除する
 */
export function removeWatchTime(login: string): void {
  if (!login || !login.trim()) return;
  delete watchTimeMap[login.trim().toLowerCase()];
}
