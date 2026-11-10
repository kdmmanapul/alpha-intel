import assert from "node:assert/strict";
import test from "node:test";
import { createHmac } from "node:crypto";

import {
  verifyMetaSignature,
  resolveVerificationChallenge,
} from "../lib/server/meta/signature.ts";
import { parseMetaWebhook } from "../lib/server/meta/events.ts";
import { creditEngagement } from "../lib/server/socialEngagement.ts";

const SECRET = "test-app-secret";
const sign = (body) =>
  "sha256=" + createHmac("sha256", SECRET).update(body, "utf8").digest("hex");

// ---------- Signature verification ----------
// This is the only thing between a public endpoint and someone minting themselves
// points and raffle tickets, so the negative cases matter more than the happy one.

test("accepts a correctly signed body", () => {
  const body = JSON.stringify({ object: "page", entry: [] });
  assert.equal(verifyMetaSignature(body, sign(body), SECRET), true);
});

test("rejects a body that was tampered with after signing", () => {
  const body = JSON.stringify({ object: "page", entry: [] });
  const signature = sign(body);
  assert.equal(verifyMetaSignature(body + " ", signature, SECRET), false);
});

test("rejects a signature made with the wrong secret", () => {
  const body = "{}";
  const forged =
    "sha256=" + createHmac("sha256", "wrong-secret").update(body).digest("hex");
  assert.equal(verifyMetaSignature(body, forged, SECRET), false);
});

test("rejects missing, malformed and wrong-algorithm signatures", () => {
  const body = "{}";
  assert.equal(verifyMetaSignature(body, null, SECRET), false);
  assert.equal(verifyMetaSignature(body, "", SECRET), false);
  assert.equal(verifyMetaSignature(body, "garbage", SECRET), false);
  assert.equal(verifyMetaSignature(body, "sha1=abcd", SECRET), false);
  assert.equal(verifyMetaSignature(body, "sha256=", SECRET), false);
  assert.equal(verifyMetaSignature(body, "sha256=zzzz", SECRET), false);
});

test("rejects everything when no app secret is configured", () => {
  const body = "{}";
  assert.equal(verifyMetaSignature(body, sign(body), ""), false);
});

// ---------- Subscription handshake ----------

test("echoes the challenge for a valid subscribe handshake", () => {
  const params = new URLSearchParams({
    "hub.mode": "subscribe",
    "hub.verify_token": "tok",
    "hub.challenge": "12345",
  });
  assert.equal(resolveVerificationChallenge(params, "tok"), "12345");
});

test("refuses a handshake with the wrong token or mode", () => {
  const base = { "hub.mode": "subscribe", "hub.challenge": "1" };
  assert.equal(
    resolveVerificationChallenge(
      new URLSearchParams({ ...base, "hub.verify_token": "nope" }),
      "tok",
    ),
    null,
  );
  assert.equal(
    resolveVerificationChallenge(
      new URLSearchParams({ ...base, "hub.mode": "unsubscribe", "hub.verify_token": "tok" }),
      "tok",
    ),
    null,
  );
});

// ---------- Facebook page feed ----------

const fbComment = (overrides = {}) => ({
  object: "page",
  entry: [
    {
      id: "page-1",
      changes: [
        {
          field: "feed",
          value: {
            item: "comment",
            verb: "add",
            post_id: "page-1_post-9",
            comment_id: "comment-3",
            message: "great call AI-7F3K",
            from: { id: "asid-42", name: "Jasper M" },
            ...overrides,
          },
        },
      ],
    },
  ],
});

test("parses a Facebook comment into an engagement event", () => {
  const [event] = parseMetaWebhook(fbComment());
  assert.equal(event.platform, "facebook");
  assert.equal(event.kind, "comment");
  assert.equal(event.targetPostId, "page-1_post-9");
  assert.equal(event.actorId, "asid-42");
  assert.equal(event.actorName, "Jasper M");
  assert.equal(event.text, "great call AI-7F3K");
  assert.equal(event.sourceId, "comment-3");
  assert.equal(event.needsEnrichment, false);
});

