export interface PlayerPreference {
  volume: number;
  muted: boolean;
  lastVolume: number;
}

export const DEFAULT_PLAYER_PREFERENCE: PlayerPreference = {
  volume: 1,
  muted: false,
  lastVolume: 1,
};

const STORAGE_PREFIX = "say-video-streamer:player-preference";

function clampVolume(value: unknown) {
  const numericValue = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(numericValue)) {
    return 1;
  }

  return Math.min(1, Math.max(0, numericValue));
}

function resolveStorageKey(userId?: string | null) {
  return `${STORAGE_PREFIX}:${userId && userId.trim() ? userId.trim() : "guest"}`;
}

export function normalizePlayerPreference(
  preference?: Partial<PlayerPreference> | null
): PlayerPreference {
  const volume = clampVolume(preference?.volume);
  const lastVolume = clampVolume(preference?.lastVolume ?? (volume || 1));
  const muted = preference?.muted ?? volume === 0;

  return {
    volume,
    muted,
    lastVolume: lastVolume > 0 ? lastVolume : 1,
  };
}

export function getAppliedPlayerVolume(preference: PlayerPreference) {
  if (!preference.muted) {
    return preference.volume;
  }

  return preference.volume > 0 ? preference.volume : preference.lastVolume;
}

export function loadPlayerPreference(
  userId?: string | null
): PlayerPreference {
  if (typeof window === "undefined") {
    return DEFAULT_PLAYER_PREFERENCE;
  }

  try {
    const raw = window.localStorage.getItem(resolveStorageKey(userId));

    if (!raw) {
      return DEFAULT_PLAYER_PREFERENCE;
    }

    return normalizePlayerPreference(JSON.parse(raw) as Partial<PlayerPreference>);
  } catch {
    return DEFAULT_PLAYER_PREFERENCE;
  }
}

export function savePlayerPreference(
  userId: string | null | undefined,
  preference: PlayerPreference
) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      resolveStorageKey(userId),
      JSON.stringify(normalizePlayerPreference(preference))
    );
  } catch {
    // Ignore storage failures; playback should continue without persistence.
  }
}

export function updatePreferenceFromVolumeChange(
  currentPreference: PlayerPreference,
  nextVolume: number
): PlayerPreference {
  const volume = clampVolume(nextVolume);

  if (volume > 0) {
    return {
      volume,
      muted: false,
      lastVolume: volume,
    };
  }

  return {
    volume: 0,
    muted: true,
    lastVolume: currentPreference.volume > 0 ? currentPreference.volume : currentPreference.lastVolume,
  };
}

export function toggleMutePreference(
  currentPreference: PlayerPreference
): PlayerPreference {
  if (currentPreference.muted) {
    const restoredVolume =
      currentPreference.volume > 0
        ? currentPreference.volume
        : currentPreference.lastVolume || 1;

    return {
      volume: restoredVolume,
      muted: false,
      lastVolume: restoredVolume,
    };
  }

  const nextLastVolume = currentPreference.volume > 0
    ? currentPreference.volume
    : currentPreference.lastVolume || 1;

  return {
    volume: currentPreference.volume,
    muted: true,
    lastVolume: nextLastVolume,
  };
}