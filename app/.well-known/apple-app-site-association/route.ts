import { NextResponse } from "next/server";

export function GET() {
  const teamId = process.env.APPLE_TEAM_ID?.trim();
  if (!teamId || !/^[A-Z0-9]{10}$/.test(teamId)) {
    return NextResponse.json({ error: "Apple Team ID is not configured" }, { status: 503 });
  }
  return NextResponse.json({
    applinks: {
      apps: [],
      details: [
        {
          appID: `${teamId}.com.kodastra.alphaintel`,
          components: [{ "/": "/auth/native-callback*", comment: "Alpha Intel authentication callbacks" }],
        },
      ],
    },
  }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
