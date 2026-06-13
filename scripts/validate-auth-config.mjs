import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const expectedOrigin = "https://alpha-intel-1.onrender.com";
const requiredOrigins = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN",
];
const optionalOrigins = ["CAPACITOR_SERVER_URL"];

const failures = [];
for (const name of requiredOrigins) {
  const value = process.env[name];
  if (!value) {
    failures.push(`${name} is required`);
    continue;
  }
  try {
    if (new URL(value).origin !== expectedOrigin) {
      failures.push(`${name} must use ${expectedOrigin}`);
    }
  } catch {
    failures.push(`${name} must be a valid URL`);
  }
}

for (const name of optionalOrigins) {
  const value = process.env[name];
  if (!value) continue;
  try {
    if (new URL(value).origin !== expectedOrigin) {
      failures.push(`${name} must use ${expectedOrigin}`);
    }
  } catch {
    failures.push(`${name} must be a valid URL`);
  }
}

const appLinkHost = process.env.NATIVE_APP_LINK_HOST;
if (appLinkHost && appLinkHost !== "alpha-intel-1.onrender.com") {
  failures.push("NATIVE_APP_LINK_HOST must be alpha-intel-1.onrender.com");
}

if (failures.length) {
  console.error("Authentication configuration is inconsistent:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`PASS authentication origins use ${expectedOrigin}`);