test("ignores Facebook comment removals and edits", () => {
  assert.deepEqual(parseMetaWebhook(fbComment({ verb: "remove" })), []);
  assert.deepEqual(parseMetaWebhook(fbComment({ verb: "edited" })), []);
});

test("ignores Facebook reactions and posts", () => {
  assert.deepEqual(parseMetaWebhook(fbComment({ item: "reaction" })), []);
  assert.deepEqual(parseMetaWebhook(fbComment({ item: "post" })), []);
});

test("tolerates a Facebook comment with no author", () => {
  const [event] = parseMetaWebhook(fbComment({ from: undefined }));
  assert.equal(event.actorId, null);
  assert.equal(event.actorName, null);
});

// ---------- Instagram ----------

test("parses an Instagram comment with its username", () => {
  const [event] = parseMetaWebhook({
    object: "instagram",
    entry: [
      {
        id: "ig-1",
        changes: [
          {
            field: "comments",
            value: {
              from: { id: "igsid-7", username: "jaspertrades" },
              media: { id: "media-5", media_product_type: "FEED" },
              id: "ig-comment-2",
              text: "AI-7F3K",
            },
          },
        ],
      },
    ],
  });
  assert.equal(event.platform, "instagram");
  assert.equal(event.kind, "comment");
  assert.equal(event.targetPostId, "media-5");
  assert.equal(event.actorId, "igsid-7");
  assert.equal(event.actorUsername, "jaspertrades");
  assert.equal(event.text, "AI-7F3K");
});

test("treats a caption mention as a tagged repost needing enrichment", () => {
  const [event] = parseMetaWebhook({
    object: "instagram",
    entry: [{ changes: [{ field: "mentions", value: { media_id: "their-media-1" } }] }],
  });
  assert.equal(event.kind, "tagged_repost");
  assert.equal(event.needsEnrichment, true);
  assert.equal(event.mentionMediaId, "their-media-1");
  assert.equal(event.actorId, null);
});

test("ignores a mention that is really a comment the comments field already covers", () => {
  const events = parseMetaWebhook({
    object: "instagram",
    entry: [
      {
        changes: [
          { field: "mentions", value: { media_id: "m-1", comment_id: "c-1" } },
        ],
      },
    ],
  });
  assert.deepEqual(events, []);
});

// ---------- Payload robustness ----------

test("ignores unknown objects, fields and malformed payloads", () => {
  assert.deepEqual(parseMetaWebhook({ object: "whatsapp", entry: [{}] }), []);
  assert.deepEqual(parseMetaWebhook({}), []);
  assert.deepEqual(parseMetaWebhook({ object: "page" }), []);
  assert.deepEqual(parseMetaWebhook({ object: "page", entry: [{ changes: [] }] }), []);
  assert.deepEqual(
    parseMetaWebhook({ object: "instagram", entry: [{ changes: [{ field: "story_insights", value: {} }] }] }),
    [],
  );
});

test("flattens several changes across several entries", () => {
  const payload = fbComment();
  payload.entry.push(payload.entry[0]);
  assert.equal(parseMetaWebhook(payload).length, 2);
});

// ---------- Crediting ----------
// An in-memory stand-in for the service-role client: just enough of the
// PostgREST builder for socialEngagement.ts, plus the two RPCs it calls with
// the same idempotency the real functions have.

