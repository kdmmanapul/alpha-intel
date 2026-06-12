import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirectPath, getTrustedOrigin } from "@/lib/server/redirects";

const ALLOWED_TYPES = new Set<EmailOtpType>([
  "email",
  "signup",
  "recovery",
  "invite",
  "magiclink",
  "email_change",
]);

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

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: requestedType,
  });

  if (error) return redirectError(error.code || "invalid_verification_link");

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
