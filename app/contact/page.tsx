import { redirect } from "next/navigation";

// The contact form lives at /contact-us; keep old /contact links working.
export default function ContactPage() {
  redirect("/contact-us");
}
