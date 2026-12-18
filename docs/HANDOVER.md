# FSC MMA Mind: build handover

**Season One · launch Sat 19 Dec 2026 (FSC event, The O2) · competition closes 11:59pm UK time, Sun 28 Feb 2027**

FightStar Championship (FSC) × Minds by Animoca Brands, with delivery support from [Pellar](https://www.pellar.io/), an Animoca Brands portfolio company. Last updated 14 Dec 2026.

---

## 1. Read this first

FSC MMA Mind is a free, mobile-first web app. Fans film themselves doing one of **10 signature techniques** from 7 Fightstar fighters. An AI scores each clip out of 10. The **FSC MMA Mind**, an AI coach, then explains how to improve. The user's best score on each technique adds up to a total **out of 100**, which ranks them on a season leaderboard. Whoever is **top of the leaderboard when the season closes** wins two backstage passes to Fightstar's next event at The O2 in 2027.

**What's in this repo is a clickable prototype.** It's a single-file HTML mockup with sample data, made to agree the product and the screens. **It is not production code.** Use it as the reference for layout, copy and behaviour, and build the real app properly behind it.

| What | Where |
| --- | --- |
| Prototype site (homepage, FSC MMA Mind page, logged-in demo, Terms, Privacy) | https://fsc-fighter-mind.netlify.app |
| Team brief (PM, Design, Dev, Testing, Data, Support) | https://fsc-fighter-mind-brief.netlify.app |
| Launch tracker (master copy, live Google Sheet; ask Martin for access) | https://docs.google.com/spreadsheets/d/1CtdrZ3Cxx-ocEiZgpiM5WOURVtrM9UAh0Y2hXZ_w-5o/edit |
| This repo | https://github.com/martybeecroft/fightstardemo |

The **tracker is the source of truth** for tasks, owners, status and open decisions. If this document and the tracker disagree, the tracker wins.

---

## 2. Season One rules (decided)

| Rule | Decision |
| --- | --- |
| Techniques | 10 techniques, each with one fighter benchmark video (narrated) and a benchmark score |
| The Mind | One combined **FSC MMA Mind** built from all 10 fighters. No per-fighter Minds in Season One |
| Uploads | **5 per technique, 50 per user** in total |
| Clips kept | **All 5 clips per technique are kept.** Users can rewatch any upload, see its score and ask the Mind about it. Each clip keeps its own chat |
| Best score | A user's best score per technique never goes down. Overall score = sum of the 10 best scores (out of 100) |
| Sign-up cap | **10,000** sign-ups, then waitlist (confirmed by Martin, Dec 2026). At 50 uploads each, plan storage and scoring for up to **500,000 clips** |
| Close | **11:59pm UK time (GMT), Sun 28 Feb 2027.** Server refuses new uploads and scores after that, and the leaderboard freezes. Use server time in Europe/London, never the phone clock |
| Prize | Two backstage passes (winner + guest) to Fightstar's next O2 event in 2027: meet the fighters before the show, backstage during it. Travel not included |
| Winner | **Top of the overall leaderboard** at close. A tie at the top is settled by a random draw between those tied. **No entries or tickets** |
| Platform | Web only (mobile-first). No native app, no push notifications |
| Out of scope | Native apps, payments or coins, under-18s, public community feed, per-fighter Minds |
| Who decides | Martin: UX, site and content. Mo: partnership and costs |

---

## 3. Key user flows

### Sign up
- Every sign-up call to action just says **Sign up**. Returning users tap **I have an account**.
- Confirm 18+ and accept the Terms. **Check both on the server**, and log which version of the Terms they accepted.
- Capture marketing opt-in. It's needed for the mid-season and closing emails.
- **Login method is still open (D02).** The working assumption is **AIR Kit** (Animoca's existing login); email code and Google are the alternatives.

### Upload and session
- The **My 10 moves** grid shows each technique with best score and uploads used (`x/5`).
- The uploader checks size and length in the browser, and **again on the server**. Limits are confirmed (D03, FAQ-18): **30s / 100MB, MP4 or MOV only**.
- Upload goes **directly from the browser to storage** (signed URL), never through the API. Show progress and retry, because arena Wi-Fi will be bad.
- A failed or interrupted upload **never uses an attempt**. Only one upload can be in progress per technique per user.
- The **Session screen** shows:
  - The analysed video with overlay call-outs.
  - A key-moments timeline.
  - A score card: score /10 plus five sub-scores (Speed, Technique, Balance, Power, Guard).
  - The Mind chat.
  - **5 upload slots under the video.** Tapping a slot switches the video, score card and chat to that clip. The next empty slot opens the uploader.

### Ask the Mind
- Users can ask about a technique before trying it, or about a specific upload.
- The backend proxies every call, so **the browser never calls the AI services directly** and the keys stay on the server.
- Answers use that clip's analysis and the fighter's benchmark.
- Guardrails: no medical advice, safety reminders, no betting, stay on topic.

### Leaderboard
- An overall table (out of 100) and one table per technique. The user's own row is always shown and highlighted.
- It must stay fast when about 2,000 people open it at once at The O2. Update ranks when a best score changes; don't recalculate them on every read.

### Share with friends (replaces Challenge a mate, decided 11 Dec)
1. On Home, or on a move they've scored, the user taps **Share with friends**.
2. A sheet opens with an **editable message** (pre-filled, e.g. *"I just scored 8.7 on the jab-cross head kick on the FSC MMA Mind. Think you can beat it?"*), the link, and buttons for **WhatsApp, X, Facebook, Instagram and Copy link**. A scored move adds a small score card.
3. Friends open a plain link to the site, sign up and play on their own account. There are no challenge links, pairs or "who's ahead" lists, and nothing to store beyond a share count for reporting.

**How it works (front end only, built in the prototype: `site/public/a/share.js`)**
- **WhatsApp, X, Facebook** open each platform's own share screen with the message and link filled in (`wa.me`, `x.com/intent/post`, `facebook.com/sharer`). Nothing posts until the user sends it. Facebook doesn't allow pre-filled text, so the message is copied for the user to paste.
- **Link preview:** the `og:` and `twitter:` tags on the page show a fixed branded card, `a/share_og.jpg` (1200×630). It's the same for everyone.
- **Instagram:** there's no web share link. On phones the story image `a/share_story.jpg` (1080×1920, kept clear of Instagram's top and bottom bars) goes to the phone's share menu, and the user picks Instagram, then Story. Elsewhere the image downloads. Either way the message and link are copied for a link sticker.
- **Source** for both images: `design/share-cards.html` (render with headless Chrome at 1200×630 and 1080×1920).
- **At launch:** set `BASE` in `share.js` to `https://mmamind.fightstarchampionship.com` and point the `og:image`/`og:url` tags at the real domain (they use the Netlify URL for now).
- **Later, needs a backend:** a share page per score (e.g. `/s/abc123`) with a generated card showing the user's own move and score, so the preview shows their result.


---

## 4. Suggested architecture

All of this is proposed, not built. AWS London (`eu-west-2`); keep all data in the UK or EU.

| Part | Proposal |
| --- | --- |
| Web app | Mobile-first SPA on its own subdomain, not an iframe in the FSC site (iframes break login pop-ups and mobile file pickers). The domain is still open (D04); `mmamind.fightstarchampionship.com` was suggested |
| API | Checks the login token on every request; enforces the caps, attempt limits, season close and 18+ rule |
| Storage | Private S3 bucket for clips; signed URLs for upload and playback. AB (Animoca Brands) owns storage and deletion. Clips are deleted 90 days after the season ends unless advised otherwise |
| Database | Postgres for records; Redis for the atomic caps and leaderboard ranks |
| Scoring | SQS queue and workers. Send each clip to the scoring service from **Pellar** (Animoca Brands portfolio company helping deliver the Mind; contact Roy) and store the result. Build against a mock until their API contract arrives |
| Mind chat | Server-side proxy to the Mind (**Ethoswarm / Minds**, contact Pasquale; Pellar supports delivery). Mock until the contract arrives |
| Email | Transactional email: welcome, upload instructions and CS replies, plus mid-season and closing reminders. Users share the link through their own apps, so there's no invite email |

### Caps must be exact under a rush
- Use an atomic counter (Redis `DECR` or a Lua script, or a Postgres row lock), never read-then-write.
- **Test:** 100 simultaneous sign-ups for the last 10 places must produce exactly 10 active accounts.

### Endpoints (sketch)
```
GET  /season                         caps, places left, links left, days left, close time (public)
GET  /techniques                     the 10, with fighter, benchmark video and score
POST /uploads                        technique, size, duration, type -> signed PUT URL + upload id
POST /uploads/{id}/complete          verify the file, count the attempt, queue scoring
GET  /attempts/{id}                  status, then score, sub-scores, key moments
POST /attempts/{id}/chat             ask the Mind about one upload
POST /techniques/{id}/chat           ask the Mind about a technique
GET  /leaderboard?scope=overall|technique&id=
DELETE /account                      removes clips, scores and chats
```

### Data model (sketch)
```
user          id, login_id, first_name, email, gym, skill_level, status (active|waitlist|banned),
              is_18_plus, terms_version, marketing_opt_in, created_at
technique     id, display_order, name, fighter_name, benchmark_score, benchmark_video_url
attempt       id, user_id, technique_id, attempt_number (1-5), s3_key, duration, size,
              status, total_score, sub_scores (json), key_moments (json), created_at
best_score    user_id, technique_id, best_attempt_id, best_score
chat_message  id, user_id, attempt_id | technique_id, role, content, created_at
season        signup_cap, signups_used, ends_at_utc
season_result leaderboard snapshot at close, tie-break draw record, winner contact status
```

---

## 5. Open decisions (as of 10 Dec)

The live list is on the tracker's **Open decisions** tab. These are the ones that affect the build:

| # | Decision | Owner | Working assumption |
| --- | --- | --- | --- |
| D02 | Login method | Jacky | AIR Kit |
| D03 | Max upload size and length | Roy + Kass + Jacky | Confirmed: 30s / 100MB, MP4 or MOV only (FAQ-18) |
| D04 | Domain / subdomain | Martin + Fightstar | Own subdomain on fightstarchampionship.com |
| D05 | Who manages GitHub for the production build | Jacky | Jacky |
| D06 | AWS account and budget | Martin + Mo | Blocks staging |
| D07 | One Mind or several | Martin / Pasquale | One combined Mind |
| D08 | Mind usage (cognition) top-up plan | Martin + Po + Katherine | Per-user chat limit until agreed |
| D10 | Fightstar benchmark clips delivery | Roy (chasing Fightstar) | Placeholder clips on staging |
| D15 | Who sends mid-season and closing emails | Martin | Minds, to consented users |
| D16 | Clip deletion date | AB | 90 days after the season ends |

Already settled: keep all 5 clips (D01), the prize (D11), top of the leaderboard wins (D12), all 10 techniques at launch (D13), uploads open on 19 Dec (D14) and Share with friends instead of challenges (11 Dec dev call, replaces D18).

---

## 6. Key dates

| Date | Milestone |
| --- | --- |
| Mon 14 Dec | Staging environment up (internal builds) |
| Wed 16 Dec | Content and legal sign-off |
| **Thu 17 Dec** | **Testing site live for all teams; QA starts** |
| Fri 18 Dec | Code freeze (midday), go/no-go (evening) |
| **Sat 19 Dec** | **Launch at the FSC event, The O2** |
| Tue 12 Jan | Mid-season email |
| Sun 21 Feb | Closing reminder email |
| **Sun 28 Feb, 11:59pm UK** | **Competition closes; leaderboard freezes** |

---

## 7. People

| Area | Who |
| --- | --- |
| Product owner (UX, site, content) | Martin Beecroft |
| Partnership and costs | Mo |
| Engineering | Jacky; Edward Tsang (build lead) |
| Delivery partner: video scoring and Mind delivery | [Pellar](https://www.pellar.io/) (AI engineering studio, Melbourne; Animoca Brands portfolio company): Roy, Kass |
| Minds (AI coach) | Pasquale |
| Mind usage (cognition) | Po, Katherine |
| QA | Tung |
| Legal / privacy | Alan |
| Infrastructure setup questions | Ron |

---

## 8. This repo

```
site/                  the prototype (auto-deploys to fsc-fighter-mind.netlify.app on push to main)
  public/index.html    everything: homepage, MMA Mind page, demo, Terms, Privacy, review editor
  public/a/            images and short technique clips used by the prototype
  netlify/functions/review.mts   stores team edits/comments (Netlify Blobs) at /api/review
brief/                 the team brief (deployed by hand; not yet linked to Git)
docs/HANDOVER.md       this file
docs/images/           brand/ logos + Mind character · moodboard/ · app-designs/ (early screen designs) · prototype-screens/ (current prototype, desktop + mobile)
```

**Run locally:** `cd site/public && python3 -m http.server 8000`, then open http://localhost:8000. Team saving (`/api/review`) only works on Netlify, or with `netlify dev` from `site/`.

### Where things live in `site/public/index.html`
Views are switched by URL hash: `#home`, `#fighter-mind`, `#demo`, `#terms`, `#privacy`. Most of the demo logic sits in one script block.

| Name in the code | What it holds |
| --- | --- |
| `F` | the 10 fighters (sample data; 7 are placeholders) |
| `M` | the 10 moves |
| `S.att` | each move's uploads (up to 5, each with its own score, metrics and chat; `del` marks a deleted clip) |
| `LIM` | `{mb:100, sec:30, tries:5, season:50}` |
| `window.FSC` | caps, counters and close date |
| `openShare()` | the share sheet (Perfect 10 wording on a 10/10) |
| `V.clip` | the session screen with its 5 slots |
| `a/coach3d.js` | the 3D setup guide (three.js) |
| `a/body/fighter.gltf` (+ `.bin`, `fighter_n.jpg`) | the 3D fighter's body: "Superhero Male" from *Universal Base Characters* by Quaternius (quaternius.com), CC0, so free for commercial use with no credit needed. Textures are dropped for the site's own studio look, and the hands shrink inside the gloves. A simple rig in `coach3d.js` does the motion, foot planting and IK, and each body bone copies its joint's rotation every frame. The rig's proportions are the body's own. |
| `a/pose/<clip>.json` | real motion for the 3D guide, tracked frame by frame from each fighter clip (MediaPipe Pose, 30 fps), then re-fitted to the video (each bone keeps a fixed length, its on-screen direction comes straight from the footage and only its depth is solved, so limb angles match the clip), smoothed per body part, with joints the tracker couldn't see filled from nearby frames, body lean capped at 30°, and each clip turned so the strikes land towards the phone. Nathan's legs are out of shot, so his are built from his stance and how far his hips drop. The uppercut combo (Liam Harrison, clip too close to track) and the double-leg still use hand-made keyframes |
| `finish()` | handles a completed upload |

### Plan B: pre-registration page (`/register`)
If uploads can't open on the launch date, `site/public/register/index.html` is a standalone page that can go live on its own:
- **What it says:** what the FSC MMA Mind is, why to pre-register (place saved, launch email, ready on day one), the fighters, how it works, the Mind, the 10 moves, bringing mates, the prize, an FAQ and a Load more Minds strip.
- **Sign-up:** AIR Kit, then first name, 18+ and Terms, plus optional season reminders. The account is the same one people use on launch day, so there's no second sign-up and no list to move over. In the prototype AIR Kit is mocked, saved only in the browser and labelled Demo. The mock copies AIR's own screens (from AIR's SSO demo at demo.air3.com): "Log in or sign up" (email or Google), a 6-digit email code, then "Continue to FSC MMA Mind" showing what we receive (email address and AIR account ID). In production all of that is AIR's window, opened by `air.login()`; we then read `user.email` and `user.id` from `getUserInfo()` and show our own form (first name, 18+, Terms). Nothing is checked in the demo: any 6 digits work.
- **Email:** take it from the AIR Kit account and show it back ("We'll email you at …"). Only ask for one if the AIR Kit sign-in has no email (for example a wallet login). Collect nothing beyond email, first name, the 18+ confirmation, Terms acceptance, the reminders choice and the time.
- **Places:** pre-registering takes one of the 10,000 places, so the counter is the real sign-up count. When it's full, the page switches to "Join the waitlist" (demo: add `?full=1` to the URL).
- **After sign-up:** their place number and a share link to `/register` for mates (a plain link, no challenge backend).
- **Backend needed:** sign-up, the places counter, one launch email, and a way to cancel (the FAQ promises people can change their mind and release their place). Set the opening date in `OPENS` at the top of the page script, or leave it empty for "Pre-registration now open".
- **Privacy:** the draft Privacy notice has a new section 12 covering pre-registration (linked from the sign-up as `/#privacy/p12`).

**Open legal points for pre-registration (Martin + legal):**
| # | Question | Working assumption in the draft |
|---|---|---|
| L1 | Is the one "season one is open" email a service message, so no marketing opt-in is needed? | Yes. Season reminders stay a separate, unticked opt-in |
| L2 | How long do we keep a pre-registration if the person never signs in after launch? | Delete after 60 days and release the place |
| L3 | What happens to waitlist entries? | Deleted when season one ends |
| L4 | How do people cancel before launch? | Contact the data protection contact; a cancel link is to be confirmed |
| L5 | Does section 12 need to be in the published Privacy notice before `/register` goes public? | Yes |

**Throw away for production:**
- The review editor: the toolbar at the bottom, the `rv-` classes and the second `<script>`.
- The red Demo and Test buttons.
- All the sample data.
- **In-browser scoring (MediaPipe, jab-cross only).** It only exists so the demo can show a live score. Production scoring is server-side through the scoring partner.
- **three.js from a CDN.** If the 3D setup guide ships, bundle it. Without WebGL the guide falls back to the pro clip.

**Removed from the prototype (11 Dec):** the #Perfect10s feed (a 10/10 is now shared by the player to their own socials, so there's nothing to moderate) and the 10-move mate comparison.

**Changed after the dev call on 11 Dec** (Martin's "Site Flow" notes):
- The dev team's main flow is final. From this prototype they take only the page after a video is uploaded (with its upload status) and the UI style.
- Mates and challenges are gone: the Mates tab, challenge links and the challenge page. Sharing is the Share with friends sheet above.
- No live recording: choose a move, upload a video, get scored (Martin's flow). The film page has a single **Upload your video** button.
- The prize is no longer on the personal home page; it lives on the landing page.
- After sign-in there's always a way back: **Overview** in the top bar (desktop) and the bottom nav (phones).
- "Brought to you by Minds" moved from the MMA Mind page hero to the footer.
- A call to action sits under the list of moves on the landing page.
- Under the Mind chat, a quiet link: *"Chat to your Mind on the go in the Minds app"* (suggested wording, to app.hellominds.ai).
- **Key moments** each have a short summary from the analysis report. Tapping a moment jumps the clip there and opens its summary; on desktop it also shows on hover.
- Data reporting is a daily Slack card (sign-ups by source, daily count, uploads, scores). No PostHog.

### Look and feel (FSC Brand Guidelines, Dec 2026)
- **Core colours:**
  - FSC Night `#14161B`: page background (cards `#1D2129`, lines `#2C323E`)
  - Steel Slate `#344751`
  - Ice Cyan `#57E9F6`: the signature accent, for the words that matter
  - FSC White `#F2EEEE`: primary text (secondary `#B9BEC8`)
- **Gold layer, for prizes and money only:** Tournament Gold `#B59E66`, Gold Highlight `#F5EBAA`, Gold Night `#241B0E`. Never on scores, 10/10s or standard UI.
- **Other:** Red `#E5283A` for caps and countdowns. Minds' own areas (chat) keep Minds' colours and Manrope.
- **Type:**
  - Nav: Bebas Neue Pro Bold, uppercase, 20.8px (1.3rem), white on `#19191E`.
  - Headings: Bebas Neue Pro. Supporting text: Barlow Condensed (Google Fonts).
  - Anton is for posters and social artwork only, not the site.
- **Logo:** white lockup on dark. Don't stretch, recolour, put it on busy imagery without a scrim, or use white on low-contrast greys.
- **Homepage promo banner:** full width, directly below the hero. Desktop 1920×600 (key content inside the central 1200px), mobile 1080×1350, max 4,096 kB per image (Webflow's limit).
- **Phone screenshots** in `site/public/a/` (`app_film`, `app_fix`, `app_total`, `app_table`, `app_score_live.png`) were re-captured from the current demo on 14 Dec (780×1688). `app_score_live.png` has a transparent window where `v_round.mp4` plays (`.phl video` sets its position).
- **The Mind character:** always three antennae, always on the left.
- **Phones:**
  - Most users will be on phones, and the prototype is tested at 320, 390, 768 and 1280px wide.
  - Inputs are 16px so iOS doesn't zoom in.
  - Only one bar sticks to the top of the screen.

---

## 9. What's still placeholder
- Fighter photos and benchmark clips. All 10 moves now match *FSC x HelloMinds.ai Fighter Videos – Technical Breakdown*: Nathan Jones (1-2 roll), Sabir Hussein (step-back combo), Billy Broster (jab to body hook), Karson (jab-cross head kick), Liam Harrison (uppercut combo), Jamie Aryes (right kicks, switch kick combo), and Tom Mullen (body hook combo, spinning elbow combo, flying knee). Their real clips (`a/v_<name>.mp4`), thumbnails and photos (`a/fd_<name>.jpg`) are now in the site, made from the WeTransfer videos. The phone footage is portrait, so each clip shows the full portrait frame over a blurred copy of itself to fit the site's landscape players. Photos are crops from the videos: swap in proper headshots when Fightstar has them.
- The double-leg takedown (Jamal Okafor) was removed in Dec 2026: the breakdown had no wrestling clip. Season one was then 9 moves, out of 90. On 17 Dec 2026 the team split Jamie Aryes' clip into two moves, as the breakdown has two parts: "Right kicks" (`rkick`, 0–5.45 s of the original, `a/v_jkick.mp4`, 3D `a/pose/jkick.json`) and "Switch kick combo" (`switch`, the rest, `a/v_jcombo.mp4`, `a/pose/jcombo.json`). Season one is now 10 moves, total out of 100, 50 tries in all.
- Scores, leaderboards, mates and the Mind's answers. All of it is sample data.
- The Terms and Privacy text, which are drafts for legal review (Fightstar is supplying templates).
- The 2027 O2 event date.
