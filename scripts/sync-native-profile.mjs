import { spawnSync } from "node:child_process";

const profile = process.argv[2] || "production";
for (const [command, args] of [
  [process.execPath, ["scripts/prepare-native-profile.mjs", `--profile=${profile}`]],
  [process.execPath, ["node_modules/@capacitor/cli/bin/capacitor", "sync"]],
]) {
  const result = spawnSync(command, args, { stdio: "inherit", env: { ...process.env, NATIVE_PROFILE: profile } });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