function fakeAdmin(seed) {
  const tables = {
    social_links: [],
    social_link_codes: [],
    user_roles: [],
    daily_quests: [],
    quest_submissions: [],
    giveaway_bonus_actions: [],
    ...structuredClone(seed),
  };
  const tickets = new Map();
  let nextId = 1;

  class Query {
    constructor(table) {
      this.table = table;
      this.filters = [];
      this.op = "select";
      this.payload = null;
      this.countOnly = false;
    }
    select(_columns, options) {
      if (options?.head) this.countOnly = true;
      return this;
    }
    eq(column, value) {
      this.filters.push((row) => row[column] === value);
      return this;
    }
    is(column, value) {
      this.filters.push((row) => (row[column] ?? null) === value);
      return this;
    }
    insert(payload) {
      this.op = "insert";
      this.payload = payload;
      return this;
    }
    update(payload) {
      this.op = "update";
      this.payload = payload;
      return this;
    }
    run() {
      const rows = tables[this.table];
      if (this.op === "insert") {
        // quest_submissions is unique on (quest_id, user_id, occurrence_key).
        if (
          this.table === "quest_submissions" &&
          rows.some(
            (row) =>
              row.quest_id === this.payload.quest_id &&
              row.user_id === this.payload.user_id &&
              row.occurrence_key === this.payload.occurrence_key,
          )
        ) {
          return { data: null, error: { code: "23505", message: "duplicate key" } };
        }
        const row = { id: `row-${nextId++}`, ...this.payload };
        rows.push(row);
        return { data: [row], error: null };
      }
      const matched = rows.filter((row) => this.filters.every((keep) => keep(row)));
      if (this.op === "update") {
        for (const row of matched) Object.assign(row, this.payload);
      }
      if (this.countOnly) return { data: null, count: matched.length, error: null };
      return { data: matched, error: null };
    }
    async maybeSingle() {
      const { data, error } = this.run();
      return { data: data?.[0] ?? null, error };
    }
    async single() {
      const { data, error } = this.run();
      if (error) return { data: null, error };
      return data?.length === 1
        ? { data: data[0], error: null }
        : { data: null, error: { message: "expected one row" } };
    }
    then(resolve, reject) {
      return Promise.resolve(this.run()).then(resolve, reject);
    }
  }

  return {
    tables,
    tickets,
    from: (table) => new Query(table),
    async rpc(name, args) {
      if (name === "award_quest_submission") {
        const submission = tables.quest_submissions.find((row) => row.id === args.p_submission_id);
        if (!submission || submission.status === "accepted") {
          return { data: null, error: { message: "Submission is not pending" } };
        }
        const quest = tables.daily_quests.find((row) => row.id === submission.quest_id);
        Object.assign(submission, { status: "accepted", points_awarded: quest.points });
        return { data: submission, error: null };
      }
      if (name === "mint_bonus_action_ticket") {
        const key = `${args.p_bonus_action_id}:${args.p_user_id}`;
        if (!tickets.has(key)) tickets.set(key, { id: `ticket-${tickets.size + 1}` });
        return { data: tickets.get(key), error: null };
      }
      return { data: null, error: { message: `unknown rpc ${name}` } };
    },
  };
}

const MEMBER = "user-1";
const IG_ACTOR = "igsid-7";

const engagementQuest = (id, overrides) => ({
  id,
  title: id,
  points: 10,
  quest_type: "engagement",
  eligibility: "signed_in",
  proof_mode: "social_verified",
  status: "published",
  social_platform: "instagram",
  max_completions: null,
  starts_at: null,
  ends_at: null,
  ...overrides,
});

function socialSeed() {
  return {
    social_links: [{ user_id: MEMBER, platform: "instagram", external_id: IG_ACTOR }],
    user_roles: [{ user_id: MEMBER, discord_roles: [] }],
    daily_quests: [
      engagementQuest("q-repost", { engagement_kind: "tagged_repost", target_post_id: "our-media-1" }),
      engagementQuest("q-comment-1", { engagement_kind: "comment", target_post_id: "our-media-1" }),
      engagementQuest("q-comment-2", { engagement_kind: "comment", target_post_id: "our-media-2" }),
      engagementQuest("q-repost-draft", {
        engagement_kind: "tagged_repost",
        target_post_id: "our-media-3",
        status: "draft",
      }),
    ],
    giveaway_bonus_actions: [
      { id: "ba-repost", social_platform: "instagram", target_post_id: "our-media-1", engagement_kind: "tagged_repost" },
      { id: "ba-comment", social_platform: "instagram", target_post_id: "our-media-1", engagement_kind: "comment" },
    ],
  };
}

/** A caption mention as the webhook route hands it over after enrichment. */
function enrichedMention(mediaId = "their-media-1") {
  const [event] = parseMetaWebhook({
    object: "instagram",
    entry: [{ changes: [{ field: "mentions", value: { media_id: mediaId } }] }],
  });
  return {
    ...event,
    actorId: IG_ACTOR,
    actorUsername: "jaspertrades",
    text: "Great breakdown from @alphaintelmedia",
    needsEnrichment: false,
  };
}

