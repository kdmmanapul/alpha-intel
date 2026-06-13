import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("signup and recovery use the centralized email redirect helper", () => {
  const registration = read("app/components/modal/RegisterModal.tsx");
  const recovery = read("app/components/modal/ForgotPasswordModal.tsx");
  const helper = read("lib/auth/email.ts");
  assert.match(registration, /getEmailAuthRedirect\(\{ flow: "signup"/);
  assert.match(recovery, /getEmailAuthRedirect\(\{ flow: "recovery"/);
  assert.match(helper, /\/auth\/confirm\?/);
  assert.match(helper, /getWebAuthOrigin/);
  assert.doesNotMatch(registration, /window\.location\.origin}\/auth\/callback/);
});

test("web auth callbacks use the configured canonical origin", () => {
  const oauth = read("lib/auth/oauth.ts");
  const runtime = read("lib/native/runtime.ts");
  assert.match(oauth, /getWebAuthOrigin\(\)/);
  assert.doesNotMatch(oauth, /window\.location\.origin/);
  assert.match(runtime, /NEXT_PUBLIC_SITE_URL/);
});

test("email callbacks verify token hashes on web and native", () => {
  const webConfirm = read("app/auth/confirm/route.ts");
  const nativeConfirm = read("app/components/native/NativeAuthCoordinator.tsx");
  assert.match(webConfirm, /auth\.verifyOtp/);
  assert.match(webConfirm, /token_hash: tokenHash/);
  assert.match(webConfirm, /response\.cookies\.set/);
  assert.match(nativeConfirm, /auth\.verifyOtp/);
  assert.match(nativeConfirm, /EMAIL_OTP_TYPES/);
});

test("confirmation UI supports safe resend and cooldown states", () => {
  const pending = read("app/components/modal/EmailConfirmationPendingModal.tsx");
  assert.match(pending, /supabase\.auth\.resend/);
  assert.match(pending, /Resend in \$\{cooldown}s/);
  assert.match(pending, /If this account is awaiting verification/);
  assert.match(pending, /role="alert"/);
});

test("email-not-confirmed login opens the verification experience", () => {
  const login = read("app/components/modal/LoginModal.tsx");
  assert.match(login, /isEmailNotConfirmedError/);
  assert.match(login, /EmailConfirmationPendingModal/);
});

test("password reset trusts only an explicit recovery callback session", () => {
  const reset = read("app/auth/reset-password/page.tsx");
  const coordinator = read("app/components/native/NativeAuthCoordinator.tsx");
  assert.match(reset, /recovery_session/);
  assert.match(reset, /if \(recoverySession\)/);
  assert.match(coordinator, /params\.set\("recovery_session", "true"\)/);
  assert.doesNotMatch(reset, /hashParams\.get\("type"\) === "recovery"/);
  assert.match(reset, /auth\.signOut\(\{ scope: "local" \}\)/);
  assert.match(reset, /Request a new reset link/);
});

test("hosted email templates use redirect token hashes", () => {
  const confirmation = read("supabase/templates/confirmation.html");
  const recovery = read("supabase/templates/recovery.html");
  assert.match(confirmation, /\{\{ \.RedirectTo \}\}&token_hash=\{\{ \.TokenHash \}\}&type=email/);
  assert.match(recovery, /\{\{ \.RedirectTo \}\}&token_hash=\{\{ \.TokenHash \}\}&type=recovery/);
});

test("hosted email configuration is documented without committed secrets", () => {
  const readme = read("README.md");
  const config = read("supabase/config.toml");
  assert.match(readme, /smtp\.resend\.com/);
  assert.match(readme, /no-reply@alphaintelmedia\.com/);
  assert.match(readme, /token_hash=\{\{ \.TokenHash \}\}/);
  assert.match(config, /enable_confirmations = true/);
  assert.match(config, /email_sent = 30/);
  assert.doesNotMatch(readme, /re_[A-Za-z0-9]{20,}/);
});
