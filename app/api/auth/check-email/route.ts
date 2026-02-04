import { createServiceRoleClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    const supabase = createServiceRoleClient();

    if (!supabase) {
      return NextResponse.json({ available: true });
    }

    const { data, error } = await supabase.auth.admin.listUsers({
      perPage: 1000,
    });

    if (error || !data) {
      console.error("Error listing users:", error);
      return NextResponse.json({ available: true });
    }

    const emailExists = data.users.some(
      (user) => user.email?.toLowerCase() === email.toLowerCase()
    );

    return NextResponse.json({ available: !emailExists });
  } catch (error) {
    console.error("Error in check-email:", error);
    return NextResponse.json({ available: true });
  }
}
