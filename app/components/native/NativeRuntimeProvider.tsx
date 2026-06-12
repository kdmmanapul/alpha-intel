"use client";

import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AppSurface } from "@/lib/native/runtime";

interface NativeRuntimeValue {
  surface: AppSurface;
  isNative: boolean;
  platform: "android" | "ios" | "web";
  ready: boolean;
}

const NativeRuntimeContext = createContext<NativeRuntimeValue>({
  surface: "desktop_web",
  isNative: false,
  platform: "web",
  ready: false,
});

export function NativeRuntimeProvider({ children }: { children: React.ReactNode }) {
  const [value, setValue] = useState<NativeRuntimeValue>({
    surface: "desktop_web",
    isNative: false,
    platform: "web",
    ready: false,
  });

  useEffect(() => {
    const preview = process.env.NODE_ENV !== "production"
      ? new URLSearchParams(window.location.search).get("native-preview")
      : null;
    const native = Capacitor.isNativePlatform() || preview === "android" || preview === "ios";
    const platform = (preview || Capacitor.getPlatform()) as "android" | "ios" | "web";
    const media = window.matchMedia("(max-width: 1023px)");

    const update = () => {
      const surface: AppSurface = native
        ? platform === "ios"
          ? "native_ios"
          : "native_android"
        : media.matches
          ? "mobile_web"
          : "desktop_web";
      const next = { surface, isNative: native, platform, ready: true };
      document.documentElement.dataset.surface = surface;
      document.documentElement.dataset.native = native ? "true" : "false";
      setValue(next);
    };

    update();
    if (Capacitor.isNativePlatform()) {
      if (platform === "android") {
        void StatusBar.setOverlaysWebView({ overlay: true }).catch(() => undefined);
        void StatusBar.hide().catch(() => undefined);
      } else {
        void StatusBar.setStyle({ style: Style.Light });
        void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => undefined);
      }
    } else {
      media.addEventListener("change", update);
    }

    return () => media.removeEventListener("change", update);
  }, []);

  const context = useMemo(() => value, [value]);
  return <NativeRuntimeContext.Provider value={context}>{children}</NativeRuntimeContext.Provider>;
}

export function useNativeRuntime() {
  return useContext(NativeRuntimeContext);
}
