const SESSION_KEY = "focusTimerSession";

function isValidSession(session) {
  const { minutes, mode, deadline, remaining } = session;
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 60 || minutes % 5)
    return false;

  const duration = minutes * 60000;
  if (mode === "paused") {
    return (
      Number.isInteger(remaining) && remaining > 0 && remaining <= duration
    );
  }
  // A past deadline is valid: the session may have ended during reload.
  return (
    mode === "running" &&
    Number.isSafeInteger(deadline) &&
    deadline > 0 &&
    deadline <= Date.now() + duration
  );
}

export function clearFocusSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // The timer can still run in memory when storage is blocked.
  }
}

export function readFocusSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw === null) return null;
    const session = JSON.parse(raw);
    if (session && isValidSession(session)) return session;
  } catch {
    // An unreadable session should not prevent Dashboard startup.
  }
  clearFocusSession();
  return null;
}

export function saveFocusSession(session) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Avoid restoring an earlier deadline after a failed pause or resume.
    clearFocusSession();
  }
}
