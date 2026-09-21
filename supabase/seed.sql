-- Seed script for articles table
-- Run this in Supabase SQL Editor to populate sample data

-- Clear existing articles (optional - uncomment if needed)
-- TRUNCATE articles;

INSERT INTO articles (title, content, excerpt, category, author_name, status, created_at, updated_at)
VALUES
  (
    'Bitcoin Surges Past $100K as Institutional Adoption Accelerates',
    'Bitcoin has broken through the $100,000 barrier for the first time in history, marking a significant milestone in cryptocurrency adoption. Major financial institutions including BlackRock and Fidelity have reported record inflows into their Bitcoin ETFs, signaling growing mainstream acceptance of digital assets.

The surge comes amid increasing concerns about inflation and currency devaluation globally. Analysts suggest that Bitcoin''s fixed supply of 21 million coins makes it an attractive hedge against monetary expansion.

"We''re seeing unprecedented institutional demand," said one market analyst. "This isn''t retail-driven FOMO anymore - it''s calculated portfolio allocation by sophisticated investors."',
    'Bitcoin breaks $100K milestone as institutional investors pour billions into cryptocurrency ETFs.',
    'Breaking News',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '2 hours',
    NOW() - INTERVAL '2 hours'
  ),
  (
    'Ethereum Layer 2 Solutions See Record Transaction Volume',
    'Ethereum''s Layer 2 scaling solutions have processed over 10 million transactions in a single day, setting a new record for the ecosystem. Arbitrum, Optimism, and Base have emerged as leading platforms for decentralized applications seeking lower fees and faster confirmations.

The growth in L2 adoption reflects the broader trend of blockchain scalability improvements. Developers are increasingly building on these networks to provide better user experiences while maintaining Ethereum''s security guarantees.

Gas fees on mainnet Ethereum have dropped significantly as more activity migrates to Layer 2 networks, making DeFi and NFT applications more accessible to everyday users.',
    'Layer 2 networks process record transactions as Ethereum ecosystem scales.',
    'Technology',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '1 day'
  ),
  (
    'SEC Approves First Spot Ethereum ETF Applications',
    'The U.S. Securities and Exchange Commission has approved the first wave of spot Ethereum ETF applications, following the success of Bitcoin ETFs earlier this year. Asset managers including Grayscale, BlackRock, and Fidelity are among the first to receive approval.

This regulatory milestone is expected to unlock billions in institutional investment into Ethereum. Market analysts predict significant price appreciation as traditional finance gains easier access to the second-largest cryptocurrency by market cap.

The approval comes after months of deliberation and represents a shift in the SEC''s approach to cryptocurrency regulation.',
    'SEC greenlights spot Ethereum ETFs, opening doors for institutional investment.',
    'Regulation',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days'
  ),
  (
    'DeFi Protocol Launches AI-Powered Trading Strategies',
    'A leading DeFi protocol has introduced artificial intelligence-driven trading strategies, allowing users to automate their investment decisions based on machine learning models. The platform analyzes market trends, on-chain data, and social sentiment to optimize portfolio allocations.

Early users report significant improvements in risk-adjusted returns compared to manual trading. The AI system can execute trades 24/7, taking advantage of opportunities across multiple chains and protocols.

This integration of AI and DeFi represents a new frontier in decentralized finance, potentially democratizing sophisticated trading strategies previously available only to institutional investors.',
    'New DeFi platform combines AI and blockchain for automated trading.',
    'AI',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '4 days',
    NOW() - INTERVAL '4 days'
  ),
  (
    'Solana Ecosystem Expands with New Gaming Partnerships',
    'The Solana blockchain has announced partnerships with several major gaming studios, positioning itself as the go-to platform for blockchain gaming. The high-throughput network can handle thousands of transactions per second, making it ideal for real-time gaming applications.

New games launching on Solana will feature true ownership of in-game assets through NFTs, along with play-to-earn mechanics that reward players with cryptocurrency. The partnerships include both AAA studios and indie developers.

Gaming is seen as a key driver of mainstream blockchain adoption, as it provides compelling use cases beyond speculation and trading.',
    'Solana partners with gaming studios to drive blockchain gaming adoption.',
    'Altcoins',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '5 days'
  ),
  (
    'Central Banks Explore Wholesale CBDC for Cross-Border Payments',
    'A consortium of central banks has completed a successful pilot program for wholesale central bank digital currencies (CBDCs) in cross-border payments. The project demonstrated significant improvements in settlement speed and cost reduction compared to traditional correspondent banking.

Participating countries included Singapore, Switzerland, and France, with transactions settling in seconds rather than days. The pilot used distributed ledger technology while maintaining central bank control over monetary policy.

While retail CBDCs remain controversial, wholesale applications for institutional settlements are gaining traction globally.',
    'Central banks test wholesale CBDCs for faster international settlements.',
    'Regulation',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '6 days',
    NOW() - INTERVAL '6 days'
  ),
  (
    'Web3 Social Platforms Challenge Traditional Social Media',
    'Decentralized social media platforms are gaining momentum as users seek alternatives to centralized networks. New Web3 social applications offer users ownership of their data, content, and social graphs through blockchain technology.

Platforms like Farcaster and Lens Protocol have seen exponential growth in user registrations. These networks allow users to monetize their content directly and take their followers with them if they switch platforms.

The trend reflects growing concerns about data privacy, algorithmic manipulation, and platform censorship on traditional social media.',
    'Web3 social networks gain users seeking data ownership and decentralization.',
    'Web3',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '1 week',
    NOW() - INTERVAL '1 week'
  ),
  (
    'Bitcoin Mining Industry Shifts to Renewable Energy Sources',
    'The Bitcoin mining industry has reached a milestone with over 60% of network hashrate now powered by renewable energy sources. Major mining operations in North America and Northern Europe are leading the transition to sustainable energy.

This shift addresses one of the primary criticisms of Bitcoin - its environmental impact. Mining companies are increasingly locating near hydroelectric, solar, and wind power facilities to reduce costs and carbon footprint.

Some miners are even helping stabilize electrical grids by providing flexible load that can be curtailed during peak demand periods.',
    'Bitcoin mining goes green as majority of hashrate uses renewable energy.',
    'News',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '8 days',
    NOW() - INTERVAL '8 days'
  ),
  (
    'NFT Market Evolves Beyond Digital Art to Real-World Assets',
    'The NFT market is experiencing a transformation as focus shifts from digital collectibles to tokenization of real-world assets. Real estate, luxury goods, and intellectual property rights are increasingly being represented as NFTs on blockchain networks.

This evolution brings greater utility to NFT technology, enabling fractional ownership and easier transfer of traditionally illiquid assets. Several platforms now specialize in real-world asset tokenization with proper legal frameworks.

Industry experts predict this sector could eventually dwarf the digital art market that originally popularized NFTs.',
    'NFTs expand beyond art into real estate and physical asset tokenization.',
    'Trending',
    'Alpha Intel Research',
    'published',
    NOW() - INTERVAL '9 days',
    NOW() - INTERVAL '9 days'
  ),
  (
    'Upcoming Protocol Upgrade Promises Major Scalability Improvements',
    'A highly anticipated protocol upgrade is scheduled for next month, promising to significantly improve transaction throughput and reduce fees. The upgrade introduces new consensus mechanisms and data availability solutions.

Development teams have been testing the changes on testnets for several months, with positive results. The upgrade is expected to enable new use cases that were previously impractical due to cost or speed limitations.

The community is closely watching the rollout, as successful implementation could trigger renewed interest and investment in the ecosystem.',
    'Major blockchain upgrade promises faster transactions and lower fees.',
    'Technology',
    'Alpha Intel Research',
    'draft',
    NOW() - INTERVAL '10 days',
    NOW() - INTERVAL '10 days'
  );

