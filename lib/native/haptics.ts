import { Capacitor } from "@capacitor/core";

/**
 * Small native haptic touches. Every helper is fire-and-forget and a no-op on
 * the web (and if the device has no haptic engine), so callers never await or
 * guard them.
 */

type HapticsModule = typeof import("@capacitor/haptics");

let hapticsModule: Promise<HapticsModule> | null = null;

function run(action: (module: HapticsModule) => Promise<void>): void {
  if (!Capacitor.isNativePlatform()) return;
  hapticsModule ??= import("@capacitor/haptics");
  void hapticsModule.then(action).catch(() => undefined);
}

/** Success notification: a reward landed, a quest was accepted. */
export function hapticSuccess(): void {
  run(({ Haptics, NotificationType }) => Haptics.notification({ type: NotificationType.Success }));
}

/** Warning notification: something needs the user's attention. */
export function hapticWarning(): void {
  run(({ Haptics, NotificationType }) => Haptics.notification({ type: NotificationType.Warning }));
}

/** Light impact: acknowledging a tap on a primary action. */
export function hapticLight(): void {
  run(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light }));
}

/** Medium impact: something physical happened (a ticket tearing off). */
export function hapticMedium(): void {
  run(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Medium }));
}
