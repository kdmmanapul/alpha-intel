import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const origin = new URL(
  process.env.NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL,
).origin;
if (origin !== "https://alpha-intel-1.onrender.com") {
  throw new Error("Native link audit must target https://alpha-intel-1.onrender.com");
}

async function readJson(path) {
  const response = await fetch(`${origin}${path}`, { redirect: "error" });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) throw new Error(`${path} is not JSON`);
  return response.json();
}

const android = await readJson("/.well-known/assetlinks.json");
const androidTarget = android.find(
  (item) => item?.target?.package_name === "com.kodastra.alphaintel",
);
if (!androidTarget?.target?.sha256_cert_fingerprints?.length) {
  throw new Error("Android association does not include a signing fingerprint");
}
console.log("PASS Android App Links association");

const apple = await readJson("/.well-known/apple-app-site-association");
const appleTarget = apple?.applinks?.details?.find((item) =>
  item?.appID?.endsWith(".com.kodastra.alphaintel"),
);
if (!appleTarget) throw new Error("Apple association does not include Alpha Intel");
console.log("PASS iOS Universal Links association");