-- =============================================================================
-- Quest + Giveaway fixtures (development / staging QA only)
-- Idempotent: fixed UUIDs with ON CONFLICT DO NOTHING; relative dates keep the
-- giveaway phases (upcoming / active / ended) evergreen. The seed admin is a
-- synthetic auth user — never a real member account.
-- =============================================================================

INSERT INTO auth.users (id, aud, role, email, email_confirmed_at, created_at, updated_at)
VALUES ('f0f0f0f0-0000-4000-8000-0000000000ad', 'authenticated', 'authenticated',
        'seed-admin@alpha-intel.local', now(), now(), now())
ON CONFLICT (id) DO NOTHING;

-- Daily Quests: one Instant, one Reviewed, plus a Bonus (one-shot) quest.
-- Raids. Proof mode follows what a member can actually produce on a phone:
--   * a repost is a post, so it has a copyable link  -> auto_check on the link
--   * a comment has no shareable permalink in the Instagram or Facebook mobile
--     apps, so it cannot be link-verified at all     -> honour, pending the Meta
--     webhook, which is the only thing that can confirm a comment. See ADR 0003.
INSERT INTO public.daily_quests (id, title, description, instructions, action_url, points, quest_type, eligibility, proof_mode, proof_type, proof_label, auto_check_config, category, icon, status, starts_at, ends_at, sort_order)
VALUES
  ('a1a1a1a1-0001-4000-8000-000000000001', 'Like today''s Instagram post', 'Tap like on our latest post.', 'Open the post, hit like, then come back and claim.', 'https://www.instagram.com/', 5, 'daily', 'verified_discord', 'instant', NULL, NULL, '{}'::jsonb, 'Instagram', '❤️', 'published', NULL, NULL, 0),
  ('a1a1a1a1-0002-4000-8000-000000000002', 'Comment on today''s Instagram post', 'Leave a real comment on our latest post.', 'Instagram has no link to a comment, so this one runs on trust — we spot-check.', 'https://www.instagram.com/', 15, 'daily', 'verified_discord', 'instant', NULL, NULL, '{}'::jsonb, 'Instagram', '💬', 'published', NULL, NULL, 1),
  ('a1a1a1a1-0003-4000-8000-000000000003', 'Comment on our Facebook post', 'Add a comment to today''s Facebook post.', 'Same as Instagram — no comment link on mobile, so we spot-check.', 'https://www.facebook.com/', 15, 'daily', 'verified_discord', 'instant', NULL, NULL, '{}'::jsonb, 'Facebook', '💬', 'published', NULL, NULL, 2),
  ('a1a1a1a1-0004-4000-8000-000000000004', 'Repost our X post', 'Repost today''s update on X.', 'Repost, open your repost, then Share → Copy link and paste it here.', 'https://x.com/', 25, 'daily', 'verified_discord', 'auto_check', 'url', 'Link to your repost', '{"hosts": ["x.com", "twitter.com"]}'::jsonb, 'X', '🔁', 'published', NULL, NULL, 3),
  ('a1a1a1a1-0005-4000-8000-000000000005', 'Repost and tag us on Instagram', 'Share our post to your feed and tag @alphaintel in the caption.', 'A repost is a post, so it has a link: open yours, Share → Copy link, paste it here.', 'https://www.instagram.com/', 50, 'one_time', 'verified_discord', 'auto_check', 'url', 'Link to your repost', '{"hosts": ["instagram.com"]}'::jsonb, 'Instagram', '📣', 'published', now() - interval '7 days', now() + interval '30 days', 4)
