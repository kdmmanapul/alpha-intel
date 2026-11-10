"use client";

import { useEffect, useState } from "react";
import { getNativeUrlScheme, isSafeLocalPath } from "@/lib/native/runtime";

export default function NativeCallbackPage() {
  const [appUrl, setAppUrl] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = isSafeLocalPath(params.get("next"));
    params.set("next", next);

    // Reaching this page means the verified app link did not open the app.
    // Email tokens (signup confirmation, password recovery) have no PKCE
    // binding, so they must never be handed to the custom URL scheme, which
    // any installed app can register. Finish those on HTTPS in the browser;
    // the member then signs in to the app normally. OAuth `code`s are PKCE-
    // bound to the app's verifier and are safe to forward.
    if (params.has("token_hash")) {
      window.location.replace(`/auth/confirm?${params.toString()}`);
      return;
    }

    const target = `${getNativeUrlScheme()}://auth/callback?${params.toString()}`;
    setAppUrl(target);
    window.location.replace(target);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#141614] px-6 text-center text-white">
      <div className="max-w-sm">
        <h1 className="text-2xl font-bold">Returning to Alpha Intel</h1>
        <p className="mt-3 text-sm leading-6 text-[#9CA3AF]">If the app does not open automatically, use the button below.</p>
        {appUrl && <a href={appUrl} className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-[#A2FE00] px-5 font-semibold text-[#090B09]">Open Alpha Intel</a>}
      </div>
    </main>
  );
}
