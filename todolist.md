# Todo list

Roadmap for the duyen site. Update this with every change (see `.claude/skills/ship-update`).

## Phase 1: Supabase + bug fixes ✅

- [X] Connect Supabase (`config.js` URL + publishable key, `supabase.sql` run on project `jrhaxqrfnnfesspkjaqt`)
- [X] Verify live rules: no self-approve, no setting `tao_luc`, private notes unreadable, duplicate rejected
- [X] Fix: own public note shown twice after approval
- [X] Fix: "Đã lưu trên máy này" shown when nothing was saved
- [X] Remove `[LỜI ĐỀ TỪ CỦA BẠN]` / `[ẢNH CỦA BẠN]` placeholders (optional `SKIN[book].de`, `post.img`/`post.alt`)
- [X] Spam: honeypot, 30s cooldown, DB trigger (20 / 10 min, no duplicates), column-level insert grant
- [X] Smoke test in `tests/smoke.js`
- [X] Project docs: `CLAUDE.md`, `senior-engineer` agent, `ship-update` skill, this file
- [X] **Owner:** delete test row `[test từ Claude, xoá được]` in Table Editor → `loi_nhan`
- [X] **Owner:** authenticate Supabase MCP (`claude /mcp` in a terminal → supabase → Authenticate)

## Phase 2: Polish ✅

- [X] `<meta name="description">`, Open Graph/Twitter tags, canonical, theme color
- [X] Social preview `og.jpg` (1200×630 screenshot of the water scene)
- [X] Favicon (`favicon.svg` + `favicon.png`) and `apple-touch-icon.png`
- [X] "chép link bài này" at the end of every post (copies `#bai-<slug>` link); tab title shows the current post
- [X] Reading log has one source: `read.js` (replaces `read.json` + inline copy)
- [X] Mobile notes: max 2 papers, clamped to 3 lines (6 on desktop), tap to expand; bottom bar fits one row
- [X] Desktop notes no longer cover the text: folded to 2 lines in the page margin (width fits the space beside the book), click opens one full note on screen; Tab + Enter work
- [X] Smoke test covers all of the above (17 checks)
- [ ] **Owner:** write real epigraphs (`de` in `SKIN`) and add photos (`img` on posts) where wanted
- [ ] **Owner:** after deploy, check the preview at https://developers.facebook.com/tools/debug/ (and paste a link in Zalo/Messenger)

## Phase 2.5: Mobile UX (from the 2026-11-15 review)

A. Quick wins ✅

- [X] Light toggle `#doi`: in the header on phones (≤820px); desktop keeps it bottom-left
- [X] Sound button `#dan`: music-note icon, 44×44 tap area
- [X] Nav: "writings" → "bài viết"; book-scene flowers only along the sides, never behind header/back link/buttons
- [X] Note form: green radios (`accent-color`), button becomes "Đóng" while open (`aria-expanded`)
- [X] "GIỮ LẠI" ticket on one line (also fills page 1 better); "chép link bài này" and brand link 44px tall
- [X] Spine text at 360px: fine at 390px+ (shelf scales to 84%); untitled diary spines now show their year tag on touch

B. Home + shelf ✅

- [X] Home on phones: smaller pads in a measured column under the greeting; titles beside pads, no box, soft glow (cream at night)
- [X] Phone titles fade after ~5s; touching the water near a pad shows its title again; tapping a pad opens the post
- [X] Greeting wraps clear of the willow on phones
- [X] Shelf: header gets a frosted background once scrolled; "còn sách ở dưới nữa ↓" hint; plant hangs over the frame, not the first spine

C. Book on phones ✅ (kept the book, as Duyên asked: no scroll mode)

- [X] Spine strip on the cover, page-edge stack on the right that thins as you read, stronger gutter shadow
- [X] Folded page corners on touch screens; next-page corner pulses twice when the book opens
- [X] Smaller type on phones: body 15px, post titles ~26px, home heading 36px; long post 15 → 11 pages
- [X] **Owner:** check body text spacing on a real iPhone/Android (looked uneven in headless Chrome)

D. Extras from Duyên's feedback ✅

