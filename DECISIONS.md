# MEKKO decision log
2026-11-11 — Founder-confirmed planning sections:
1. Positioning: discover creativity + lifestyle, Slovenia first; Revelie separate.
2. Accounts: visitor preview then sign-in for details; all creator types supported; personal account + organizer mode; multiple spaces, initially unrestricted free; creator profile info.
3. Events: one-off, multi-session, recurring, online, private; native/external booking, free/paid/ticket categories/manual private payments, capacity/waitlist/deadlines/group bookings, map/reminders/messages/materials, standard cancellation templates, user list+calendar.
4. Ideas: photo/description, PDF and external guide; all users can post; free/paid, save/library; comments/likes/customer photos/reviews; recorded video courses; future native physical shop; personalized ideas.
5. Spaces: community, studio, association, solo creator; membership, private groups, community feed, events; studio staffing, scheduling, attendance, financial view, passes, courses; open/closed memberships; owner + admins; free spaces first, member/non-member content access.
6. Monetization: variable commission (exact TBD) paid by organizer + future premium features; free posting limited by quantity; paid community dues later; manual + online checkout; acquisition first then monetize stronger.
7. UX: playful creative, social-feed-style discovery, four main tabs; mobile-first visitor and desktop-optimized organizer; personalization interests/saves/location; light mode; separate organizer workspace; Slovene first.
8. Comms/trust: email contact and direct DM; TWO header icons (messages and notifications); transactional notices; user-to-user messaging; report/block/moderate/spam defenses/verify organizers; profile privacy controls; marketing opt-in.
9. Admin: users/organizers/events/sales/revenue/issues; suspend, roles, deletion, risk-based moderation; variable pricing/quotas/categories/promo/flags; transaction/refund/export/fraud visibility; support email+tickets; hybrid editorial recommendations; extensible admin roles.
10. Build mode: Claude Code; MVP as soon as practical; email + Google authentication.

## Clarifications / apparent conflicts resolved
- Section 2 said spaces limited; Section 5 superseded: free multiple spaces initially, restrict later.
- Earlier communities envisioned fees; Section 6 superseded: paid membership dues later.
- Earlier one combined comms icon superseded by Section 8: two icons.
- Profile discovery no follower/review system yet, but idea ratings/reviews confirmed.
- Section 4 said no physical shop until later; full native checkout is FUTURE design, not launch scope.
- Section 2 says organizer mode; Section 7 specified separate organizer dashboard, not a separate account.

## Still requires founder decision / validation
- Commission % and if processor fee is separately allocated; exact pricing tiers and post quotas.
- Formal MVP scope and launch gates for waitlists, comments, courses and chat.
- Legal seller eligibility, KYC, invoicing, taxes, EU consumer obligations, payouts.
- Public SEO previews vs user requirement to gate event/content detail pages.
- How free social posting quota applies to community posts vs published ideas/events.
- What happens to external booking listings when platform commission model expands.
- User approval of design system / logos / typography / colors.

