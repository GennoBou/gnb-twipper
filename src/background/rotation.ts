import type { AppSettings, StreamInfo } from '../types';

/**
 * Helper to get active rotation target streamers for UI display (filtering out user exclusions)
 */
export function getRotationTargetStreamers(
  liveStreamers: StreamInfo[],
  settings: AppSettings,
  cachedExcludedLogins?: Set<string>
): StreamInfo[] {
  if (cachedExcludedLogins) {
    if (cachedExcludedLogins.size === 0) return liveStreamers;
    return liveStreamers.filter((streamer) => !cachedExcludedLogins.has(streamer.user_login.toLowerCase()));
  }
  if (!settings.excludedChannels || settings.excludedChannels.length === 0) {
    return liveStreamers;
  }
  const excludedLogins = new Set<string>();
  for (const item of settings.excludedChannels) {
    if (item.enabled) {
      excludedLogins.add(item.user_login.toLowerCase());
    }
  }
  return liveStreamers.filter(
    (streamer) => !excludedLogins.has(streamer.user_login.toLowerCase())
  );
}

/**
 * オート巡回の候補配信者リストを取得する
 */
export function getAutoRotationCandidates(
  liveStreamers: StreamInfo[],
  settings: AppSettings,
  cachedExcludedLogins?: Set<string>,
  lockedSubOnlyLogins?: ReadonlySet<string>
): StreamInfo[] {
  const targets = getRotationTargetStreamers(liveStreamers, settings, cachedExcludedLogins);
  if (!settings.skipSubOnlyStreams) {
    return targets;
  }
  if (!settings.allowSubOnlyFreePreview) {
    return targets.filter((streamer) => !streamer.is_sub_only);
  }
  if (lockedSubOnlyLogins && lockedSubOnlyLogins.size > 0) {
    return targets.filter((streamer) => !lockedSubOnlyLogins.has(streamer.user_login.toLowerCase()));
  }
  return targets;
}
