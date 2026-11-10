import { NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";

interface RouteParams { params: Promise<{ id: string }> }
// Entry snapshots come from member-editable profile fields. A leading = + - @
// (or tab/CR) would run as a formula in Excel/Sheets, so prefix those with '.
const csvCell = (value: unknown) => {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { data, error } = await admin.from("giveaway_entries").select("*, submissions:giveaway_task_submissions(proof_text,status,rejection_reason,task:giveaway_tasks(title))").eq("giveaway_id", id).order("submitted_at");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const rows = [
    ["Status", "Display Name", "Discord", "Discord ID", "Email", "Contact", "Country", "Submitted", "Proofs"],
    ...(data ?? []).map((entry) => [entry.status, entry.display_name_snapshot, entry.discord_name_snapshot, entry.discord_user_id_snapshot, entry.email_snapshot, entry.contact_number_snapshot, entry.country_snapshot, entry.submitted_at, (entry.submissions ?? []).map((item: { task?: { title?: string }; proof_text?: string; status: string }) => `${item.task?.title}: ${item.proof_text || "completed"} (${item.status})`).join(" | ")]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="giveaway-${id}-entries.csv"` } });
}
