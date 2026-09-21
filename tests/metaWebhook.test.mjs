import assert from "node:assert/strict";
import test from "node:test";
import { createHmac } from "node:crypto";

import {
  verifyMetaSignature,
  resolveVerificationChallenge,
} from "../lib/server/meta/signature.ts";
import { parseMetaWebhook } from "../lib/server/meta/events.ts";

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