- [X] "chép link bài này" → share button (phone share sheet, else copy link)
- [X] Like button with count (Supabase `luot_thich` + `thich()` function, 300 clicks / 10 min site-wide cap); hidden until the SQL is run
- [X] **Owner:** run the new "Lượt thích" part of `supabase.sql` in Supabase → SQL Editor
- [X] Opening leaf curtain parts like silk: wavy moving seam, bottom trails, strands near the seam swing aside, soft edges

E. Duyên's direction: let visitors explore (replaces parts of B and C on phones) ✅

- [X] Home on phones: back to scattered pads (desktop-style), **no post titles at all**; pads keep an `aria-label` for screen readers
- [X] Book on phones: straight page (no tilt), one tall page you scroll, no page-flip effect/corners; counter shows "bài 2 / 5"; page-edge stack follows scroll
- [X] Desktop unchanged: tilted two-page spread with page flip, hover titles on the pond
- [X] Removed the phone-only hints added earlier: "còn sách ở dưới nữa ↓" pill on the shelf and the year tag on untitled diary spines

F. "Để lại lời nhắn" as a paper note ✅

- [X] Form is one lined paper note in handwriting: write first, optional "— ký tên" (blank = "một người bạn")
- [X] One pin toggle "dán lên trang" (off = only Duyên reads) replaces the two radio options
- [X] Round send button + Ctrl/⌘+Enter; the note flies away, the button confirms ("Đã gửi cho Duyên ✓" / "Đã dán, chờ Duyên duyệt ✓")
- [X] Name remembered on this device for next time

G. Reader like Kindle / Apple Books ✅

- [X] Nav "bài viết" → "bookshelf"; removed the "← Kệ sách" back link (nav does the same)
- [X] Phone book flips pages again (straight, no tilt), more side margin, taller page; tap left/right third to turn, swipe still works
- [X] Tap the middle of the page → reading bar: contents icon + book name + notes toggle on top, post name + page slider + "2 / 13" at the bottom
- [X] Contents panel lists the book's posts with page numbers, current one highlighted; tap to jump
- [X] Phone: page counter removed (slider replaces it); notes toggle lives in the reading bar
- [X] Like + share moved to the bottom bar next to "Để lại lời nhắn" (desktop + phone), acting on the post being read
- [X] Dropped the pulsing page-corner hint on phones

H. Round 2 of Duyên's feedback ✅

- [X] Pond: no post titles on desktop either (same as phones); pads keep their `aria-label`
- [X] Light toggle: day ⇄ afternoon only (night removed), smaller button (30px, 44px tap area) on phone and desktop
- [X] Shelf: when scrolled, the header shrinks into a slim, see-through frosted bar
- [X] Phone reading bar is see-through (frosted) instead of solid
- [X] Phone: pages slide in like Kindle/Apple Books (follows the finger when dragged); no paper flip, no folded corners
- [X] Desktop: page turn bends like paper: the edge lifts first, the sheet flops over with the edge trailing, and a shadow follows the leaf onto the pages below

I. Embeds and links lost in the WordPress import ✅

- [X] A paragraph that is only a YouTube link renders as a click-to-play video (thumbnail first, `youtube-nocookie` iframe on click)
- [X] `[text](url)` and bare `https://…` in post text become links (new tab)
- [X] Restored dropped links/video in 4 posts (macbook, thư viện sách nói, học tiếng Nhật, UX/UI resources)
- [ ] Images inside posts were also dropped by the import (~13 across 6 posts on WordPress); bring them over if wanted

## Phase 3.5: Thoughts (bubbles) ✅

