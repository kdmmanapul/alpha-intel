import { NextRequest, NextResponse } from "next/server";
import {
  consumeQuestRateLimit,
  getManilaDate,
  getQuestRequestContext,
  isQuestOpen,
  isQuestVerified,
} from "@/lib/server/dailyQuest";
import { questSubmissionSchema } from "@/lib/validations/dailyQuest";
import { evaluateAutoCheck } from "@/lib/server/questAutoCheck";
import { isQuestFull } from "@/lib/server/questLimits";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user, discordRoles } = await getQuestRequestContext();
  if (!admin || !user)
    return NextResponse.json(
      { error: "Sign in to complete quests" },
      { status: 401 },
    );
  try {
    if (!(await consumeQuestRateLimit(admin, user.id, "quest_submit", 20, 60)))
      return NextResponse.json(
        { error: "Too many submissions. Try again shortly." },
        { status: 429 },
      );
  } catch {
    return NextResponse.json(
      { error: "Unable to verify request limit" },
      { status: 503 },
    );
  }
  const parsed = questSubmissionSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message },
      { status: 400 },
    );
  const { data: quest } = await admin
    .from("daily_quests")
    .select("*")
    .eq("id", id)
    .single();
  if (!quest || !isQuestOpen(quest))
    return NextResponse.json(
      { error: "This quest is not currently available" },
      { status: 409 },
    );
  // Socially verified quests are credited only by the Meta webhook (keyed by
  // the Target Post). A manual submission here would be a second, unverified
  // way to earn the same quest.
  if (quest.proof_mode === "social_verified" || quest.quest_type === "engagement")
    return NextResponse.json(
      { error: "This quest completes automatically once your engagement is verified." },
      { status: 409 },
    );
  if (
    quest.eligibility === "verified_discord" &&
    !isQuestVerified(discordRoles)
  )
    return NextResponse.json(
      { error: "Verified Discord membership is required" },
      { status: 403 },
    );
  const proof = parsed.data.proof_text?.trim() || null;
  // Both reviewed and auto-checked quests require a proof from the member.
  if (quest.proof_mode !== "instant") {
    if (!proof)
      return NextResponse.json({ error: "Proof is required" }, { status: 400 });
    if (quest.proof_type === "url") {
      try {
        const url = new URL(proof);
        if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      } catch {
        return NextResponse.json(
          { error: "Enter a valid HTTP or HTTPS proof URL" },
          { status: 400 },
        );
      }
    }
  }

  // Auto-checked quests are verified programmatically before any points move.
  if (quest.proof_mode === "auto_check") {
    const result = evaluateAutoCheck(quest.auto_check_config, proof, quest.proof_type);
    if (!result.passed) {
      return NextResponse.json(
        { error: result.reason ?? "Your proof did not pass the automatic check." },
        { status: 422 },
      );
    }
  }
  const occurrenceDate = getManilaDate();
  const occurrenceKey =
    quest.quest_type === "daily" ? occurrenceDate : "one_time";
  const { data: existing } = await admin
    .from("quest_submissions")
    .select("*")
    .eq("quest_id", id)
    .eq("user_id", user.id)
    .eq("occurrence_key", occurrenceKey)
    .maybeSingle();
  if (existing && existing.status !== "rejected")
    return NextResponse.json(
      { error: "This quest has already been submitted" },
      { status: 409 },
    );

  // Limited-supply quests: stop accepting once the cap of accepted completions
  // is reached. (The member's own prior accepted submission, if any, was caught
  // by the "already submitted" guard above, so it can't double-count here.)
  if (quest.max_completions !== null && quest.max_completions !== undefined) {
    const { count: acceptedCount } = await admin
      .from("quest_submissions")
      .select("id", { count: "exact", head: true })
      .eq("quest_id", id)
      .eq("status", "accepted");
    if (isQuestFull(quest.max_completions, acceptedCount ?? 0)) {
      return NextResponse.json(
        { error: "This quest has been fully claimed." },
        { status: 409 },
      );
    }
  }

  const payload = {
    quest_id: id,
    user_id: user.id,
    occurrence_date: occurrenceDate,
    occurrence_key: occurrenceKey,
    proof_text: proof,
    status: "pending_review",
    rejection_reason: null,
    reviewed_by: null,
    reviewed_at: null,
    points_awarded: 0,
    submitted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const result = existing
    ? await admin
        .from("quest_submissions")
        .update(payload)
        .eq("id", existing.id)
        .select()
        .single()
    : await admin.from("quest_submissions").insert(payload).select().single();
  if (result.error || !result.data)
    return NextResponse.json({ error: result.error?.message }, { status: 500 });
  // Instant and auto-check (already verified above) award points immediately.
  if (quest.proof_mode === "instant" || quest.proof_mode === "auto_check") {
    const award = await admin.rpc("award_quest_submission", {
      p_submission_id: result.data.id,
      p_reviewer: user.id,
    });
    if (award.error) {
      // The database enforces max_completions under a row lock; losing that
      // race is a normal "sold out", not a server error.
      if (award.error.message?.includes("Quest is fully claimed")) {
        await admin
          .from("quest_submissions")
          .update({
            status: "rejected",
            rejection_reason: "This quest was fully claimed before your submission was accepted.",
            updated_at: new Date().toISOString(),
          })
          .eq("id", result.data.id)
          .eq("status", "pending_review");
        return NextResponse.json(
          { error: "This quest has been fully claimed." },
          { status: 409 },
        );
      }
      return NextResponse.json({ error: award.error.message }, { status: 500 });
    }
    return NextResponse.json(
      { submission: award.data },
      { status: existing ? 200 : 201 },
    );
  }
  return NextResponse.json(
    { submission: result.data },
    { status: existing ? 200 : 201 },
  );
}
