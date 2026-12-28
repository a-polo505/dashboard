const SOUND_KEY = "soundMuted";

export function readSoundMuted() {
  try {
    return localStorage.getItem(SOUND_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveSoundMuted(muted) {
  try {
    if (muted) localStorage.setItem(SOUND_KEY, "true");
    else localStorage.removeItem(SOUND_KEY);
  } catch {
    // Keep the in-memory setting even if the browser blocks storage.
  }
}

export function watchSoundMuted(onChange) {
  const sync = (event) => {
    if (event.key !== SOUND_KEY && event.key !== null) return;
    if (event.storageArea && event.storageArea !== window.localStorage) return;
    onChange(readSoundMuted());
  };
  window.addEventListener("storage", sync);
  return () => window.removeEventListener("storage", sync);
}
