# Only comments and tagged reposts are machine-verifiable

Members earn points for engaging with Alpha Intel's Facebook and Instagram content, and we
wanted that engagement verified rather than taken on trust. Meta will only confirm two of the
three actions people actually take. We therefore verify comments and tagged reposts through
Meta's webhooks, and treat likes as unverifiable by construction — awarded on the member's word
alone and priced low enough that lying about one is not worth the effort (decided 2026-08-25).

## Why likes and plain shares cannot be verified

These are platform limits, not gaps in our implementation. A future reader should not go looking
for the endpoint we missed:

- **Facebook reactions.** The `reactions` edge states: *"A User or Page can only query their own
  reactions. Other Users' or Pages' reactions are unavailable due to privacy concerns"* and *"For
  reactions on Posts, this edge does not return a Profile except for the current user."*
- **Instagram likes.** No endpoint lists who liked a media object. `like_count` only.
- **Facebook shares.** The `sharedposts` edge returns a post only if our app created it or the
  sharer granted `user_posts` — so it never enumerates the people who shared ours.
- **Instagram comments and caption mentions** *are* delivered, with the commenter's
  Instagram-scoped id and username, via the `comments` and `mentions` webhook fields. This is why
  a share is defined as *"repost and tag us in the caption"* rather than as pressing Share: the
  tagged form is the one Meta will confirm, and it is worth more reach besides.

## Verification only reaches accounts that install our app

Confirmed 2026-08-29, after the question was raised late: a quest can point at any post,
but only posts on assets that have installed our Meta app can ever be verified.

- **Webhooks.** Meta: *"Subscriptions for the object type page will only be valid for Pages
  that have installed the app"* (via `/{page-id}/subscribed_apps`). No install, no events.
- **Reading a third party's comments** needs Page Public Content Access — a restricted
  feature gated behind full App Review plus Business Verification, reviewed strictly and
  aimed at research and media monitoring rather than engagement rewards.
- **Instagram has no third-party path at all.** The Graph API only exposes media belonging
  to the Business account that granted the token.

So `social_verified` is reserved for Alpha Intel's own Page and Instagram account (and, if we
ever build a partner install flow, a partner Page that opts in — which would then need
Advanced Access). A quest on a KOL's or sponsor's post must use `instant`, `auto_check` or
`manual_review`, none of which prove anything about who acted. The admin form has to make
that split obvious, because a `social_verified` quest aimed at someone else's post fails
silently: it simply never credits anybody.

## Considered and rejected: headless scraping

The reaction and liker lists are visible in Meta's own web UI, so a logged-in headless browser
could scrape them. Rejected on 2026-08-25, twice, for reasons that are worth keeping:

- It buys Instagram likes and nothing else. Facebook likes stay unmatched even with a scraper,
  because the reaction dialog exposes public profile URLs while our Social Links hold app-scoped
  ids from webhooks — there is no join between the two.
- Meta's Automated Data Collection Terms prohibit it *"regardless of whether such automated
  access or collection is undertaken while logged-in to a Facebook account"*, and reserve
  enforcement *"at any time… with or without notice"*, up to terminating access to Meta products.
- The Page, the Instagram account and the Meta App share one business identity. An enforcement
  action against the scraped account takes the App with it — killing the comment and repost
  verification that actually works. We would be risking the automated majority to chase the
  manual remainder.
- A long-lived logged-in Instagram session needs a human to clear checkpoints and 2FA challenges,
  so it replaces scheduled manual work with unscheduled manual work.

## Consequences

- Verified Actions carry the large point awards and mint every Raffle Ticket. Honor Actions earn
  trivial points and never mint tickets, which bounds the abuse surface by design rather than by
  policing.
- Quest catalogue design is constrained by this list. Adding a "like our post for 100 points"
  quest would be unsound, and this ADR is the reason.
- If Meta ever exposes per-user like data, this decision should be revisited deliberately rather
  than worked around.
