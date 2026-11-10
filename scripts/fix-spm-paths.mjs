// `cap sync ios` on Windows writes Swift package paths with backslashes
// (..\..\..\node_modules\@capacitor\app), which Swift reads as invalid escape
// sequences, breaking the Xcode build. Runs automatically after `cap sync` /
// `cap update` (see the capacitor:*:after hooks in package.json).
import fs from "node:fs";
import path from "node:path";

const file = path.join(process.cwd(), "ios", "App", "CapApp-SPM", "Package.swift");
if (!fs.existsSync(file)) process.exit(0);

const original = fs.readFileSync(file, "utf8");
const fixed = original.replace(/path: "([^"]*)"/g, (_, p) => `path: "${p.replace(/\\/g, "/")}"`);
if (fixed !== original) {
  fs.writeFileSync(file, fixed);
  console.log("[fix-spm-paths] normalized Swift package paths to forward slashes");
}
