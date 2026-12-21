// A light tap on supported phones (Android). iOS Safari ignores it silently.
export function haptic(ms = 8) {
  try { navigator.vibrate?.(ms); } catch { /* not supported */ }
}