ON CONFLICT (id) DO NOTHING;

-- A redeemable reward with limited stock.
INSERT INTO public.quest_rewards (id, title, description, point_cost, stock_quantity, fulfillment_instructions, status, sort_order)
VALUES ('b2b2b2b2-0001-4000-8000-000000000001', 'Alpha Intel cap', 'Community merch, shipped within the Philippines.', 150, 5, 'DM an admin with your size and address.', 'published', 0)
ON CONFLICT (id) DO NOTHING;

-- Giveaways: one per phase. Streak milestones ship in the migration itself.
INSERT INTO public.giveaways (id, title, slug, description, rules, eligibility_copy, claim_instructions, status, starts_at, ends_at, created_by)
VALUES
  ('c3c3c3c3-0001-4000-8000-000000000001', 'Upcoming: Trading Journal Bundle', 'upcoming-trading-journal-bundle', 'A premium journal bundle for disciplined traders.', 'One entry per verified member.', 'Verified Discord members only.', 'DM an admin to arrange delivery.', 'published', now() + interval '3 days', now() + interval '10 days', 'f0f0f0f0-0000-4000-8000-0000000000ad'),
  ('c3c3c3c3-0002-4000-8000-000000000002', 'Active: $50 Exchange Credit', 'active-50-exchange-credit', 'Fifty dollars of exchange credit for one winner.', 'Complete every task; proof is reviewed.', 'Verified Discord members only.', 'Credit is transferred to your linked exchange account.', 'published', now() - interval '3 days', now() + interval '4 days', 'f0f0f0f0-0000-4000-8000-0000000000ad'),
  ('c3c3c3c3-0003-4000-8000-000000000003', 'Ended: Hardware Wallet', 'ended-hardware-wallet', 'A hardware wallet for one lucky member.', 'Winners drawn after close.', 'Verified Discord members only.', 'Ships after address confirmation.', 'published', now() - interval '14 days', now() - interval '2 days', 'f0f0f0f0-0000-4000-8000-0000000000ad')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.giveaway_prizes (id, giveaway_id, title, description, quantity, sort_order)
VALUES
  ('d4d4d4d4-0001-4000-8000-000000000001', 'c3c3c3c3-0001-4000-8000-000000000001', 'Journal bundle', 'Notebook, templates, and stickers.', 2, 0),
  ('d4d4d4d4-0002-4000-8000-000000000002', 'c3c3c3c3-0002-4000-8000-000000000002', '$50 credit', 'Exchange credit voucher.', 1, 0),
  ('d4d4d4d4-0003-4000-8000-000000000003', 'c3c3c3c3-0003-4000-8000-000000000003', 'Hardware wallet', 'Entry-level hardware wallet.', 1, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.giveaway_tasks (id, giveaway_id, title, instructions, action_url, proof_label, requires_review, sort_order)
VALUES
  ('e5e5e5e5-0001-4000-8000-000000000001', 'c3c3c3c3-0001-4000-8000-000000000001', 'Follow the announcements channel', 'Confirm you follow #announcements.', NULL, NULL, false, 0),
  ('e5e5e5e5-0002-4000-8000-000000000002', 'c3c3c3c3-0002-4000-8000-000000000002', 'Share the giveaway post', 'Repost and paste the public link.', 'https://www.facebook.com/', 'Public post URL', true, 0),
  ('e5e5e5e5-0003-4000-8000-000000000003', 'c3c3c3c3-0002-4000-8000-000000000002', 'Confirm your exchange account', 'Tick to confirm you hold a linked account.', NULL, NULL, false, 1),
  ('e5e5e5e5-0004-4000-8000-000000000004', 'c3c3c3c3-0003-4000-8000-000000000003', 'Join the Discord server', 'Confirm membership.', NULL, NULL, false, 0)
ON CONFLICT (id) DO NOTHING;
