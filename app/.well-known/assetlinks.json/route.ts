import { NextResponse } from "next/server";

export function GET() {
  const fingerprints = (process.env.ANDROID_APP_LINK_SHA256_CERT_FINGERPRINTS || "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/i.test(value));
  if (!fingerprints.length) {
    return NextResponse.json({ error: "Android app-link fingerprints are not configured" }, { status: 503 });
  }
  return NextResponse.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.kodastra.alphaintel",
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ], { headers: { "Cache-Control": "public, max-age=3600" } });
}
