import { NextResponse } from "next/server";

export async function POST() {
  // Do not disclose whether an account exists. Supabase signup handles this
  // with its configured anti-enumeration behavior.
  return NextResponse.json({ available: true });
}
