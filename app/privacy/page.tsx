import { redirect } from "next/navigation";

// RegisterModal links /privacy; the canonical page is /privacy-policy.
export default function PrivacyRedirectPage() {
  redirect("/privacy-policy");
}
