import type { CapacitorConfig } from "@capacitor/cli";
import { loadEnvConfig } from "@next/env";
import fs from "node:fs";
import path from "node:path";

loadEnvConfig(process.cwd());

let generatedProfile: { serverUrl?: string } = {};
try {
  generatedProfile = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), ".native-profile.json"), "utf8"),
  );
} catch {
  // Profile generation is optional for normal web development.
}

const serverUrl =
  generatedProfile.serverUrl || process.env.CAPACITOR_SERVER_URL || process.env.NEXT_PUBLIC_SITE_URL;

if (serverUrl) {
  const parsedServerUrl = new URL(serverUrl);
  const isLocalhost = ["localhost", "127.0.0.1"].includes(parsedServerUrl.hostname);
  if (parsedServerUrl.protocol !== "https:" && !isLocalhost) {
    throw new Error("CAPACITOR_SERVER_URL must use HTTPS outside localhost");
  }
}

const config: CapacitorConfig = {
  appId: "com.kodastra.alphaintel",
  appName: "Alpha Intel",
  webDir: "capacitor-web",
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext: serverUrl.startsWith("http://localhost"),
      }
    : undefined,
};

export default config;
