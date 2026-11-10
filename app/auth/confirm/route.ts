import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirectPath, getTrustedOrigin } from "@/lib/server/redirects";

// Only the email flows this app actually sends (see supabase/templates).
// Accepting magiclink/invite/email_change would let a crafted link sign a
// visitor into an attacker-controlled account (login CSRF).
const ALLOWED_TYPES = new Set<EmailOtpType>(["email", "signup", "recovery"]);

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = getTrustedOrigin(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const requestedType = url.searchParams.get("type") as EmailOtpType | null;
  const flow = url.searchParams.get("flow");
  const next = getSafeRedirectPath(
    url.searchParams.get("next"),
    flow === "recovery" ? "/auth/reset-password" : "/",
  );

  const redirectError = (code = "invalid_verification_link") => {
    const params = new URLSearchParams({
      error: "auth_callback_error",
      error_code: code,
    });
    const separator = next.includes("?") ? "&" : "?";
    return NextResponse.redirect(`${origin}${next}${separator}${params}`);
  };

  if (!tokenHash || !requestedType || !ALLOWED_TYPES.has(requestedType)) {
    return redirectError();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return redirectError("server_error");

  let sessionCookies: { name: string; value: string; options: CookieOptions }[] = [];
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        sessionCookies = cookiesToSet.map(({ name, value, options }) => ({
          name,
          value,
          options,
        }));
      },
    },
  });

  // Who is signed in on this browser before the link is used.
  const {
    data: { user: existingUser },
  } = await supabase.auth.getUser();
  sessionCookies = [];

  const { data: verified, error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: requestedType,
  });

  if (error) return redirectError(error.code || "invalid_verification_link");

  // Never silently swap a signed-in visitor into a different account. The new
  // session's cookies only reach the browser via this response, so dropping
  // them here keeps the existing session intact.
  if (existingUser && verified.user && verified.user.id !== existingUser.id) {
    return redirectError("already_signed_in");
  }

  const params = new URLSearchParams();
  if (flow === "recovery" || requestedType === "recovery") {
    params.set("recovery_session", "true");
  } else {
    params.set("email_confirmed", "true");
  }

  const separator = next.includes("?") ? "&" : "?";
  const response = NextResponse.redirect(`${origin}${next}${separator}${params}`);
  sessionCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}
