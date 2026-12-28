import { soundManager } from "../../../utils/soundManager.js";
import {
  readSoundMuted,
  saveSoundMuted,
  watchSoundMuted,
} from "../../../utils/soundPreferenceStorage.js";

const initializedButtons = new WeakMap();

export function initializeSoundToggle(button) {
  if (!button) return;
  if (initializedButtons.has(button)) return initializedButtons.get(button);

  function apply(muted) {
    soundManager.setMuted(muted);
    button.setAttribute("aria-pressed", String(!muted));
    button.title = muted ? "Enable sounds" : "Mute sounds";
  }

  function toggle() {
    const muted = !soundManager.muted;
    apply(muted);
    saveSoundMuted(muted);
    if (!muted) soundManager.confirmEnabled();
  }

  apply(readSoundMuted());
  button.hidden = false;
  button.addEventListener("click", toggle);
  const unsubscribe = watchSoundMuted(apply);
  const destroy = () => {
    unsubscribe();
    button.removeEventListener("click", toggle);
    initializedButtons.delete(button);
  };
  initializedButtons.set(button, destroy);
  return destroy;
}
