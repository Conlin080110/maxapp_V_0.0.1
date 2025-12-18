// Simple notification + scheduling helpers for PWA (works best when installed on Android Chrome).
export async function ensureNotificationPermission() {
  if (!("Notification" in window)) return { ok: false, reason: "unsupported" };
  if (Notification.permission === "granted") return { ok: true };
  const perm = await Notification.requestPermission();
  return { ok: perm === "granted", reason: perm };
}

export async function showLocalNotification(title, options = {}) {
  if (!("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  // Prefer Service Worker notifications if available (better for installed PWAs)
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg?.showNotification) {
      await reg.showNotification(title, options);
      return true;
    }
  } catch {}
  try {
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

// Schedules a notification while the app is running.
// NOTE: Web platform doesn't allow exact OS-level alarms without push/alarms APIs.
// This provides "good enough" reminders for installed PWAs when the app is open or recently used.
export function scheduleAt(ts, cb) {
  const delay = Math.max(0, ts - Date.now());
  return window.setTimeout(cb, delay);
}
