# CLAUDE.md: project memory for duyen

Personal website of Duyên ("hôm nay mình viết"). Live at https://ptmd2003.github.io/duyen/ (GitHub Pages, deploys on push to `main`, no build step).

## Layout
- `index.html`: the whole site: CSS (top `<style>`), markup, and one `<script>` with all data and logic.
  - The app script is `<script type="text/x-duyen" id="app">`; a small loader after it fetches `bai_viet` + `sach_doc` from Supabase REST (≤2.5s), sets `window.POSTS_SB`/`READ_SB`, then runs the app. So the app starts after DOMContentLoaded; don't rely on that event.
  - Data constants near the top of the script: `POSTS` (`window.POSTS_SB ||` built-in fallback copy), `READ` (`READ_SB ||` `read.js`), `CATS`, `VIEC` (garden projects), `CAM`, `SKIN` (book covers).
  - Scenes: `#s-nuoc` (water), `#s-ke-sach` (bookshelf), `#s-sach` (open book), `#s-thu` (mailbox page, `#thu`), `#s-vuon` (garden, currently closed). Routing is hash-based in `route()`: `#ke-sach`, `#sach-<book>`, `#bai-<slug>`, `#bb-<id>` (a thought on the pond). `#bai-<slug>` (pond flowers, share links) opens the all-posts book `tat-ca` (newest first, not on the shelf); shelf books are categories. Diaries are one book `nhat-ky`; old `#sach-nk-YYYY` redirects there.
- `quan-tri.html`: private admin page for notes (Supabase Auth; own client with `storageKey: "duyen-quan-tri"`, the main site stays anon with `persistSession:false`). Access = row in `quan_tri` checked by `la_quan_tri()`; never hardcode an email in the repo.
- `ban-be.html`: friends' notebook (any signed-in non-admin account). Same look as `quan-tri.html` (lilac cover), Vietnamese copy. Client `storageKey: "duyen-ban-be"` in localStorage = the main site's `SBF`, so the session is shared; a second anon client reads `bai_viet`/`bong_bong` titles (friends' sessions can't read `bai_viet`). Tabs: letters, comments, account (name via `updateUser({data:{ten}})`, password, reset emails redirect here → `PASSWORD_RECOVERY`). "New reply" = `tra_loi_luc` newer than the last visit (localStorage `duyen-ban-be-xem-<user id>`).
- `read.js`: fallback copy of the reading log. Real data is `sach_doc`, edited in `quan-tri.html`. `tools/dong-bo.js keo` refreshes `read.js` + the inline `POSTS` from Supabase; `seed` rewrites `du-lieu-ban-dau.sql`.
- `og.jpg` (1200×630 share preview, a screenshot of the water scene), `favicon.svg/png`, `apple-touch-icon.png`. Regenerate `og.jpg` if the home scene changes a lot.
- `config.js`: Supabase URL + **publishable** key (safe to commit). Never put a `service_role`/secret key in the repo.
- `supabase.sql`: schema + RLS for `loi_nhan` (guestbook notes and inbox). Idempotent; re-run in SQL Editor after edits.
- `tests/smoke.js`: Playwright smoke test with a fake Supabase. Run before every commit.
- `todolist.md`: the roadmap and status. Keep it in sync with what was actually done.
- `README.md`: owner-facing docs + changelog (Vietnamese). Every user-visible change gets a changelog line.

