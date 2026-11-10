import { Capacitor } from "@capacitor/core";

/**
 * Native file export. Browser downloads (`<a download>`, object URLs) do nothing
 * inside the iOS WebView, so on native we write the file to the app cache and
 * hand it to the OS share sheet, which offers "Save to Files", "Save Image",
 * AirDrop, messaging apps and so on.
 *
 * The Capacitor plugins are imported lazily so web bundles never load them.
 */

export interface NativeShareFileOptions {
  /** File name including extension, e.g. `trades.csv`. Sanitised before use. */
  filename: string;
  /** File contents: plain text, or base64 when `base64` is true. */
  data: string;
  /** Set when `data` is base64 (binary files such as PNG). */
  base64?: boolean;
  /** Share sheet title (email subject on some targets). */
  title?: string;
  /** Optional message accompanying the file. */
  text?: string;
  /** Android-only chooser title. */
  dialogTitle?: string;
}

export type NativeShareResult = "shared" | "cancelled";

export function canUseNativeFileShare(): boolean {
  return Capacitor.isNativePlatform();
}

/** True when the error is the user dismissing a share sheet (native or Web Share API). */
export function isShareCancelled(error: unknown): boolean {
  if (!error) return false;
  const name = (error as { name?: unknown }).name;
  if (name === "AbortError") return true;
  const message =
    typeof error === "string" ? error : String((error as { message?: unknown }).message ?? "");
  return /cancel/i.test(message);
}

function sanitizeFilename(filename: string): string {
  const cleaned = filename.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_").trim();
  return cleaned || "export";
}

/** Strips a `data:...;base64,` prefix if present. */
export function dataUrlToBase64(dataUrl: string): string {
  const comma = dataUrl.indexOf(",");
  return dataUrl.startsWith("data:") && comma !== -1 ? dataUrl.slice(comma + 1) : dataUrl;
}

/**
 * Writes the file to `Directory.Cache` and opens the native share sheet.
 * Resolves `"cancelled"` when the user dismisses the sheet; rejects on real failures.
 * Only call this when `canUseNativeFileShare()` is true.
 */
export async function shareFileNatively(options: NativeShareFileOptions): Promise<NativeShareResult> {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([
    import("@capacitor/filesystem"),
    import("@capacitor/share"),
  ]);

  const path = `exports/${sanitizeFilename(options.filename)}`;
  const { uri } = await Filesystem.writeFile({
    path,
    data: options.data,
    directory: Directory.Cache,
    recursive: true,
    ...(options.base64 ? {} : { encoding: Encoding.UTF8 }),
  });

  try {
    await Share.share({
      title: options.title,
      text: options.text,
      files: [uri],
      dialogTitle: options.dialogTitle ?? options.title,
    });
    return "shared";
  } catch (error) {
    if (isShareCancelled(error)) return "cancelled";
    throw error;
  }
}
