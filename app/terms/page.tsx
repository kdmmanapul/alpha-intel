import { redirect } from "next/navigation";

// RegisterModal links /terms; the canonical page is /terms-of-use.
export default function TermsRedirectPage() {
  redirect("/terms-of-use");
}