## Supabase
- Project ref `jrhaxqrfnnfesspkjaqt`. MCP server configured in `.mcp.json` (needs `/mcp` → Authenticate in a terminal).
- `loi_nhan` rules: anon may insert only `slug, ten, loi, cong_khai, binh_luan`; anon may read only rows with `cong_khai and da_duyet`. Anonymous comments are auto-approved by trigger `nguoi_gui`; private letters (slug null) still wait. Trigger `chan_spam` caps 20 inserts / 10 min site-wide and rejects duplicate text within 1 day.
- Duyên approves notes in `quan-tri.html` (or Table Editor → `loi_nhan` → `da_duyet = true`). Authenticated admins may select/delete and update only `da_duyet, cong_khai, tra_loi, tra_loi_luc`; `tra_loi` is shown under public approved notes.
- `bai_viet` (posts: `slug, tieu_de, ngay, muc, doan text[], cau_noi_bat, anh, anh_mo_ta, an`) and `sach_doc` (books: `ten, tac_gia, dang_doc, nam, diem, doc_lai, thu_tu`): anon reads (`an = false` only for posts), only `la_quan_tri()` writes. A post's slug never changes after creation (likes and notes key on it).
- Comments = `loi_nhan` rows with `binh_luan = true`, listed at the end of each post (`blHTML()`/`veBL()`; re-rendering keeps the reader's page). No approval step and no "waiting" copy: anyone comments, it shows right away, Duyên deletes spam. The old paper-note form is gone; the bottom-bar `#b-nhan` ("Bình luận") opens the comment card (`moHop()`) for the current post. Old pinned notes (`drawNotes()`) only display. Nav `#nut-thu` ("mailbox") links to the mailbox page `#thu` (scene `#s-thu`, `moTrangThu()`/`veTrangThu()`, form `#ht-form`; `ht-` class prefix). The friend account form `#bl-tk` is one element shared with the comment card: `moTrangThu()` moves it into `#ht-tk`, `moHop()` moves it back; `veTk()` draws its state. Letters may be 3000 chars (comments 500, check `loi_nhan_loi_check`). Anon letters `slug null, cong_khai false`; friend letters via `SBF` (`binh_luan false`, trigger keeps them private) and friends read their own + `tra_loi` (`taiThu()`). Friends = any signed-in Supabase account: the main site makes a second client `SBF` (storageKey `duyen-ban-be`, persisted) for sign-up/in, friend inserts and deleting their own rows; everything else stays on the anon `SB`. Trigger `nguoi_gui` sets `user_id, cua_ban, ten` (from `user_metadata.ten`) and auto-approves friend rows; anon can't select `user_id`. Sign-ups must stay ON in Supabase Auth (admin access is still only `quan_tri`).
- `bong_bong` (thoughts: `noi_dung, tiep_cua, an, tao_luc`): anon reads `an = false`, only `la_quan_tri()` writes. `tiep_cua` = id of the thread's first thought. Site: every thought is its own bubble (threads are admin-only); a few random ones drift in `#bt-ao` (`taiBB()`/`veBong()`/`troi()` rAF, flee the mouse, pop and return as another random one, no labels), slip `#bt-giay` (`moBB()`, one thought); likes + comments reuse `luot_thich`/`loi_nhan` with slug `bb-<id>`; `#bb-<id>` opens one. Admin: "Thoughts" tab (`#nghi`), the default section.
- `luot_thich` (likes): anon can only `select`; writes go through `thich(p_slug, p_cong ±1)` (security definer, slug regex, 300 clicks/10 min via private `luot_bam` log). Client hides the like button if the table is missing.
- Don't create test rows on the live DB unless needed; if you do, say so and tell the owner to delete them.

## Conventions
- UI copy and identifiers are Vietnamese (`loi_nhan`, `ten`, `da_duyet`, `gui`, `doc`…). Keep that style; write copy in Duyên's casual voice, no AI-sounding phrasing.
- Vanilla JS, no framework, no bundler. Helpers: `$`, `$$`, `esc` (always escape user/post text into HTML), `store` (try/catch localStorage), `rng(seed)` (deterministic decoration).
- Respect `prefers-reduced-motion` (`still`).
- Pin CDN versions (supabase-js is `@2.45.4`). `quan-tri.html` also pins it with an SRI `integrity` hash and keeps the admin session in `sessionStorage` (the github.io origin is shared); recompute the hash if you bump the version.

## Gotchas
- CSS class names collide easily in this one big file (e.g. `.so`, `.dem`, `.thich` were already taken). `grep` a class name before using it; prefix new ones (`nut-thich`, `so-thich`).
- Phones get their own layouts. Home: post titles on the pond are hidden on every screen size on purpose (Duyên wants visitors to explore; don't add labels back); phones (<760px) scatter pads at `SPOTS_M`. Desktop book: contents `#nut-muc-2` + slider `#truot-2` in the bottom bar; `#muc` opens over the left page. Book (<820px, `B.n === 1`): straight single page that slides (`slideTo()`, no paper flip; desktop keeps the 3D leaf in `turnTo()`); tap side thirds (`.goc`) to turn, tap the middle for the reading bar (`thanhDoc()`, `.book.chrome`: contents `#nut-muc`/`#muc`, slider `#truot`, notes toggle `#an-nhan`). Like/share live in the bottom bar (`#b-thich`, `#b-chia`) and follow `currentPost()` via `paintLikes()`. The light toggle `#doi` moves into the header. Check both 390px and 360px.
- Light modes are only `sang`/`chieu` (`LIGHTS`); old `toi` (night) CSS is dead code.
- The intro curtain (`#rem`) is driven by rAF in JS (clip-path wave + mask), not CSS transitions. Screenshots can't capture it reliably; record a video (Playwright `recordVideo`) and pull frames with Playwright's ffmpeg.

## Workflow
After Duyên hides/deletes a post (or now and then), run `node tools/dong-bo.js keo` and commit, so the inline fallback copy doesn't keep it. Use the `ship-update` skill for any change: edit → `cd tests && npm test` → update `todolist.md` + README changelog → commit. Use the `senior-engineer` agent for reviews and planning.
