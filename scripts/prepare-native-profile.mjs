import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const profileArg = process.argv.find((value) => value.startsWith("--profile="));
const profile = profileArg?.split("=")[1] || process.env.NATIVE_PROFILE || "production";

function parseEnv(source) {
  return Object.fromEntries(
    source
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1).replace(/^['"]|['"]$/g, "")];
      }),
  );
}

async function readEnv(file) {
  try {
    return parseEnv(await fs.readFile(path.join(root, file), "utf8"));
  } catch {
    return {};
  }
}

const values = {
  ...(await readEnv(".env")),
  ...(await readEnv(`.env.native.${profile}`)),
  ...process.env,
};

const serverUrl = values.CAPACITOR_SERVER_URL || values.NEXT_PUBLIC_SITE_URL;
if (!serverUrl) throw new Error("CAPACITOR_SERVER_URL or NEXT_PUBLIC_SITE_URL is required");
const parsedServer = new URL(serverUrl);
const canonicalOrigin = "https://alpha-intel-1.onrender.com";
if (parsedServer.origin !== canonicalOrigin) {
  throw new Error(`Native server URL must use ${canonicalOrigin} until the custom-domain migration is complete`);
}
if (parsedServer.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(parsedServer.hostname)) {
  throw new Error("Native server URL must use HTTPS outside localhost");
}

const appLinkHost = values.NATIVE_APP_LINK_HOST || parsedServer.hostname;
const urlScheme = values.NATIVE_URL_SCHEME || "alphaintel";
if (!/^[a-z][a-z0-9+.-]*$/.test(urlScheme)) throw new Error("NATIVE_URL_SCHEME is invalid");
if (!/^[a-z0-9.-]+$/i.test(appLinkHost)) throw new Error("NATIVE_APP_LINK_HOST is invalid");
if (appLinkHost !== parsedServer.hostname) throw new Error("NATIVE_APP_LINK_HOST must match the native server host");

const callbackOrigin = values.NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN;
if (!callbackOrigin || new URL(callbackOrigin).origin !== parsedServer.origin) {
  throw new Error("NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN must match the native server origin");
}

await fs.writeFile(
  path.join(root, ".native-profile.json"),
  `${JSON.stringify({ profile, serverUrl: parsedServer.toString(), appLinkHost, urlScheme }, null, 2)}\n`,
);

await fs.writeFile(
  path.join(root, "android", "native.properties"),
  `appLinkHost=${appLinkHost}\nnativeUrlScheme=${urlScheme}\n`,
);

await fs.writeFile(
  path.join(root, "ios", "App", "App", "App.entitlements"),
  `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>com.apple.developer.associated-domains</key>
  <array>
    <string>applinks:${appLinkHost}</string>
  </array>
</dict>
</plist>
`,
);

const projectPath = path.join(root, "ios", "App", "App.xcodeproj", "project.pbxproj");
let project = await fs.readFile(projectPath, "utf8");
project = project.replaceAll(/NATIVE_URL_SCHEME = [^;]*;/g, `NATIVE_URL_SCHEME = ${urlScheme};`);
const teamId = values.APPLE_TEAM_ID?.trim();
if (teamId) project = project.replaceAll(/DEVELOPMENT_TEAM = [^;]*;/g, `DEVELOPMENT_TEAM = ${teamId};`);
await fs.writeFile(projectPath, project);

console.log(`Prepared ${profile} native profile for ${parsedServer.origin}`);
