import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { isSafeLocalPath } from "../lib/native/runtime.ts";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("native callback destinations stay inside the application", () => {
  assert.equal(isSafeLocalPath("/daily-quests?tab=rewards"), "/daily-quests?tab=rewards");
  assert.equal(isSafeLocalPath("https://attacker.example"), "/");
  assert.equal(isSafeLocalPath("//attacker.example"), "/");
});

test("native callbacks refresh account state and allow safe retries", () => {
  const coordinator = read("app/components/native/NativeAuthCoordinator.tsx");
  assert.match(coordinator, /await refreshSession\(\)/);
  assert.match(coordinator, /processing\.current/);
  assert.match(coordinator, /existing\.data\.session/);
  assert.match(coordinator, /result\?\.error && code && !tokenHash/);
  assert.match(coordinator, /finally/);
});

test("native email token failures never fall back to an existing session", () => {
  const coordinator = read("app/components/native/NativeAuthCoordinator.tsx");
  assert.doesNotMatch(coordinator, /if \(result\?\.error\) \{/);
  assert.match(coordinator, /result\?\.error && code && !tokenHash/);
});

test("auth initialization cannot leave the app loading forever", () => {
  const auth = read("lib/hooks/useAuth.ts");
  assert.match(auth, /Promise\.race/);
  assert.match(auth, /5000/);
  assert.match(auth, /finally/);
  assert.match(auth, /setLoading\(false\)/);
});

test("Android registers verified HTTPS and custom-scheme callbacks", () => {
  const manifest = read("android/app/src/main/AndroidManifest.xml");
  assert.match(manifest, /android:autoVerify="true"/);
  assert.match(manifest, /android:pathPrefix="\/auth\/native-callback"/);
  assert.match(manifest, /android:scheme="\$\{nativeUrlScheme\}"/);
});

test("Android explicitly registers and packages the Browser plugin", () => {
  const activity = read("android/app/src/main/java/com/kodastra/alphaintel/MainActivity.java");
  const build = read("scripts/build-android-debug.ps1");
  const gradle = read("android/app/build.gradle");
  assert.match(activity, /registerPlugin\(BrowserPlugin\.class\)/);
  assert.match(build, /clean assembleDebug/);
  assert.match(build, /@capacitor\/browser/);
  assert.match(gradle, /versionCode 2/);
});

test("iOS registers associated domains and custom URL schemes", () => {
  assert.match(read("ios/App/App/Info.plist"), /CFBundleURLSchemes/);
  assert.match(read("ios/App/App.xcodeproj/project.pbxproj"), /CODE_SIGN_ENTITLEMENTS = App\/App\.entitlements/);
});

test("OAuth initiation is centralized", () => {
  const files = [
    "app/components/modal/LoginModal.tsx",
    "app/components/modal/RegisterModal.tsx",
    "app/profile/page.tsx",
    "app/trades/page.tsx",
    "app/trades/dashboard/page.tsx",
    "app/trades/calendar/page.tsx",
    "app/course/page.tsx",
  ];
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /\.auth\.signInWithOAuth\(/, file);
    assert.doesNotMatch(source, /\.auth\.linkIdentity\(/, file);
    assert.match(source, /launchOAuth/, file);
  }
});

test("native OAuth reports an actionable app-update error when Browser is unavailable", () => {
  const oauth = read("lib/auth/oauth.ts");
  assert.match(oauth, /Capacitor\.isPluginAvailable\("Browser"\)/);
  assert.match(oauth, /Install the latest APK/);
});

test("native menu exposes authenticated sign out states", () => {
  const shell = read("app/components/native/NativeAppShell.tsx");
  assert.match(shell, /user && \(/);
  assert.match(shell, /await signOut\(\)/);
  assert.match(shell, /Signing out\.\.\./);
  assert.match(shell, /role="alert"/);
});

test("native profile actions open login for guests", () => {
  const shell = read("app/components/native/NativeAppShell.tsx");
  assert.match(shell, /Sign in to view profile/);
  assert.match(shell, /href === "\/profile" && !user/);
  assert.match(shell, /component: <LoginModalContent/);
  assert.match(shell, /next="\/profile"/);
});

test("native home does not show the promotional article modal", () => {
  const home = read("app/page.tsx");
  assert.match(home, /nativeRuntimeReady && !isNative/);
  assert.match(home, /!isNative && \(/);
});

test("Android native shell hides the status bar from launch", () => {
  const runtime = read("app/components/native/NativeRuntimeProvider.tsx");
  const styles = read("android/app/src/main/res/values/styles.xml");
  assert.match(runtime, /platform === "android"/);
  assert.match(runtime, /StatusBar\.hide\(\)/);
  assert.equal((styles.match(/android:windowFullscreen/g) || []).length, 2);
});