test("a verified Instagram mention credits the open repost quest and Bonus Action", async () => {
  const admin = fakeAdmin(socialSeed());
  const outcome = await creditEngagement(admin, enrichedMention());

  assert.equal(outcome.userId, MEMBER);
  assert.deepEqual(outcome.questIdsAwarded, ["q-repost"]);
  assert.deepEqual(outcome.bonusActionIdsTicketed, ["ba-repost"]);

  const [submission] = admin.tables.quest_submissions;
  assert.equal(admin.tables.quest_submissions.length, 1);
  assert.equal(submission.quest_id, "q-repost");
  // Earned once per Target Post: keyed on the quest's post, not the member's media.
  assert.equal(submission.occurrence_key, "our-media-1");
  assert.equal(submission.status, "accepted");
  assert.equal(submission.points_awarded, 10);
});

test("a replayed or second mention does not credit the same Target Post twice", async () => {
  const admin = fakeAdmin(socialSeed());
  await creditEngagement(admin, enrichedMention());

  const replay = await creditEngagement(admin, enrichedMention());
  assert.deepEqual(replay.questIdsAwarded, []);

  const anotherPost = await creditEngagement(admin, enrichedMention("their-media-2"));
  assert.deepEqual(anotherPost.questIdsAwarded, []);

  assert.equal(admin.tables.quest_submissions.length, 1);
  assert.equal(admin.tickets.size, 1);
});

test("rebinding a repost quest to a new Target Post reopens it", async () => {
  const admin = fakeAdmin(socialSeed());
  await creditEngagement(admin, enrichedMention());
  admin.tables.daily_quests.find((quest) => quest.id === "q-repost").target_post_id = "our-media-9";

  const outcome = await creditEngagement(admin, enrichedMention("their-media-2"));
  assert.deepEqual(outcome.questIdsAwarded, ["q-repost"]);
  assert.deepEqual(
    admin.tables.quest_submissions.map((row) => row.occurrence_key).sort(),
    ["our-media-1", "our-media-9"],
  );
});

test("an unenriched or unlinked mention credits nothing", async () => {
  const admin = fakeAdmin(socialSeed());
  const [raw] = parseMetaWebhook({
    object: "instagram",
    entry: [{ changes: [{ field: "mentions", value: { media_id: "m-9" } }] }],
  });
  assert.deepEqual((await creditEngagement(admin, raw)).questIdsAwarded, []);

  const stranger = { ...enrichedMention(), actorId: "igsid-unknown" };
  assert.deepEqual((await creditEngagement(admin, stranger)).questIdsAwarded, []);
  assert.equal(admin.tables.quest_submissions.length, 0);
});

test("a comment still credits only the quests bound to the post it was left on", async () => {
  const admin = fakeAdmin(socialSeed());
  const [comment] = parseMetaWebhook({
    object: "instagram",
    entry: [
      {
        changes: [
          {
            field: "comments",
            value: {
              from: { id: IG_ACTOR, username: "jaspertrades" },
              media: { id: "our-media-1" },
              id: "ig-comment-2",
              text: "Solid call",
            },
          },
        ],
      },
    ],
  });

  const outcome = await creditEngagement(admin, comment);
  assert.deepEqual(outcome.questIdsAwarded, ["q-comment-1"]);
  assert.deepEqual(outcome.bonusActionIdsTicketed, ["ba-comment"]);
  assert.equal(admin.tables.quest_submissions[0].occurrence_key, "our-media-1");

  const again = await creditEngagement(admin, comment);
  assert.deepEqual(again.questIdsAwarded, []);
  assert.equal(admin.tables.quest_submissions.length, 1);
});

test("a comment with no post id credits nothing", async () => {
  const admin = fakeAdmin(socialSeed());
  const outcome = await creditEngagement(admin, {
    platform: "instagram",
    kind: "comment",
    targetPostId: null,
    actorId: IG_ACTOR,
    actorUsername: null,
    actorName: null,
    text: "",
    sourceId: "c-1",
    needsEnrichment: false,
    mentionMediaId: null,
  });
  assert.deepEqual(outcome.questIdsAwarded, []);
  assert.deepEqual(outcome.bonusActionIdsTicketed, []);
});