- [X] `bong_bong` table (`noi_dung, tiep_cua, an, tao_luc`; anon reads non-hidden, only admin writes) in `supabase.sql`
- [ ] **Owner:** run the "Thoughts / bong bóng" part of `supabase.sql` in SQL Editor (until then: no bubbles, admin tab says so)
- [X] Admin "Thoughts" tab, first and focused: one box, ⌘/Ctrl+Enter, draft kept on the device, "+ continue" threads, hide/show a whole thread, delete (two clicks), "make it a post?" over 80 words
- [X] ~~Pond: one bubble per thread (newest 5)~~ → every thought is its own bubble; threads only exist in the admin
- [X] ~~Pond: 4 random thoughts drift around open water~~ → (2026-12-03, after a few tries: surfacing in place, 70% transparent) 10–22 bubbles (by screen size) pop in near the bottom, float up with a gentle sway, pop at a random height, another rises from below as another random thought (repeats once all are up); full opacity; no mouse dodging and no water ripples (pops used to take the shader's 8 ripple slots from the mouse wake); no labels; still with reduced motion
- [X] Tap a bubble: paper slip with just that thought; `#bb-<id>` links open it. ~~Likes and comments on thoughts~~ removed 2026-12-03 (just random thoughts; old `bb-` rows stay in `luot_thich`/`loi_nhan`)
- [ ] Edit a thought after posting (now: delete and write again)
- [ ] Old `#bb-<id>` links to a former thread now open only its first thought (by design)

## Phase 3: Supabase does more

- [X] Posts and reading log in Supabase (`bai_viet`, `sach_doc`; anon reads non-hidden, admin writes). Site waits ≤2.5s for them, else uses the built-in copy (`POSTS` in `index.html`, `read.js`)
- [X] Admin page: "Bài viết" tab (write / edit / draft / delete posts; link made from the title, locked after first save) and "Sổ đọc" tab (add / edit / delete books)
- [X] `du-lieu-ban-dau.sql` seeds the 23 posts + 44 books; `tools/dong-bo.js keo` pulls Supabase back into the built-in copy
- [X] Fetch starts in `<head>` with a preconnect; page stays hidden (water colour) until the app runs, 1.5s cap
- [X] **Owner:** run `supabase.sql`, then `du-lieu-ban-dau.sql` in SQL Editor
- [ ] Refresh the built-in copy now and then (`node tools/dong-bo.js keo`, commit)
- [ ] Photo upload from the editor (Supabase Storage) instead of pasting an image link
- [ ] Lighter loads: fetch only the post list up front, paragraphs when a book opens (today every visit loads the text twice: inline + Supabase)
- [ ] Book form in the editor: guard unsaved edits like the post editor does
- [ ] Notion → Supabase sync for posts/reading log (Edge Function or script)
- [X] Private admin page `quan-tri.html` (Supabase Auth email + password, only users in `quan_tri`): tabs waiting / shown / private / all; approve, hide, reply, delete (two clicks)
- [X] Admin login redesigned: pond background with drifting lily pads, cloth notebook cover with clasp + ribbon, show-password toggle, Caps Lock hint, shake on wrong password, cover swings open on success
- [X] Admin inside redesigned as the open notebook: index tabs (Mailbox / Writing / Bookshelf, waiting count badge), dot-grid page with binder holes; notes as postcards with stamps; posts as a year-grouped table of contents; editor with ruled lines, word count, draft switch, sticky save bar; reading log as a stack of book spines with stars. "Lock" closes the notebook
- [X] Bookshelf decor redrawn as little hand-drawn illustrations: wobbly ink outlines + grainy watercolor fills (shared SVG filters `tv-net` / `tv-mau` in `TV_DEFS`). Calico cat with tucked paws, whiskers and wrapped tail; candle jar with pressed-flower label; pen cup with brush + lavender; pothos leaves with outlines and veins
- [X] One book for everything: a flower on the pond (and any `#bai-<slug>` link) opens "Những gì mình đã viết" (`tat-ca`), every post newest first, contents grouped by year, starting at that post. Shelf books stay as categories
- [X] The four yearly diaries merged into one "Diary" book (`nhat-ky`), contents grouped by year; old `#sach-nk-YYYY` links redirect
- [ ] Phone: on a contents page, a tap in the middle lands on a post link instead of opening the reading bar (more noticeable now that contents run long)
- [X] Replies (`tra_loi`) show under approved public notes on the book page
- [X] `supabase.sql` re-runnable from top to bottom (the two first policies now `drop … if exists`)
- [X] Revoke direct API calls to the spam trigger function; `thich()` only for anon (from the Supabase security advisor)
- [ ] **Owner:** run `supabase.sql` again, create your login, add yourself to `quan_tri`, turn off sign-ups (README → "Mở trang quản trị lần đầu")
- [X] Comments at the end of every post (`loi_nhan.binh_luan`): friends sign up / sign in with email + password (own client, session in localStorage `duyen-ban-be`), their comments show right away with a leaf mark and they can delete their own; anonymous comments wait for approval. Trigger `nguoi_gui` sets the friend's name/approval server-side; anon can no longer read `user_id`. Admin mailbox labels friend vs anonymous comments
- [X] Links and buttons on the page under the page-turn zones (`.goc`) get the click instead of turning the page
- [X] Comments SQL applied on the live DB (2026-12-01); sign-ups on, "Confirm email" on, anonymous sign-ins off, Site URL + Redirect URL = https://ptmd2003.github.io/duyen/
- [X] Comments: "forgot password" and change display name (in `ban-be.html`)
- [ ] Custom SMTP for sign-up emails, or turn off "Confirm email" in Supabase Auth: the built-in sender hit its limit (~2/hour) on 2026-12-01 and blocked a friend's sign-up (`over_email_send_rate_limit`)
- [X] Sign-in box: email is cleaned of invisible characters before checking, stale errors clear on typing, plain labels "đăng nhập" / "tạo tài khoản", smaller buttons on phones, clear message for the email rate limit
- [ ] Email notification on new note (Database Webhook → Edge Function)
- [X] Mailbox is its own page `#thu` (was a popup): lined letter paper with a stamp, friend/anonymous, sign-in on the page, a friend's sent letters + Duyên's replies beside it; letters up to 3000 chars. Earlier: mailbox in the nav (`#nut-thu`) opened the comment card in letter mode. Anonymous letters are private and can't be read back; signed-in friends see their sent letters + Duyên's replies (`taiThu()`/`veThu()`). Old hidden `#hop-thu` code removed
- [ ] **Owner:** run the last part of `supabase.sql` ("Bình luận không cần duyệt + hộp thư cho bạn bè"); until then friend letters fail with "chưa gửi được"
- [X] Friends' notebook `ban-be.html` (reuses the admin notebook look, lilac cover): sign in / become a friend / forgot password on the cover; tabs Thư (write + read back letters and Duyên's replies), Bình luận (all their comments linked to the post or thought, delete own), Tài khoản (change name, change password; reset-password emails land here). "hồi âm mới" badge per tab for replies since the last visit. Session shared with the main site (`duyen-ban-be`); comment card links to it ("sổ của bạn", "quên mật khẩu?")
- [ ] **Owner:** Supabase → Authentication → URL Configuration → add `https://ptmd2003.github.io/duyen/ban-be.html` to Redirect URLs (else reset/confirm links fall back to the home page)
- [X] Paper notes merged into comments: the bottom-bar button is now "Bình luận" and opens the comment card for the post being read; the "dán lên trang" form is gone. Anyone can comment and it shows right away (trigger `nguoi_gui` approves anonymous comments); Duyên deletes/hides spam in `quan-tri.html`. No "waiting for Duyên" copy anywhere. Old pinned notes still display until the SQL turns them into comments
- [ ] **Owner:** run the "Bình luận không cần duyệt" part of `supabase.sql` (until then anonymous comments show for the writer but disappear on reload until approved)
- [ ] Pinned paper notes on pages: maybe let Duyên pin her own notes from the admin (decide)
- [X] Desktop book: contents button + page slider in the bottom bar; contents open over the left page, slider previews the post on that spread

## Later

- [ ] Re-open the garden (`#s-vuon`) with projects
- [ ] Split `index.html` into `style.css`, `app.js`, `data.js` (only if editing gets painful)
- [ ] Diary search / tag filter, RSS feed
- [ ] Per-post link previews (needs a static HTML page per post, since crawlers ignore `#bai-` hashes)
- [x] Faster first load (2026-12-03): posts fetch starts first thing in `<head>` (it used to wait behind the Google Fonts CSS), fonts CSS no longer render-blocking, unused Playfair/Quicksand + dead `FONT` dropped, bookshelf built after the curtain instead of at startup, duplicate `placeFlowers()` removed. Phone 4G median: app ready 4.1s → 2.9s
- [x] Intro curtain (`#rem`) and the `mo-dau` staggered fade-in removed (2026-12-03, Duyên's call): the pond shows as soon as the app runs
- [ ] Startup is still CPU-bound on phones: the water canvas `size()`, `placeFlowers` layout
- [ ] Lighthouse pass (performance, a11y), image sizes