## 2026-11-11 — M0 engineering decisions (proposed by Claude Code, pending founder review)
- Stack pinned: Next.js 16.4 (App Router, Cache Components), React 19.3, TypeScript 5.9, Tailwind 4.3, pnpm 10.28, Node ≥ 22, Vitest 5, Playwright 1.63 + axe-core.
- shadcn/ui registry unreachable from build environment; M0 uses small hand-written primitives in the same style. Recommend adopting shadcn/Radix for forms/dialogs in M1.
- Events, tickets, bookings and payouts always belong to a space; organizer mode auto-creates a `solo_creator` space (docs/M0_REVIEW.md #5).
- Series bookings use `bookings.occurrence_id = NULL`; recurring events book per occurrence (docs/DOMAIN_MODEL.md).
- Prototype screens live under `/prototip/*`, are `noindex` and always show a demo banner; unimplemented actions explain themselves instead of being dead buttons.
- Proposed defaults for spec contradictions are listed in docs/M0_REVIEW.md §2; items marked APPROVAL are NOT confirmed.
- First-pass branding (coral/cream palette, Bricolage Grotesque + Figtree) is a placeholder, not approved.

## 2026-11-11 — Founder decisions on M0 review (docs/M0_REVIEW.md §2) — CONFIRMED
1. Event previews: public, indexable preview (title, cover, date/time, city, organizer, price range, category, availability). Exact address, online link, full description, materials, organizer contact and booking require login.
2. Posting quota: counts published events + published ideas (not community posts, not drafts), per account and per space; initially unlimited, admin-configurable later; never charged/unpublished retroactively.
3. External registration: allowed, clearly labelled "Zunanja prijava" with leaving-Mekko notice; counts toward quota; no hidden ranking penalty; outbound clicks tracked.
4. Manual/off-platform payment: booking `pending_payment` until organizer confirms; Mekko never shows "plačano"; no commission on manual payments in MVP.
6. DMs (M3): progressive — first contact only to organizers or people sharing a booking/membership, open to all after account age/verification; with rate limits, report and block.
7. Community membership: no pricing section until paid dues exist; only "Pridruži se" / "Zaprosi za članstvo".
9. Blocked/suspended users: existing bookings stay valid; block disables DMs/comments between the pair; organizer safety removal = full refund; suspended users cannot book; existing bookings flagged for admin review.
10. Sales (paid tickets, paid ideas): only after legal review (KYC, invoicing, VAT, consumer rights); until then free events/ideas and manual-payment events only; afterwards verified sellers only.

Infrastructure (approved):
- Create Supabase dev project in EU (Frankfurt), development only, no real data.
- Connect Vercel for preview deployments only; no production.
- Auth M1: email first; Google OAuth added when founder provides client credentials.
- Email provider: Resend. Domain: mekko.eu (registered at Domenca).

Design:
- Overall visual direction approved (cream background, coral actions, rounded cards, Bricolage Grotesque + Figtree).
- Old logo (two overlapping circles) rejected: looked like the Mastercard logo. Replaced with a creative hand-drawn "m" mark with a curled thread tail and a sun sparkle (`src/components/logo.tsx`), pending founder confirmation.

## 2026-11-11 — M1 engineering decisions (Claude Code; inside confirmed scope)
- Login = email one-time 6-digit code (Supabase OTP) instead of magic links: works across devices/in-app browsers and needs no redirect allow-list. Google sign-in added when OAuth credentials exist (flag `google_auth_enabled`).
- Profile visibility default = "members" (signed-in users only). Email, purchases and bookings are never part of a profile. Approximate city is stored only with an explicit `approx_location` consent; consents are an append-only log. Marketing email is opt-in, off by default.
- Team membership requires the invitee to accept (no one is added to a space without consent). Owner invites admins; admins invite staff; only the owner changes roles. Exactly one active owner per space (DB-enforced).
- Anti-abuse guard: max 20 owned spaces per user (changeable; spaces remain free and otherwise unrestricted as decided).
- Non-staff see 404 for /admin and for spaces they don't belong to (existence is not revealed).
- Suspended accounts are redirected to /racun-omejen and lose all write/organizer powers via RLS (`is_active_user()`), existing records stay intact (consistent with founder decision #9).
- GDPR export/deletion: request intake + admin workflow with audit in M1; fulfilment manual until an export job is built.
- Cloud dev project `mekko-dev` (Supabase, eu-central-1) created on founder approval. Vercel previews pending until the dev DB is migrated and auth email is configured.

## 2026-11-14 — Login with e-mail + password (founder request)
- Founder asked for no e-mail codes ("kot mora biti"). Login/registration now use e-mail + password (min 8 chars) via Supabase; the 6-digit e-mail code flow is removed.
- E-mail confirmation is OFF for now (requires founder toggle in Supabase: Authentication → Providers → Email → "Confirm email" off). Trade-off accepted: addresses are not verified until an e-mail provider (Resend + mekko.eu DNS) is set up; then confirmation and "forgot password" will be added.
- Production (https://mekko-movella.vercel.app) now runs the real app on the dev database `mekko-dev`, public, noindex. A separate production database is required before a real public launch.

## 2026-11-14 — M2 (founder: "naj gre zares", with test data)
- App opens on Odkrivanje; prototype archived at /prototip (unlinked, noindex).
- Free bookings only; organizer can message attendees and cancel events; in-app notifications instead of e-mail until Resend exists.
- Test content (4 spaces, 8 events) is seeded into mekko-dev and labelled "Testni dogodek/prostor" in the UI (CLAUDE.md: label demo data clearly).

## 2026-11-14 — M3a: messages, blocking, reports, organizer verification (founder: "pojdi naprej")
Built inside confirmed decisions #6 (progressive DMs) and #9 (blocking). Paid tickets / Stripe remain blocked by decision #10 (legal review first).
- 1:1 conversations only (no group chats). Header has a separate messages icon with an unread-conversation count (PRODUCT_SPEC §2).
- First contact allowed: to anyone who organizes (owner/admin/staff of a space); organizer → people who booked their events; between members of the same space; and from accounts older than **7 days** to anyone whose profile they can see. **PROVISIONAL — founder to confirm the 7-day threshold** (`public.dm_open_after()`). Replies in an existing conversation are always allowed unless blocked or suspended.
- "Piši organizatorju" goes to the space owner. Test (demo) spaces cannot be messaged.
- Rate limits: 30 messages / 10 min, 10 new conversations / 24 h, 20 reports / 24 h per account.
- Blocking stops messages in both directions; the blocked person is not told who blocked them; bookings stay valid.
- Reports on people, messages, events and spaces go to a moderator queue (/admin/prijave). Moderators can read a private message only after it has been reported. Removing a message deletes its text (the original is kept only in the audit log as evidence). All moderation is audited.
- Organizer verification: the owner requests it, an admin (not a moderator) approves or rejects with a mandatory note; the owner gets a notification. Verified spaces show a badge.
- Not in M3a: e-mail notifications for new messages (needs Resend), real-time updates (page refresh only), attachments, support ticket intake (next slice).

## 2026-11-16 — M3b: events with manual payment to the organizer (founder: "gremo naprej")
Built inside confirmed decisions #4 (manual payment, organizer confirms, no commission) and #10 (no online sales before legal review).
- Organizer chooses "Brezplačno" or "Plačilo organizatorju" with a price per person (0,50–1000 €) and payment instructions (e.g. IBAN or cash on site). Only for registration through Mekko, not for external links.
- Guests see the price; payment instructions are visible to signed-in users only.
- A booking reserves the seat immediately (counts toward capacity) and is shown as "Čaka plačilo". The amount (price × people) is snapshotted at booking time.
- The organizer (staff or higher) either confirms receipt ("Potrdi prejem plačila") or releases the seat with a reason the visitor sees. Mekko never marks anything as paid on its own; the visitor sees "Organizator je potrdil prejem plačila".
- Price and payment instructions are locked once the event is published.
- Organizer overview shows the total of payments they confirmed and the total still awaited, labelled as manual payments (real data only, no processing by Mekko).
- **Open for founder / legal:** no automatic deadline that releases unpaid seats (organizer releases manually); invoices, VAT and refunds are the organizer's responsibility and are stated as such in the UI.
- Bug fixed on the way: the event form lost session dates and radio/checkbox choices after a failed submit (a paid event could silently be saved as free). Choices are now submitted from component state.

## 2026-11-16 — Payment deadline option (founder: "ročno zaenkrat, a naj ima možnost tudi avtomatično")
- Default stays manual release. Organizer may optionally choose a payment deadline: 1, 2, 3 or 7 days after booking (never later than the start of the booked session). Overdue unpaid reservations are released automatically (pg_cron every 10 min, and immediately when someone else tries to book that event); the visitor is notified.
- The deadline is shown on the event page, in the booking confirmation and in the organizer's attendee list, and is locked after publishing together with price and instructions.

## 2026-11-16 — Organizer legal status (marketplace information duty)
Founder asked to check whether "the organizer handles invoices, VAT and refunds" is enough. Research summary (not legal advice; lawyer review still required before a real launch, decision #10):
- 14-day withdrawal right likely does not apply to dated leisure workshops (Directive 2011/83/EU art. 16(l); CJEU C-96/21). Organizer cancellation policies remain.
- Mekko never holds money → no payment-services licence needed for manual payments.
- Missing until now: as an online marketplace (ZVPot-1 / Omnibus 2019/2161) Mekko must show whether the provider is a trader and, if not, that consumer rights do not apply; trader identity + contact should be available (also DSA trader traceability — small-platform exemption unclear).
Built:
- Space setting "Pravni status organizatorja": Podjetje · s.p. · Društvo/zavod · **ODD (osebno dopolnilno delo)** (founder addition) · Zasebnik. Non-private forms require name, address and customer e-mail; company/s.p. also a registration number.
- Status is public; provider details are shown to signed-in users (booking requires sign-in). Private organizers show a notice that consumer rights do not apply and that Mekko is not a party to the agreement. **Wording pending lawyer review.**
- Paid (manual-payment) events cannot be published without a legal status; free events show "status ni naveden" until filled.
- Still missing before real launch: Terms of use + privacy policy pages (to draft), lawyer review of the notices.

## 2026-11-16 — Zavod + organizer responsibility (founder request)
- "Zavod" is its own legal form (separate from "Društvo").
- Organizer-facing notice (space legal settings + paid-event form): Mekko is only the platform; having a registered activity where required, invoicing, fiscal cash rules (FURS), taxes/VAT and refunds are the organizer's responsibility, not Mekko's.
- Saving the legal status requires ticking an acknowledgement; time and person are stored (`spaces.legal_ack_at/by`). Wording pending lawyer review; the same principle goes into the Terms of use draft.

## 2026-11-16 — Odkrivanje: Dogodki | Ideje, new categories, quick filters (founder choice "Kombinacija")
- Odkrivanje has two tabs, Dogodki and Ideje, with the same search, categories and quick filters (ideas tab shows "Ideje prihajajo kmalu" until ideas exist).
- Categories (shared by events and ideas): Umetnost in risanje · Keramika in kiparstvo · Ročna dela in tekstil · Dom, deko in rastline · Kulinarika · Gibanje in dobro počutje · Glasba in ples · Foto in digitalno · Pisanje in jezik. Old narrower categories were merged; existing events and user interests were remapped.
- Quick filters: Za začetnike · Online · Za otroke · Ta vikend (Saturday–Sunday, Ljubljana time). "Za začetnike" and "Za otroke" are event attributes set by the organizer (two checkboxes); "Otroci in družina" is no longer a category.

## 2026-11-16 — Ideas, first slice (founder: "nadaljuj")
- Anyone signed in can publish a free idea: title, short description, category (same 9 as events), step-by-step instructions, materials, time needed, optional https link, "Za začetnike" / "Za otroke" and a card colour. Published immediately (no pre-moderation, decision: risk-based moderation).
- Guests see the preview (title, summary, author, time); instructions, materials and link need sign-in — same rule as event details.
- Authors can delete their ideas; users can save ideas (Moj Mekko → Shranjeno). Ideas can be reported; moderators can hide an idea with a reason (audited, author notified, author still sees it marked "Skrita").
- Not yet: photos and PDF attachments (need Storage with type/size validation), editing, comments/likes/reviews, paid ideas (after legal review).

## 2026-11-16 — Five visitor tabs (founder change)
- Founder: four tabs looked too sparse; Sporočila becomes the 4th tab: Odkrivanje · Moje aktivnosti · Ustvari · Sporočila · Moj Mekko. This replaces the earlier confirmed "exactly four tabs" and "TWO header icons" items (PRODUCT_SPEC §2/§7 and CLAUDE.md updated).
- To avoid duplicated navigation the header messages icon is removed; the header keeps only the notifications bell. The unread-conversation count is shown on the Sporočila tab.

## 2026-11-17 — Photos for events and ideas
- One optional photo per event and per idea. Stored in the public Supabase Storage bucket `covers` (event/idea images are public content, not paid assets). Bucket enforces JPEG/PNG/WebP and max 5 MB; the server action also checks the file signature (a renamed text file is rejected). Users can upload only into their own folder (`<user id>/…`, RLS on storage.objects).
- Phones send large photos, so the browser downscales to max 1600 px (JPEG 85 %) before upload. Photos replace the colour shapes on cards and detail pages; without a photo the colour placeholder stays. Alt text: "Fotografija dogodka/ideje <naslov>".
- Not yet: changing/removing a photo after publishing (no edit forms yet), multiple photos/gallery, PDF attachments for ideas, automatic removal of orphaned files. A moderated (hidden) idea's photo URL stays reachable if someone already has the link.
- Local dev now starts Supabase Storage (`pnpm db:start` no longer excludes storage-api).

## 2026-11-17 — Editing after publishing
- Authors edit their ideas (all fields, replace/remove photo). Only the author; others get 404 on the editor.
- Space admins edit published events: title, descriptions, category, city/address or online link, external link, capacity, max per booking, materials, audience flags, photo, card colour.
- Not editable after publishing (people booked under them): sessions/dates, price and payment terms, registration mode, cancellation policy, online/offline. Changing dates will be its own slice (needs attendee notification and possibly rebooking).
- Capacity can never be set below the seats already booked on any session (DB trigger `guard_event_capacity`).
- A changed address/city or online link automatically notifies everyone who booked.
- Replaced photos are removed from storage when they are in the editor's own folder.

## 2026-11-17 — Founder request: "Ustvarjalni feed" (mini Instagram) — PROPOSED, awaiting answers
- Founder wants a simplified Instagram-style feed for one's own creations: post, like, comment, share with friends, message them; the feed should take the current Sporočila tab position.
- This changes two confirmed items (PRODUCT_SPEC §2 "not a general infinite social network"; "no follower system yet"). Added to MVP_ROADMAP as M4b with open questions; nothing built until the founder answers them.

## 2026-11-17 — Ustvarjalni feed: founder answers (CONFIRMED, replaces the "PROPOSED" entry above)
1. Connections: **follow like Instagram** — follow anyone without approval; private profiles (visibility "private") must approve followers.
2. Visibility: **posts visible to all signed-in users by default**; per post the author may choose "samo sledilci". Guests see no feed.
3. **No recognisable children** in photos — only creations and adults. Posting requires confirming this; moderators hide violating posts.
4. Feed posts **do not count** toward the free posting quota; anti-spam limits instead (20 posts/day, 60 comments/hour).
Consequences: PRODUCT_SPEC §2 "not a general infinite social network" and "no follower system yet" are superseded for the feed. The bottom tab Sporočila becomes the feed tab; messages move back to an icon in the header (next to notifications).

## 2026-11-17 — Ustvarjalni feed built (first slice)
- Bottom tab **Feed** (Sledim | Navdih); messages are again a header icon next to notifications.
- Post = 1–5 photos (browser-resized, signature-checked) + optional caption, visibility "vsi prijavljeni" or "samo sledilci", optional link to an idea/event ("Si naredil/-a po tej ideji? Pokaži v feedu"). Posting requires confirming there are no recognisable children.
- Follow like Instagram; private profiles approve requests (Moj Mekko → Prošnje za sledenje). Blocking hides posts both ways and ends follows.
- Likes, comments (author, post author or moderator can remove), share a post to someone you follow via private message (normal messaging rules apply).
- Profile page /u/<handle> with counts and photo grid. Reports cover posts and comments; moderators hide posts / remove comments (audited, author notified).
- Limits: 20 posts/day, 60 comments/hour, 200 new follows/day.
- Known limitations: no notifications yet for likes/comments/new followers; feed shows the latest 20 (no infinite scroll yet); no hashtags/search in the feed; photos of followers-only posts are stored in the public bucket under unguessable names (not linked anywhere public) — move to signed URLs if stricter privacy is needed; no test posts in the seed (needs real photos).

## 2026-11-18 — Terms of use + privacy policy (DRAFT for lawyer review)
- Pages /pogoji and /zasebnost (Slovene), visibly marked "Osnutek v pregledu pri pravniku", version `TERMS_VERSION` in src/lib/legal.ts.
- Content reflects what is built: Mekko as intermediary (not a party to organizer–visitor contracts), manual payments not processed by Mekko, organizer responsibility (registration, invoices, fiscal cash, taxes/VAT, refunds), content rules incl. no recognisable children, moderation + appeal by e-mail, processors (Supabase EU, Vercel, Resend later), retention, essential cookies only (so no cookie banner), GDPR rights + Informacijski pooblaščenec.
- New users accept during onboarding; existing users are sent to /pogoji-potrditev until they accept the current version. Stored as profiles.terms_version / terms_accepted_at.
- **Open (founder):** operator legal name, address and registration number (placeholders in src/lib/legal.ts); minimum age (draft: 15, Slovenian age of digital consent — to confirm); retention periods (draft: account data until deletion, 30 days after deletion, moderation logs 2 years); support e-mail podpora@mekko.eu must exist.
- Bug fixed on the way: the onboarding form forgot the location/marketing/interest choices after a failed submit.

## 2026-11-18 — Feed: notifications, people search, older posts (founder: skip e-mails for now, build features)
- In-app notifications: new like (at most one per person+post per day, never for own posts), new comment, new follower, follow request, accepted request. No e-mail/push yet.
- People search (/feed/iskanje) by name or handle, min. 2 characters; blocked pairs never appear; private profiles appear (following needs approval). Returns only name + handle.
- Feed shows 20 posts per page with "Naloži starejše objave".
- E-mails (Resend + mekko.eu DNS) postponed by founder; password reset therefore still missing.

## 2026-11-18 — Ideas: likes, comments/questions, star ratings
- Signed-in users like an idea, rate it 1–5 stars (one rating per person, changeable; not one's own idea) and comment/ask questions. The author's replies are marked "avtor".
- Guests see only the like/comment counts and the average rating (no identities, no comment text). Cards show ★ average (count) and ♥ count.
- The author gets an in-app notification for a like (deduped per day), a first rating and every comment. Blocks prevent interaction. Comments: 60/hour shared with feed comments; removable by the commenter, the idea author and moderators (audited); reportable ("idea_comment" in the moderation queue).
- Not yet: written reviews separate from comments, "made it" photos linked from the idea page (use the feed post link), sorting ideas by rating.

## 2026-11-18 — Sessions, waitlist, communities, reminders (founder: "nardi use 4 in pol objavi")
- **Session changes (organizer → Dogodek → Termini):** move a future session, cancel one session (reason required) or add a session. Default confirmed by founder ("use"): when a session moves, **bookings stay valid**; bookers get a notification with the new time and may cancel themselves on the event page. Cancelling a session cancels its bookings and notifies them.
- **Waitlist:** when a session (or whole course) is full, signed-in visitors join a waitlist (1–max persons). When a spot frees up (cancellation or larger capacity) the oldest 5 waiting people get a notification "Sprostilo se je mesto"; they must book themselves (**no automatic booking**, first come first served). Re-notified at most every 12 h. Booking removes the person from the waitlist.
- **Communities / membership:** spaces choose Brez članstva / Odprto / S potrditvijo (Organizator → Člani). Visitors join on the space page; requests notify the owner, admins accept/decline/remove. Public shows only the member count; the member list is visible only to the space team.
- **Members-only events:** an event can be "Samo za člane prostora" (only when membership is on). RLS hides it from non-members everywhere (discovery, space page, direct link) and booking is refused for non-members.
- **Announcements:** space team posts "Obvestila za člane" (max 20/day); members get an in-app notification and see them on the space page.
- **Reminders:** an in-app reminder "Jutri: …" about 24 h before each booked session (pg_cron every 15 min, sent once per booking+session). E-mail reminders come with Resend later.
- Not yet: e-mail/push for these, member-only chat/forum, waitlist position number, automatic booking from the waitlist, recurring-series editing in bulk.

## 2026-11-19 — Studio tools (M5 part 2, no new business decisions)
- **Koledar** (Organizator → Koledar): all sessions of the space by month, with bookings/capacity, cancelled sessions struck through, link to attendance.
- **Prisotnost:** the space team (staff and up) marks each booking present/absent per session, from 12 h before the start. Stored in `attendance`; visible only to the team (attendees do not see it). Whole-course bookings are marked per session.
- **Izvoz CSV:** attendee list per event (session, name, handle, persons, note, payment state, amount, attendance) for the team only; `;` separator + BOM for Slovene Excel; cells that could run as formulas are neutralised. Contains personal data — organizers are controllers for what they download (to mention in the organizer terms).
- **Plačila:** overview of manual payments from real bookings only (confirmed total and this month, awaiting, overdue, per event). Mekko does not process money; no fabricated figures.
- Not yet: passes/cards (needs pricing decisions), recorded courses (needs paid-content decision), staff-specific permissions beyond staff/admin/owner, export of all events at once.

## 2026-11-20 — Whole-app phone review
- New regression test `e2e/phone/all-pages.spec.ts`: one account visits every real page (visitor, organizer, admin, guest — 52 pages) at 320/375/390/430 px and desktop, checking horizontal overflow and serious/critical WCAG issues; `AUDIT_SHOTS=<dir>` saves screenshots for visual review.
- Result: no overflow and no serious a11y issues. Visual fixes: Feed header was cramped at 320 px (search is an icon on phones), attendee count now reads "2 osebi od 3 mest", calendar dates no longer capitalise month names.

## 2026-11-23 — Odkrivanje: faster and paged
- Seat counts for all discovery cards come from one call (`seats_taken_many`, aggregate counts only, members-only events hidden from outsiders) instead of one call per card.
- Events and ideas show 24 at a time with "Pokaži več" (URL keeps the total, e.g. `?vec=48`, together with search and filters; at most 192). Ordinary search still covers everything (no personalization filter).

## 2026-11-23 — Founder decisions: passes, courses, payments (CONFIRMED)
Founder answers: "Organizator sam / Ročno ali pa poveže svoj Stripe… nič ne gre skozi mene! / Obisk se vrne oz. denar rabijo vrniti na svoj način, to je njihova skrb / Zapadejo in organizator lahko podaljša / [tečaji] naj bodo plačljivi (IBAN podatki, potrdi organizator oz. ima povezan svoj Stripe) / YouTube / Ne bi zaenkrat provizije".
1. **Passes (karte):** the organizer defines visits, price and validity. Payment is manual (organizer's instructions) or the organizer's own payment link. A cancelled session returns the visit to the pass; any money refund is between organizer and buyer. Unused visits expire; the organizer may extend.
2. **Recorded courses:** may be paid; same payment model (instructions/IBAN or organizer's own link, organizer confirms → access). Videos are YouTube links (unlisted), not hosted by Mekko.
3. **No Mekko commission** for now. **No money through Mekko.**
- Interpretation (flagged to founder): "poveže svoj Stripe" is implemented as the organizer pasting their own **Stripe Payment Link** (or any https checkout link). Mekko only shows the link; the organizer confirms receipt manually. Automatic confirmation would require Mekko to become a Stripe Connect platform — a separate legal/compliance step, not done.

## 2026-11-23 — Passes built (M7a)
- Organizer → Karte: create pass types (name, visits 1–100, price, validity 7–730 days, payment instructions, optional https payment link; legal status required), hide/show, confirm payment ("Plačilo prejeto – aktiviraj"), cancel with reason (future pass bookings are cancelled), extend validity.
- Space page: "Karte" with "Kupi karto" → shows the organizer's payment details/link; Moj Mekko → Moje karte shows status, visits left, expiry.
- Events: "Prijava s karto" for one-off/drop-in events (not whole courses). Booking with a pass skips payment, respects capacity, expiry (session must start before valid_until) and remaining visits. Visits are counted from confirmed bookings, so cancellations (by the visitor or a cancelled session) return them automatically.
- Paid events can also show the organizer's own payment link.
- Payments overview includes pass sales; attendee list and CSV mark pass bookings "Karta".

## 2026-11-24 — Recorded courses built (M7b)
- Organizer → Tečaji: create a course (free or paid; paid needs legal status, payment instructions, optional own payment link), add lessons as YouTube links (any YouTube URL form; only the 11-char id is stored), reorder/remove lessons, mark lessons as free preview, publish/hide (publishing needs ≥1 lesson with video). Buyers awaiting payment: "Plačilo prejeto – odkleni" or cancel with reason; learners list with progress.
- Public course page /tecaji/<slug>: outline (titles) for everyone, free preview lessons playable by everyone, other lessons and notes only after the organizer confirms payment (free courses open immediately). Player uses youtube-nocookie.com. Learners mark lessons done; Moj Mekko → Moji tečaji shows progress.
- Courses appear on the space page and under Ustvari → Posnet tečaj. Payments overview counts course sales with passes.
- **Known limitation (call-out vs. roadmap "video assets secured"):** YouTube videos are protected only by Mekko hiding the video id from non-buyers. Anyone who has bought the course can copy the YouTube link and share it; "unlisted" videos are not private. Founder chose YouTube; real protection would need private hosting with signed URLs (cost) — open for a later decision.
- Migration has no row deletes (Supabase asks for a confirmation the founder never receives): removed lessons get `removed_at`, undone progress `done = false`.
- Not yet: courses in Odkrivanje (the confirmed tabs are Dogodki | Ideje — adding a "Tečaji" tab needs a founder decision), course reviews, certificates, PDF attachments.

## 2026-11-25 — Courses: reports, moderation, lesson editing
- Signed-in users (not the course team) can report a course ("Prijavi tečaj"); reports appear in Admin → Prijave vsebin with "Skrij tečaj". Hiding is audited, stores the reason and notifies the space owner; the organizer sees the reason and cannot re-publish (only moderators can restore).
- Organizers can edit an existing lesson (title, YouTube link, notes, free preview).

## 2026-11-26 — Self-service data export (GDPR)
- Moj Mekko → Moji podatki → "Prenesi moje podatke" downloads a JSON file with the person's own data: profile, e-mail, interests, consents, bookings (incl. notes and attendance), waitlist, saved items, passes, courses and lessons done, space memberships, ideas, comments, likes/ratings, posts (photo paths), followers/following and blocks (handles only), messages they sent (recipient handle), reports they made, notifications, data requests.
- Other people appear only by handle where needed; no other person's e-mail or private content. Each export is written to the audit log; at most 5 exports per hour.
- The request to the team stays available ("Oddaj zahtevo ekipi"); account deletion is still handled by the team within 30 days.
- Privacy policy draft already promises access/portability; no change to its wording needed (to confirm with the lawyer review).

## 2026-11-27 — Founder: merge to main, admin tools, testers, courses
- All work merged into `main` (anakregar9-collab/mekko#3); work continues on branch `m9-admin-courses`.
- No Stripe Connect platform for now (confirmed); organizers keep manual confirmation or their own payment link.
- **Admin:** platform admins can suspend a space (studio/community/creator) with a reason: the space, its events, courses and passes disappear for the public; new bookings, pass and course orders are refused; existing participants keep their bookings and paid course access; the owner is notified and sees the reason; everything is audited; unsuspend restores it. Person suspension already existed ("Omeji račun").
- Admin dashboard redesigned: one search for people and spaces, "Čaka na ukrep" tiles (open reports, verification requests, GDPR), community counts incl. new users (7 days), suspended accounts/spaces. New detail pages for a person (incl. e-mail and last sign-in for admins/support — every view audited, counts, spaces, reports against, action history) and for a space (counts, owner, suspend/verify, history).
- **Courses (founder: "Ja dodej tečaje … oba načina … opozorimo samo tista k ustvarja"):** Odkrivanje has a third tab **Tečaji** (search + categories; quick filters are event/idea-only). Each lesson's video is either a YouTube link (the creator sees a warning that buyers can copy and share the link, even for unlisted videos) or a file uploaded to Mekko (MP4/WebM/MOV, private bucket `course-videos`, folder per course; only space admins upload; viewers get a 2-hour signed link only with lesson access or for a free preview; the player hides the download button — a determined viewer can still screen-record).
- Storage limits: the bucket allows 500 MB per file, but the Supabase plan's global upload limit applies (free plan: 50 MB per file). Storage and traffic for videos count towards the Supabase plan — longer courses will need a paid plan or YouTube.
- Lessons with an uploaded video keep it on edit; to replace a video, remove the lesson and add a new one. Removed lessons' files stay in storage (no row/file deletes in this slice).

## 2026-11-27 — Self-service account deletion (founder: 30 days / anonymised records / content removed; "Nadaljuj in dokončaj")
- Moj Mekko → Moji podatki → "Izbriši moj račun" (type IZBRIŠI). Not possible while owning a space (hand over or close it first).
- At once: account status "deleted" (profile, posts, ideas and comments hidden), future bookings cancelled (seats go to the waitlist), unpaid pass/course orders cancelled, signed out. Within 30 days the person can sign in and "Prekliči izbris" (cancelled bookings stay cancelled).
- After 30 days a daily job (pg_cron 03:17 UTC) removes the auth user → profile and content (ideas, posts, comments, likes, follows, messages incl. the conversation for the other person, saved items, notifications, consents) go by cascade; bookings, passes and course orders stay with the person link set to NULL ("Izbrisan uporabnik"), booking notes are cleared; the purge is audited without a name. Other foreign keys to people were changed to SET NULL so removal is never blocked (audit actor, confirmed-by, created-by …).
- **Open:** photo files of removed posts/ideas are queued in `storage_cleanup` but the server job that deletes them from storage is not built yet — it needs the Supabase secret key as a Vercel environment variable (founder adds it in Vercel; never in chat). Until then the files stay in the public bucket under unguessable names, no longer linked anywhere.
- Privacy policy draft wording updated to describe this precisely (no change in substance, so no re-acceptance).

## 2026-12-03 — Ready for first real users (founder: domain mekko.eu, e-mail confirmation, no test content, stay on mekko-dev for now)
- **Auth e-mails:** sign-up confirmation is required in production; links go to `/auth/potrditev` (token_hash + verifyOtp, works on another device/browser). Invalid/used links → login page with an explanation. Login with an unconfirmed e-mail shows a message and "Pošlji potrditveni mail znova".
- **Passwords:** "Pozabljeno geslo?" on login → `/pozabljeno-geslo` (same answer whether or not the account exists) → mail → `/nastavi-geslo`. Moj Mekko → "Spremeni geslo" uses the same page.
- **Slovene templates** in `supabase/templates` (confirmation, recovery, email_change); local `config.toml` uses them; hosted project needs them pasted in the dashboard (docs/LAUNCH.md). Local e-mail rate limit raised to 100/h for tests only.
- **Production database:** founder chose to keep `mekko-dev` as production for now (free plan allows 2 projects; `movela` uses the other slot). Deviates from the earlier "separate production DB: yes" — revisit with Supabase Pro or pausing `movela`. Previews also use this database, so preview testing creates real rows: test sparingly and remove test accounts.
- **Demo content removed from production** (rows with `is_demo` and the 4 `@demo.mekko.invalid` accounts); the founder's own space and events kept. `supabase/seed.sql` is local-only.
- **Domain:** `mekko.eu` (+ `www` redirect) added to the Vercel project; DNS at the Slovene registrar and Resend SMTP are set up by the founder (steps in docs/LAUNCH.md). Secrets only in dashboards.

## 2026-12-07 — Organizer agreement "Pogoji za organizatorje" (founder: "Ja, začni z dogovorom za organizatorje")
- New public page `/pogoji-za-organizatorje` (DRAFT, version `2026-12-07-osnutek`, `ORGANIZER_TERMS_VERSION`), linked from Pogoji uporabe → Organizatorji.
- Content follows confirmed decisions: Mekko is an intermediary, never receives/holds/pays out money and never confirms payments; organizer is responsible for invoices, fiscal cash receipts, taxes/VAT, refunds and consumer rights; cancelled pass session returns the visit, unused visits expire, organizer may extend; YouTube links can be shared (warning), uploaded videos are private; attendee data only for the event, organizer is an independent controller for exported data; anonymised bookings after account deletion; moderation/suspension with reasons and appeal by e-mail; no fees or commission.
- **Acceptance:** required checkbox when opening a space (owner accepts for the space). Stored on `spaces.organizer_terms_version` + `organizer_terms_accepted_at` via RPC `accept_organizer_terms` (owner only, audited in `admin_audit_log` with the owner as actor — who accepted is not stored on the row because spaces are readable table-wide). Existing spaces (and any space after a version bump) show a notice in the organizer overview; only the owner can confirm, team members see a note. Publishing without acceptance: see the M13 entry below (blocked).
- **Assumptions in the draft — founder/lawyer to confirm or change:** space owner must be an adult (18+; users stay 15+); fees would be announced ≥30 days ahead and only apply if the organizer opts in; Mekko may terminate with 30 days' notice (immediately on serious breach); material changes announced ≥15 days ahead; organizer indemnifies Mekko for third-party claims; Mekko liability excluded for indirect loss except intent/gross negligence; Slovenian law, court at the operator's seat; buyers keep access to paid courses after a space closes "as promised to buyers".
- **Correction (same day):** the "gap" reported earlier was wrong — legal status and provider details already exist since M3d/M3e (Nastavitve prostora → pravni status; required before paid events, passes and paid courses; shown to signed-in users on the event and space page). Nothing to build.
- Operator details are still placeholders (same as other legal pages).

## 2026-12-07 — Sign in with Google (founder: "Ja prijava z googlom pls")
- "Nadaljuj z Googlom" on the login page (server action → Supabase `signInWithOAuth`, PKCE) → Google → `/auth/google` exchanges the code; new people continue to onboarding (terms + handle, display name prefilled from Google's full name by the existing profile trigger), others to `naprej`. Failure or cancel → `/prijava?napaka=google` with a message. `naprej` stays same-site only.
- Hidden behind `NEXT_PUBLIC_GOOGLE_LOGIN=1` until the founder creates the Google OAuth client and enables the provider in Supabase (steps in docs/LAUNCH.md §4b); the client secret is entered only in the Supabase dashboard.
- Google accounts are linked by Supabase to an existing account with the same verified e-mail. A Google user can add a password later via "Spremeni geslo".
- Privacy policy: Google added as an optional provider (name, e-mail, profile picture link). Not treated as a material change (applies only to people who choose Google), so no re-acceptance — lawyer to confirm.
- Local/CI tests stop at Supabase's authorize endpoint (the real Google screen is not testable offline).

## 2026-12-07 — No publishing before the organizer agreement is accepted (founder: "Jesa nared ... 2.")
- Migration `m13_organizer_terms_gate`: table triggers refuse `organizer_terms_required` when a signed-in user makes something public in a space without an accepted agreement — event → published, pass type → active (on sale), course → published. Drafts can still be prepared. System work without a user (seed, cron, service role) is not blocked.
- The database requires *an* accepted version; after a future version bump the app asks owners again (notice), but publishing stays possible with the older acceptance until we decide otherwise.
- Existing published content in spaces that have not accepted yet (production: the founder's Craft club) stays online; only new publishing is blocked until the owner confirms in the overview.
- Organizer actions show: "Lastnik prostora mora najprej sprejeti Pogoje za organizatorje (Pregled prostora). Do takrat ostane osnutek." Creating an event with "publish" checks this before creating a draft.
