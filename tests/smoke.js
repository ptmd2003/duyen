// Smoke test: serves the site locally, fakes Supabase, and checks the notes flow.
// Run: cd tests && npm install && npx playwright install chromium && npm test
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), PORT = 8123;
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.webp':'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

// Fake supabase-js: loi_nhan reads/inserts/deletes, luot_thich read (only when window.__likes is set), rpc('thich').
// Comments (eq binh_luan true) read window.__bl; thoughts (bong_bong) read window.__bb. The friend client (the one created with a storageKey) has auth:
// password "matkhau" signs in as Lan; window.__confirm makes signUp wait for an email; inserts there go to window.__insBan.
const FAKE = `window.supabase={createClient(u,k,o){const ban=!!(o&&o.auth&&o.auth.storageKey);let ses=null;const cbs=[];const fire=ev=>cbs.forEach(f=>f(ev,ses));
 return{auth:ban?{onAuthStateChange(f){cbs.push(f);setTimeout(()=>f('INITIAL_SESSION',ses),0);return{data:{subscription:{unsubscribe(){}}}}},
   signUp(c){window.__signup=c;if(window.__confirm)return Promise.resolve({data:{user:{id:'u1'},session:null},error:null});ses={user:{id:'u1',user_metadata:c.options.data}};fire('SIGNED_IN');return Promise.resolve({data:{session:ses},error:null})},
   signInWithPassword(c){if(c.password!=='matkhau')return Promise.resolve({data:{},error:{message:'Invalid login credentials',status:400}});ses={user:{id:'u1',user_metadata:{ten:'Lan'}}};fire('SIGNED_IN');return Promise.resolve({data:{session:ses},error:null})},
   signOut(){ses=null;fire('SIGNED_OUT');return Promise.resolve({error:null})},
   updateUser(c){window.__upd=(window.__upd||[]).concat([c]);if(c.data&&ses)ses.user.user_metadata=Object.assign({},ses.user.user_metadata,c.data);return Promise.resolve({data:{user:ses&&ses.user},error:null})},
   resetPasswordForEmail(e,o){window.__reset=[e,o];return Promise.resolve({data:{},error:null})}}:{},
 from(t){let bl=false,mine=false,op='select';const q={select(){return q},not(){return q},order(){return q},is(){return q},
  eq(k,v){if(k==='binh_luan'&&v===true)bl=true;if(k==='user_id')mine=true;if(op==='delete')window.__del=(window.__del||[]).concat([v]);return q},
  limit(){return Promise.resolve({data:t==='bong_bong'?(window.__bb||[]):mine?(window.__mine||[]):bl?(window.__bl||[]):(window.__rows||[]),error:null})},
  insert(r){op='insert';if(ban)window.__insBan=(window.__insBan||[]).concat(r);else window.__ins=(window.__ins||[]).concat(r);return q},
  delete(){op='delete';return q},
  then(ok,no){const res=op==='insert'?{data:[{id:900,ten:'Lan',tao_luc:'2026-11-30T10:00:00Z'}],error:null}:op==='delete'?{error:null}:t==='luot_thich'&&window.__likes?{data:window.__likes,error:null}:{data:null,error:{message:'missing'}};return Promise.resolve(res).then(ok,no)}};return q},
 rpc(fn,a){window.__rpc=(window.__rpc||[]).concat([a]);const r=(window.__likes||[]).find(x=>x.slug===a.p_slug)||{so:0};r.so=Math.max(0,r.so+a.p_cong);return Promise.resolve({data:r.so,error:null})}}}};`;
const URL = `http://localhost:${PORT}/#bai-cach-don-dung-luong-macbook`;
let failed = 0; const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : '  got: ' + JSON.stringify(got)}`); if (!ok) failed++; };

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const b = await chromium.launch(), errs = [];
  async function open(online, setup, rest) {
    rest = rest || null;
    const p = await (await b.newContext()).newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.route('**/config.js', r => r.fulfill({ contentType:'text/javascript', body: online ? 'window.DUYEN_SB={url:"https://x.supabase.co",key:"k"}' : 'window.DUYEN_SB={url:"",key:""}' }));
    await p.route('**/supabase.js', r => r.fulfill({ contentType:'text/javascript', body: online ? FAKE : '' }));
    await p.route('**/rest/v1/**', r => rest ? r.fulfill({ contentType:'application/json', body: JSON.stringify(rest(r.request().url())) }) : r.abort());
    if (setup) await p.addInitScript(setup);
    await p.goto(URL); await p.waitForTimeout(1200); return p;
  }

  let p = await open(false);
  const all = await p.evaluate(() => BOOKS.map(y => (buildBook(y), flow.innerText)).join(' '));
  check('no template placeholders in any book', !/\[(LỜI|ẢNH)/.test(all), all.match(/\[[^\]]+\]/));
  check('no raw [text](link) markup left in any book', !/\]\(https?:/.test(all), all.match(/.{20}\]\(https?:.{20}/));
  const media = await p.evaluate(() => { const b = POSTS.find(x => x.s === 'cach-don-dung-luong-macbook'); buildBook(bookOf(b));
    const v = document.querySelector('#p-cach-don-dung-luong-macbook [data-yt]'); const out = { yt: v && v.dataset.yt }; v && v.click();
    const f = document.querySelector('#p-cach-don-dung-luong-macbook iframe'); out.ifr = f && f.src;
    const n = POSTS.find(x => x.s === 'cach-nha-ngheo-hoc-tieng-nhat'); buildBook(bookOf(n));
    out.a = [...document.querySelectorAll('#p-cach-nha-ngheo-hoc-tieng-nhat a.lien-ket')].map(a => a.textContent + '|' + a.target); return out; });
  check('youtube link becomes a click-to-play video', media.yt === 'wee9U_bLc_4' && /youtube-nocookie\.com\/embed\/wee9U_bLc_4/.test(media.ifr), media);
  check('links in posts are clickable and open a new tab', media.a.includes('đây|_blank') && media.a.includes('https://nyaa.land/|_blank'), media.a);
  await p.evaluate(() => openBook(bookOf(POSTS[0]), POSTS[0].s)); await p.waitForTimeout(300);
  await p.evaluate(() => { location.hash = '#nuoc'; }); await p.waitForTimeout(400); await p.evaluate(() => { location.hash = '#bai-cach-don-dung-luong-macbook'; }); await p.waitForTimeout(800);
  const one = await p.evaluate(() => ({ y: B.year, n: document.querySelectorAll('#flow .bai').length, all: POSTS.length, at: currentPost() && currentPost().dataset.slug }));
  check('a post link opens the one book with every post, at that post', one.y === 'tat-ca' && one.n === one.all && one.at === 'cach-don-dung-luong-macbook', one);
  await p.evaluate(() => { location.hash = '#sach-nk-2022'; }); await p.waitForTimeout(1300);
  check('old per-year diary link lands in the single diary', await p.evaluate(() => B.year === 'nhat-ky' && location.hash === '#sach-nhat-ky' && !BOOKS.some(k => k.startsWith('nk-'))));
  await p.evaluate(() => { location.hash = '#bai-cach-don-dung-luong-macbook'; }); await p.waitForTimeout(800);
  check('reading log loads from read.js', await p.evaluate(() => READ.length > 0 && (buildBook('doc-sach'), !!document.getElementById('p-so-doc'))));
  await p.evaluate(() => openBook(bookOf(POSTS[0]), POSTS[0].s)); await p.waitForTimeout(300);
  const meta = await p.evaluate(() => ['description', 'og:title', 'og:image', 'twitter:card'].every(n => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)));
  check('share meta tags present', meta);
  check('tab title shows the post', (await p.title()).startsWith(await p.evaluate(() => POSTS[0].t)), await p.title());
  check('bottom bar has share for the post being read', await p.evaluate(() => !document.getElementById('b-chia').hidden));
  check('like button hidden without Supabase', await p.evaluate(() => document.getElementById('b-thich').hidden));
  await p.click('#b-chia'); await p.waitForTimeout(200);
  check('share button reacts', await p.evaluate(() => document.getElementById('b-chia').classList.contains('xong') && !!document.getElementById('bao').textContent), await p.textContent('#bao'));
  for (const f of ['favicon.svg', 'favicon.png', 'apple-touch-icon.png', 'og.jpg']) check(`${f} served`, (await p.request.get(`http://localhost:${PORT}/${f}`)).ok());
  check('no comment button without Supabase', await p.evaluate(() => document.getElementById('b-nhan').hidden));
  check('the old paper note form is gone', await p.evaluate(() => !document.getElementById('form') && !document.getElementById('dan-len')));
  // desktop: contents + page slider in the bottom bar
  await p.click('#nut-muc-2'); await p.waitForTimeout(150);
  const muc = await p.evaluate(() => { const m = document.getElementById('muc'), r = m.getBoundingClientRect(), k = document.querySelector('.book').getBoundingClientRect();
    return { open: !m.hidden && r.width > 100, leftPage: r.right <= k.left + k.width / 2 + 16, n: document.querySelectorAll('#muc-ds button').length, focus: document.activeElement.closest('#muc') !== null }; });
  check('desktop: contents button opens the contents over the left page', muc.open && muc.leftPage && muc.n > 1 && muc.focus, muc);
  const dich = await p.evaluate(() => { const bs = [...document.querySelectorAll('#muc-ds button')], b = bs[bs.length - 1]; b.click(); return +b.dataset.p; }); await p.waitForTimeout(200);
  check('desktop: picking a post in the contents jumps there', await p.evaluate(d => document.getElementById('muc').hidden && B.page === d - d % 2, dich), dich);
  await p.click('#nut-muc-2'); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check('desktop: Escape closes the contents back to its button', await p.evaluate(() => document.getElementById('muc').hidden && document.activeElement.id === 'nut-muc-2'));
  const tr = await p.evaluate(() => { const t = document.getElementById('truot-2'); t.value = 1; t.dispatchEvent(new Event('input')); const lbl = document.getElementById('so-trang').textContent;
    t.dispatchEvent(new Event('change')); return { vis: !t.hidden && t.getBoundingClientRect().width > 50, max: +t.max, pages: Math.ceil(B.pages / 2), lbl, page: B.page }; });
  check('desktop: page slider previews and jumps to a spread', tr.vis && tr.max === tr.pages && /1 \//.test(tr.lbl) && tr.page === 0, tr);

  p = await open(true, `window.__rows=[{slug:'cach-don-dung-luong-macbook',ten:'Mai',loi:'hello'}];`);
  check('an old pinned note still shows once', (await p.textContent('#b-an')) === 'Ẩn lời nhắn (1)', await p.textContent('#b-an'));
  check('pinned notes never say waiting', !/chờ/.test(await p.textContent('#giay')), await p.textContent('#giay'));
  await p.click('#b-nhan'); await p.waitForTimeout(150);
  check('bottom-bar button opens the comment card for the post being read', await p.isVisible('#bl-hop') && await p.evaluate(() => blSlug === currentPost().dataset.slug && document.activeElement.id === 'bl-loi'));
  check('no "waiting for Duyên" / "shows right away" hints in the card', !/chờ|duyệt|hiện lên liền|hiện liền/.test(await p.textContent('#bl-hop')), await p.textContent('#bl-hop'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check('closing the card goes back to the bottom-bar button', await p.evaluate(() => document.activeElement.id === 'b-nhan'));

  p = await open(true, `window.__rows=[{slug:'cach-don-dung-luong-macbook',ten:'Mai',loi:'hay quá',tra_loi:'<b>cảm ơn</b> nha'}];`);
  const rep = await p.evaluate(() => { const t = document.querySelector('#giay .tl-duyen'); return t && [t.textContent, t.querySelector('b') === null]; });
  check("Duyên's reply shows under the note, escaped", rep && rep[0] === 'Duyên: <b>cảm ơn</b> nha' && rep[1], rep);

  p = await open(true, `window.__likes=[{slug:'cach-don-dung-luong-macbook',so:3}]`);
  const like = () => p.evaluate(() => { const b = document.getElementById('b-thich'); return [b.hidden, b.getAttribute('aria-pressed'), b.querySelector('.so-thich').textContent]; });
  check('like count shows from Supabase', JSON.stringify(await like()) === '[false,"false","3"]', await like());
  await p.evaluate(() => document.getElementById('b-thich').click()); await p.waitForTimeout(200);
  check('like adds one', JSON.stringify(await like()) === '[false,"true","4"]', await like());
  await p.evaluate(() => document.getElementById('b-thich').click()); await p.waitForTimeout(200);
  check('unlike removes it', JSON.stringify(await like()) === '[false,"false","3"]' && JSON.stringify(await p.evaluate(() => window.__rpc.map(a => a.p_cong))) === '[1,-1]', await like());



  p = await open(true);
  const desk = await p.evaluate(async () => { location.hash = '#nuoc'; await new Promise(r => setTimeout(r, 500));
    const h = [...document.querySelectorAll('#hoa .hoa')], d = document.getElementById('doi'), L = [document.body.dataset.light];
    d.click(); L.push(document.body.dataset.light); d.click(); L.push(document.body.dataset.light);
    return { n: h.length, shown: h.filter(a => getComputedStyle(a.querySelector('.nhan')).display !== 'none').length, L, size: d.offsetWidth }; });
  check('desktop: no post titles on the pond either', desk.n > 0 && desk.shown === 0, desk);
  check('light toggle: day and afternoon only, small button', !desk.L.includes('toi') && desk.L[0] === desk.L[2] && desk.L[0] !== desk.L[1] && desk.size <= 32, desk);

  // phones: scattered pads with no titles (explore by tapping); book is a straight page you scroll, no page flip
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }), m = await ctx.newPage();
    m.on('pageerror', e => errs.push(e.message));
    await m.route('**/supabase.js', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await m.route('**/rest/v1/**', r => r.abort());
    await m.goto(`http://localhost:${PORT}/`); await m.waitForTimeout(1000);
    const home = await m.evaluate(() => { const h = [...document.querySelectorAll('#hoa .hoa')];
      return { shown: h.filter(a => getComputedStyle(a.querySelector('.nhan')).display !== 'none').length, labelled: h.every(a => a.getAttribute('aria-label')), xs: new Set(h.map(a => a.style.left)).size }; });
    check('phone: no post titles on the pond', home.shown === 0, home);
    check('phone: pads still announce their post', home.labelled);
    check('phone: pads are scattered, not a column', home.xs >= 4, home);

    await m.goto(`http://localhost:${PORT}/#sach-nhat-ky`); await m.waitForTimeout(1200);
    const bk = await m.evaluate(() => ({ tilt: getComputedStyle(book).transform, pages: B.pages, corners: getComputedStyle(document.querySelector('#g-sau')).display, pager: getComputedStyle(document.querySelector('#so-trang')).display, back: !!document.querySelector('.ve') }));
    check('phone: book page is straight', /^matrix\(1, 0, 0, 1,/.test(bk.tilt), bk.tilt);
    check('phone: book turns pages (tap zones present)', bk.pages > 3 && bk.corners !== 'none', bk);
    check('phone: no page counter, no back link', bk.pager === 'none' && !bk.back, bk);
    await m.evaluate(() => showPage(3)); await m.waitForTimeout(400);
    const box = await m.evaluate(() => { const r = document.querySelector('#book .trang').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await m.touchscreen.tap(box[0], box[1]); await m.waitForTimeout(350);
    check('phone: tapping the middle shows the reading bar', await m.evaluate(() => book.classList.contains('chrome') && getComputedStyle(document.querySelector('.thanh.duoi-sach')).visibility === 'visible'));
    await m.evaluate(() => { const r = document.getElementById('truot'); r.value = r.max; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); }); await m.waitForTimeout(200);
    check('phone: slider jumps to the last page', await m.evaluate(() => B.page === B.pages - 1), await m.evaluate(() => [B.page, B.pages]));
    await m.click('#nut-muc'); await m.waitForTimeout(150);
    const toc = await m.evaluate(() => ({ open: !document.getElementById('muc').hidden, items: document.querySelectorAll('#muc-ds button').length }));
    check('phone: contents panel lists the posts', toc.open && toc.items > 1, toc);
    await m.click('#muc-ds button'); await m.waitForTimeout(200);
    check('phone: picking a post jumps there and closes the panel', await m.evaluate(() => document.getElementById('muc').hidden && !book.classList.contains('chrome') && B.page < B.pages - 1));
    await ctx.close(); }

  // comments at the end of a post: friends sign in and show right away, anonymous ones wait for Duyên
  { const BLROWS = `window.__bl=[{id:5,slug:'cach-don-dung-luong-macbook',ten:'Mai',loi:'hay <b>x</b>',tra_loi:'cảm ơn nha',tao_luc:'2026-11-02T10:00:00Z',cua_ban:false},
      {id:6,slug:'cach-don-dung-luong-macbook',ten:'Lan',loi:'mình là bạn',tra_loi:null,tao_luc:'2026-11-03T10:00:00Z',cua_ban:true}];`;
    let c = await open(true, BLROWS);
    const sec = await c.evaluate(() => { const s = document.querySelector('#p-cach-don-dung-luong-macbook .binh-luan');
      return { n: s.querySelectorAll('.bl-mot').length, esc: !s.querySelector('.bl-mot p:not(.bl-tl) b') && /hay <b>x<\/b>/.test(s.textContent), tl: /Duyên cảm ơn nha/.test(s.textContent), ban: s.querySelectorAll('.bl-la').length, xoa: s.querySelectorAll('.bl-xoa').length, nhan: Object.keys(notes).length }; });
    check('comments: listed at the end of the post, text escaped, Duyên\'s reply shown', sec.n === 2 && sec.esc && sec.tl, sec);
    check('comments: friends get the leaf mark, no delete buttons for strangers', sec.ban === 1 && sec.xoa === 0, sec);
    await c.evaluate(() => showPage(pageOf(document.querySelector('#p-cach-don-dung-luong-macbook .bl-viet')))); await c.waitForTimeout(200);
    const nut = await c.evaluate(() => { const r = document.querySelector('#p-cach-don-dung-luong-macbook .bl-viet').getBoundingClientRect(), g = document.querySelector('#g-truoc').getBoundingClientRect(), x = r.left + Math.min(20, r.width / 2), y = r.top + r.height / 2;
      return { x, y, under: x >= g.left && x <= g.right && y >= g.top && y <= g.bottom }; });
    await c.mouse.click(nut.x, nut.y); await c.waitForTimeout(200);
    check('comments: the write button opens the card' + (nut.under ? ' (through the page-turn zone)' : ''), await c.isVisible('#bl-hop') && await c.evaluate(() => document.activeElement.id === 'bl-loi'), nut);
    check('comments: anonymous by default when not signed in', await c.evaluate(() => document.querySelector('[name=bl-la]:checked').value === 'an' && document.getElementById('bl-tk').hidden));
    await c.fill('#bl-loi', 'bình luận ẩn danh'); await c.fill('#bl-ten', 'Hoa'); await c.click('#bl-form button[type=submit]'); await c.waitForTimeout(400);
    check('comments: anonymous comment is sent as a public comment', JSON.stringify(await c.evaluate(() => window.__ins)) === JSON.stringify([{ slug:'cach-don-dung-luong-macbook', ten:'Hoa', loi:'bình luận ẩn danh', cong_khai:true, binh_luan:true }]), await c.evaluate(() => window.__ins));
    check('comments: it shows right away, card closed', await c.isHidden('#bl-hop') && /Hoa\d\d\.\d\d\.\d\dbình luận ẩn danh/.test(await c.textContent('#p-cach-don-dung-luong-macbook .binh-luan')) && !/chờ/.test(await c.textContent('#p-cach-don-dung-luong-macbook .binh-luan')), await c.textContent('#p-cach-don-dung-luong-macbook .binh-luan'));
    await c.evaluate(() => moHop('cach-don-dung-luong-macbook')); await c.evaluate(() => { localStorage.removeItem('duyen-gui-luc'); document.getElementById('bl-web').value = 'http://x'; });
    await c.fill('#bl-loi', 'spam'); await c.click('#bl-form button[type=submit]'); await c.waitForTimeout(200);
    check('comments: honeypot blocks bots', (await c.evaluate(() => window.__ins.length)) === 1);
    await c.context().close();

    c = await open(true, BLROWS);
    await c.evaluate(() => moHop('cach-don-dung-luong-macbook')); await c.click('#bl-hop .bl-che label:first-child'); await c.waitForTimeout(100);
    check('comments: friend mode asks to sign in first', await c.isVisible('#bl-tk') && await c.isHidden('#bl-form'));
    await c.fill('#bl-email', 'lan@vd.com'); await c.fill('#bl-mk', 'saisai'); await c.click('#bl-tk-nut'); await c.waitForTimeout(200);
    check('comments: wrong password is refused', /chưa đúng/.test(await c.textContent('#bl-tk-msg')) && await c.isHidden('#bl-form'));
    await c.fill('#bl-mk', 'matkhau'); await c.click('#bl-tk-nut'); await c.waitForTimeout(300);
    check('comments: signed in, writing as the friend', await c.isHidden('#bl-tk') && /Lan/.test(await c.textContent('#bl-la-ban')) && await c.isHidden('#bl-o-an'));
    await c.fill('#bl-loi', 'mình đọc rồi'); await c.click('#bl-form button[type=submit]'); await c.waitForTimeout(400);
    check('comments: friend comment goes through the signed-in client (no name, no approval fields)', JSON.stringify(await c.evaluate(() => window.__insBan)) === JSON.stringify([{ slug:'cach-don-dung-luong-macbook', loi:'mình đọc rồi', binh_luan:true }]) && !(await c.evaluate(() => window.__ins)), await c.evaluate(() => [window.__insBan, window.__ins]));
    const moi = await c.evaluate(() => { const l = [...document.querySelectorAll('#p-cach-don-dung-luong-macbook .bl-mot')].pop(); return { t: l.textContent, xoa: !!l.querySelector('[data-bl-xoa="900"]'), page: pageOf(l), from: B.page, to: B.page + B.n - 1 }; });
    check('comments: friend comment shows right away with a delete button, on screen', /Lan/.test(moi.t) && !/chờ/.test(moi.t) && moi.xoa && moi.page >= moi.from && moi.page <= moi.to, moi);
    await c.evaluate(() => document.querySelector('[data-bl-xoa="900"]').click()); await c.waitForTimeout(100);
    check('comments: delete asks for a second click', !(await c.evaluate(() => window.__del)) && /lần nữa/.test(await c.evaluate(() => document.querySelector('[data-bl-xoa="900"]').textContent)));
    await c.evaluate(() => document.querySelector('[data-bl-xoa="900"]').click()); await c.waitForTimeout(300);
    check('comments: own comment deleted', JSON.stringify(await c.evaluate(() => window.__del)) === '[900]' && (await c.$$('#p-cach-don-dung-luong-macbook .bl-mot')).length === 2);
    await c.evaluate(() => moHop('cach-don-dung-luong-macbook')); await c.click('#bl-thoat'); await c.waitForTimeout(300);
    check('comments: sign out goes back to the sign-in form', await c.isVisible('#bl-tk') && await c.evaluate(() => BAN === null));
    await c.click('[data-tk=moi]'); await c.evaluate(() => { window.__confirm = true; }); await c.fill('#bl-tk-ten', 'Thu'); await c.fill('#bl-email', 'thu@vd.com'); await c.fill('#bl-mk', 'matkhau2'); await c.click('#bl-tk-nut'); await c.waitForTimeout(200);
    const su = await c.evaluate(() => window.__signup);
    check('comments: sign up sends the name and asks to confirm by email', su && su.options.data.ten === 'Thu' && /thư xác nhận/.test(await c.textContent('#bl-tk-msg')) && await c.isHidden('#bl-form'), su);
    await c.keyboard.press('Escape'); check('comments: Escape closes the card', await c.isHidden('#bl-hop'));
    await c.context().close();

    c = await open(false);
    check('comments: no comment section when Supabase is off', await c.evaluate(() => [...document.querySelectorAll('.binh-luan')].every(s => !s.innerHTML)));
    await c.context().close(); }

  // mailbox: its own page (#thu); anonymous letters are private and gone, friends see theirs + replies beside the paper
  { let c = await open(true);
    await c.click('#nut-thu'); await c.waitForTimeout(900);
    const m = await c.evaluate(() => ({ scene: document.body.dataset.scene, on: document.getElementById('s-thu').classList.contains('on'), hash: location.hash,
      cur: document.getElementById('nut-thu').getAttribute('aria-current'), pop: document.getElementById('bl-hop').hidden, an: document.querySelector('#s-thu [name=ht-la][value=an]').checked,
      list: document.getElementById('ht-cu').hidden, hint: document.getElementById('ht-ghi').textContent, title: document.title }));
    check('mailbox: nav link opens its own page, anonymous by default, no popup', m.scene === 'thu' && m.on && m.hash === '#thu' && m.cur === 'page' && m.pop && m.an && m.list && m.hint === '' && /hộp thư/.test(m.title), m);
    const dai = 'thư '.repeat(150).trim();
    await c.fill('#ht-loi', dai); await c.fill('#ht-ten', 'Hoa'); await c.click('#ht-nut'); await c.waitForTimeout(300);
    check('mailbox: anonymous letter (longer than a comment) is private, no post, not a comment', JSON.stringify(await c.evaluate(() => window.__ins)) === JSON.stringify([{ slug:null, ten:'Hoa', loi:dai, cong_khai:false }]) && /hộp thư/.test(await c.textContent('#ht-msg')) && await c.inputValue('#ht-loi') === '', await c.evaluate(() => window.__ins));
    await c.context().close();
    c = await open(true, `window.__mine=[{id:5,loi:'thư cũ',tra_loi:'cảm ơn <b>nha</b>',tao_luc:'2026-11-20T10:00:00Z'}];`);
    await c.evaluate(() => { location.hash = '#thu'; }); await c.waitForTimeout(900);
    await c.click('#s-thu .bl-che label:first-child'); await c.waitForTimeout(100);
    const tk = await c.evaluate(() => ({ inPage: document.getElementById('ht-tk').contains(document.getElementById('bl-tk')), vis: !document.getElementById('bl-tk').hidden, nut: document.getElementById('ht-nut').hidden, ghi: document.getElementById('bl-tk-ghi').textContent }));
    check('mailbox: friend mode shows the sign-in form on the page, send hidden until signed in', tk.inPage && tk.vis && tk.nut && /đọc lại thư/.test(tk.ghi), tk);
    await c.fill('#bl-email', 'lan@vd.com'); await c.fill('#bl-mk', 'matkhau'); await c.click('#bl-tk-nut'); await c.waitForTimeout(400);
    const ds = await c.evaluate(() => { const el = document.getElementById('ht-cu'); return { vis: !el.hidden, t: el.textContent, esc: !el.querySelector('.thu-tl b + b, .thu-tl p b') && /cảm ơn <b>nha<\/b>/.test(el.textContent),
      ky: document.getElementById('ht-ban').textContent, focus: document.activeElement.id }; });
    check('mailbox: signed-in friend sees their letters with Duyên\'s reply, escaped, signs with their name', ds.vis && /thư cũ/.test(ds.t) && ds.esc && /Lan/.test(ds.ky) && ds.focus === 'ht-loi', ds);
    await c.fill('#ht-loi', 'thư mới'); await c.click('#ht-nut'); await c.waitForTimeout(300);
    const sau = await c.evaluate(() => [...document.querySelectorAll('#ht-cu .thu-mot p:not(.thu-tl)')].map(p => p.textContent));
    check('mailbox: friend letter goes through the signed-in client and tops the list', JSON.stringify(await c.evaluate(() => window.__insBan)) === JSON.stringify([{ slug:null, loi:'thư mới', binh_luan:false }]) && sau[0] === 'thư mới' && sau[1] === 'thư cũ', sau);
    await c.evaluate(() => { location.hash = '#bai-cach-don-dung-luong-macbook'; }); await c.waitForTimeout(1500);
    await c.evaluate(() => document.getElementById('b-nhan').click()); await c.waitForTimeout(150);
    check('mailbox: the account form goes back into the comment card', await c.evaluate(() => document.querySelector('#bl-hop .bl-giay').contains(document.getElementById('bl-tk')) && !document.getElementById('bl-hop').hidden));
    await c.context().close(); }

  // thoughts: every thought is its own bubble (no threads on the site), a few random ones drift; tapping one opens it with likes + comments
  { const BB = `window.__bb=[{id:1,noi_dung:'trời <b>mưa</b> quá',tiep_cua:null,tao_luc:'2026-11-29T10:00:00Z'},{id:2,noi_dung:'mà vẫn thích',tiep_cua:1,tao_luc:'2026-11-29T10:05:00Z'},
      {id:3,noi_dung:'cái khác',tiep_cua:null,tao_luc:'2026-11-20T10:00:00Z'},{id:4,noi_dung:'con của chuỗi đã ẩn',tiep_cua:99,tao_luc:'2026-11-21T10:00:00Z'}];
      window.__likes=[{slug:'bb-1',so:2}];window.__bl=[{id:7,slug:'bb-1',ten:'Mai',loi:'mình cũng vậy',tra_loi:null,tao_luc:'2026-11-29T12:00:00Z',cua_ban:false}];`;
    let c = await open(true, BB);
    await c.evaluate(() => { location.hash = '#nuoc'; }); await c.waitForTimeout(700);
    const ao = await c.evaluate(() => { const bs = [...document.querySelectorAll('#bt-ao .bt-bong')]; return { n: bs.length, ids: [...new Set(bs.map(b => b.dataset.bb))].sort().join(), text: document.getElementById('bt-ao').innerText.trim(), lbl: bs.every(b => /ý nghĩ/.test(b.getAttribute('aria-label'))) }; });
    check('thoughts: a pond full of bubbles, every thought among them, no visible text', ao.n >= 10 && ao.ids === '1,2,3,4' && ao.text === '' && ao.lbl, ao);
    const troiDi = await c.evaluate(() => new Promise(ok => { BAY.forEach(b => { b.cho = 0; b.song = 1e9; }); const p0 = BAY.map(b => [b.px, b.py]);
      setTimeout(() => ok(BAY.filter((b, i) => Math.hypot(b.px - p0[i][0], b.py - p0[i][1]) > .2).length), 1500); }));
    check('thoughts: bubbles drift slowly on the water', troiDi >= 3, troiDi);
    const trenLa = () => c.evaluate(() => { const vat = [...document.querySelectorAll('#hoa > *, #s-nuoc .chao > *')].map(e => e.getBoundingClientRect()).filter(q => q.width);
      return BAY.filter(b => { const k = b.el.getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2; return vat.some(q => x > q.left && x < q.right && y > q.top && y < q.bottom); }).length; });
    check('thoughts: no bubble surfaces on a lily pad or the greeting', (await trenLa()) === 0, await trenLa());
    await c.evaluate(() => { const b = window.__b = BAY.find(x => !x.vo); window.__p = [b.x, b.y]; b.song = 0; });
    const no = await c.waitForFunction(() => window.__b.vo && window.__b.el.classList.contains('vo'), null, { timeout: 4000 }).then(() => ({ vo: true }), () => ({ vo: false }));
    await c.waitForFunction(() => !window.__b.vo, null, { timeout: 4000 }).catch(() => {});
    const lai = await c.evaluate(() => { const b = window.__b; return { vo: b.vo, cho: Math.hypot(b.x - window.__p[0], b.y - window.__p[1]) > 1 }; });
    check('thoughts: a bubble pops when its time is up and another surfaces elsewhere', no.vo && !lai.vo && lai.cho, [no, lai]);
    await c.evaluate(() => { BAY.forEach(b => { b.v = 0; b.song = 1e9; b.vx = b.vy = 0; }); }); await c.waitForTimeout(100);
    await c.evaluate(() => { const b = document.querySelector('.bt-bong[data-bb="1"]'); b.click(); }); await c.waitForSelector('#bt-giay:not([hidden])', { timeout: 3000 }).catch(() => {});
    const giay = await c.evaluate(() => ({ open: !document.getElementById('bt-giay').hidden, n: document.querySelectorAll('#bt-ds .bt-mot').length, esc: !document.querySelector('#bt-ds b') && /trời <b>mưa<\/b> quá/.test(document.getElementById('bt-ds').textContent),
      like: document.querySelector('#bt-thich .so-thich').textContent, bl: /mình cũng vậy/.test(document.getElementById('bt-bl').textContent), hash: location.hash }));
    check('thoughts: tapping a bubble opens just that thought, escaped, with likes and comments', giay.open && giay.n === 1 && giay.esc && giay.like === '2' && giay.bl && giay.hash === '#bb-1', giay);
    await c.click('#bt-thich'); await c.waitForTimeout(200);
    check('thoughts: like uses the thought slug', JSON.stringify(await c.evaluate(() => window.__rpc)) === '[{"p_slug":"bb-1","p_cong":1}]' && (await c.textContent('#bt-thich .so-thich')) === '3');
    await c.click('#bt-bl .bl-viet'); await c.waitForTimeout(200);
    await c.fill('#bl-loi', 'trả lời ý nghĩ'); await c.click('#bl-form button[type=submit]'); await c.waitForTimeout(400);
    check('thoughts: a reply is a comment on bb-<id>, shows right away in the slip', JSON.stringify((await c.evaluate(() => window.__ins))[0]) === JSON.stringify({ slug:'bb-1', ten:null, loi:'trả lời ý nghĩ', cong_khai:true, binh_luan:true })
      && /trả lời ý nghĩ/.test(await c.textContent('#bt-bl')) && await c.isVisible('#bt-giay'), await c.evaluate(() => window.__ins));
    await c.keyboard.press('Escape'); await c.waitForTimeout(100);
    check('thoughts: Escape closes the slip and clears the link', await c.isHidden('#bt-giay') && (await c.evaluate(() => location.hash)) === '', await c.evaluate(() => location.hash));
    await c.context().close();
    c = await open(true, BB); await c.evaluate(() => { location.hash = '#bb-2'; }); await c.waitForTimeout(1400);
    check('thoughts: a #bb-<id> link opens that thought on the pond (a former thread child too)', await c.evaluate(() => document.body.dataset.scene === 'nuoc' && !document.getElementById('bt-giay').hidden && document.getElementById('bt-ds').textContent.includes('mà vẫn thích') && !document.getElementById('bt-ds').textContent.includes('mưa')));
    await c.context().close();
    c = await open(true); await c.evaluate(() => { location.hash = '#nuoc'; }); await c.waitForTimeout(700);
    check('thoughts: no bubbles when there are none (or no table yet)', (await c.$$('#bt-ao .bt-bong')).length === 0);
    await c.context().close(); }

  // admin page: fake supabase with auth; window.__admin decides whether la_quan_tri() says yes
  // friends' notebook (ban-be.html): cover -> sign in -> letters / comments / account, all through the friend client
  { const FR = `window.__mine=[{id:5,slug:null,loi:'thư cũ',tra_loi:'cảm ơn <b>nha</b>',tra_loi_luc:'2026-11-30T09:00:00Z',tao_luc:'2026-11-20T10:00:00Z',binh_luan:false,da_duyet:false},
      {id:6,slug:'cach-don-dung-luong-macbook',loi:'<i>hay</i> quá',tra_loi:null,tao_luc:'2026-11-21T10:00:00Z',binh_luan:true,da_duyet:true},
      {id:7,slug:'bb-3',loi:'ý nghĩ hay',tra_loi:'hihi',tra_loi_luc:'2026-11-29T09:00:00Z',tao_luc:'2026-11-22T10:00:00Z',binh_luan:true,da_duyet:true}];
      window.__rows=[{slug:'cach-don-dung-luong-macbook',tieu_de:'cách dọn dung lượng macbook'}];window.__bb=[{id:3,noi_dung:'trời mưa'}];`;
    const banBe = async (hash, setup) => { const f = await (await b.newContext({ reducedMotion: 'reduce' })).newPage(); f.on('pageerror', e => errs.push(e.message));
      await f.route('**/config.js', r => r.fulfill({ contentType:'text/javascript', body: 'window.DUYEN_SB={url:"https://x.supabase.co",key:"k"}' }));
      await f.route('**/supabase.js', r => r.fulfill({ contentType:'text/javascript', body: FAKE }));
      await f.route('**/ban-be.html', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/ integrity="[^"]+"/, '') }); });
      await f.addInitScript(FR + (setup || '')); await f.goto(`http://localhost:${PORT}/ban-be.html${hash || ''}`); await f.waitForTimeout(400); return f; };
    check('friends page: supabase-js pinned with SRI', /supabase-js@2\.45\.4\/dist\/umd\/supabase\.js" integrity="sha384-/.test(fs.readFileSync(path.join(ROOT, 'ban-be.html'), 'utf8')));
    let f = await banBe();
    check('friends page: cover first, notebook locked', await f.isVisible('#dang-nhap') && await f.evaluate(() => document.querySelector('main').inert && document.getElementById('khu').hidden));
    await f.fill('#email', 'lan@vd.com'); await f.fill('#mat-khau', 'saisai'); await f.click('#nut-vao'); await f.waitForTimeout(200);
    check('friends page: wrong password is refused on the cover', /chưa đúng/.test(await f.textContent('#bao-dn')) && await f.isVisible('#dang-nhap'));
    await f.fill('#mat-khau', 'matkhau'); await f.click('#nut-vao'); await f.waitForTimeout(500);
    const vao = await f.evaluate(() => ({ cover: document.getElementById('cong').hidden, h1: document.getElementById('ten-toi').textContent, tab: document.querySelector('#khu [aria-pressed=true]').dataset.khu,
      thu: [...document.querySelectorAll('#thu-ds .the-qt')].map(l => l.textContent.replace(/\s+/g, ' ')), esc: !document.querySelector('#thu-ds .tl-qt b + b') && /cảm ơn <b>nha<\/b>/.test(document.getElementById('thu-ds').textContent), moi: !!document.querySelector('#thu-ds .moi-qt'), badgeBL: document.getElementById('moi-bl').textContent }));
    check('friends page: signed in, the notebook is theirs, letters first with Duyên\'s reply (escaped, marked new)', vao.cover && vao.h1 === 'góc của Lan' && vao.tab === 'thu' && vao.thu.length === 1 && /thư cũ/.test(vao.thu[0]) && vao.esc && vao.moi && vao.badgeBL === '1', vao);
    await f.fill('#thu-viet', 'thư mới nè'); await f.click('#thu-form [type=submit]'); await f.waitForTimeout(300);
    check('friends page: a new letter goes through the friend client as private and tops the list', JSON.stringify(await f.evaluate(() => window.__insBan)) === JSON.stringify([{ slug:null, loi:'thư mới nè', binh_luan:false }])
      && /thư mới nè/.test(await f.textContent('#thu-ds .the-qt:first-child')) && /hộp thư/.test(await f.textContent('#bao-thu')));
    await f.click('#khu [data-khu=binh-luan]'); await f.waitForTimeout(150);
    const bl = await f.evaluate(() => ({ hash: location.hash, n: document.querySelectorAll('#bl-ds .the-qt').length, links: [...document.querySelectorAll('#bl-ds .meta-qt a')].map(a => a.getAttribute('href') + '|' + a.textContent),
      esc: !document.querySelector('#bl-ds .loi-qt i'), badge: document.getElementById('moi-bl').hidden }));
    check('friends page: comments list links back to the post / thought by title, escaped; opening clears the badge', bl.hash === '#binh-luan' && bl.n === 2 && bl.esc && bl.badge
      && bl.links.includes('./#bai-cach-don-dung-luong-macbook|cách dọn dung lượng macbook') && bl.links.includes('./#bb-3|“trời mưa”'), bl);
    await f.click('[data-xoa="6"]'); await f.waitForTimeout(100);
    check('friends page: delete asks for a second click', !(await f.evaluate(() => window.__del)) && /lần nữa/.test(await f.textContent('[data-xoa="6"]')));
    await f.click('[data-xoa="6"]'); await f.waitForTimeout(200);
    check('friends page: own comment deleted', JSON.stringify(await f.evaluate(() => window.__del)) === '[6]' && (await f.$$('#bl-ds .the-qt')).length === 1);
    await f.click('#khu [data-khu=tai-khoan]'); await f.fill('#tk-ten', 'Lan Anh'); await f.click('#tk-ten-form [type=submit]'); await f.waitForTimeout(150);
    check('friends page: rename updates the account name and the header', JSON.stringify(await f.evaluate(() => window.__upd)) === '[{"data":{"ten":"Lan Anh"}}]' && (await f.textContent('#ten-toi')) === 'góc của Lan Anh');
    await f.fill('#tk-mk', '123'); await f.click('#tk-mk-form [type=submit]'); await f.waitForTimeout(100);
    check('friends page: short new password refused', /6 ký tự/.test(await f.textContent('#bao-mk')) && (await f.evaluate(() => window.__upd.length)) === 1);
    await f.click('#dang-xuat'); await f.waitForTimeout(300);
    check('friends page: closing the notebook signs out and clears it', await f.isVisible('#dang-nhap') && await f.evaluate(() => !document.getElementById('thu-ds').innerHTML && document.getElementById('khu').hidden));
    await f.context().close();
    f = await banBe('#quen');
    check('friends page: #quen opens the forgot-password cover', await f.isHidden('#o-mk') && /đặt lại/.test(await f.textContent('#nut-vao')));
    await f.fill('#email', 'lan@vd.com'); await f.click('#nut-vao'); await f.waitForTimeout(200);
    const rs = await f.evaluate(() => window.__reset);
    check('friends page: reset link comes back to this page', rs && rs[0] === 'lan@vd.com' && /\/ban-be\.html$/.test(rs[1].redirectTo) && /link đặt lại/.test(await f.textContent('#bao-dn')), rs);
    await f.click('#nut-quen'); await f.click('[data-che=moi]'); await f.fill('#ten', 'Thu'); await f.fill('#email', 'thu@vd.com'); await f.fill('#mat-khau', 'matkhau2');
    await f.evaluate(() => { window.__confirm = true; }); await f.click('#nut-vao'); await f.waitForTimeout(200);
    const su = await f.evaluate(() => window.__signup);
    check('friends page: sign up sends the name and asks to confirm by email', su && su.options.data.ten === 'Thu' && /\/ban-be\.html$/.test(su.options.emailRedirectTo) && /thư xác nhận/.test(await f.textContent('#bao-dn')), su);
    await f.context().close(); }

  const FAKE_QT = `(function(){let ses=null;const rows=[
   {id:1,slug:'cach-don-dung-luong-macbook',ten:'Mai',loi:'<img src=x onerror=alert(1)>chờ',cong_khai:true,da_duyet:false,tao_luc:'2026-11-20T10:00:00Z',tra_loi:null,tra_loi_luc:null},
   {id:2,slug:'cach-don-dung-luong-macbook',ten:null,loi:'đang hiện',cong_khai:true,da_duyet:true,tao_luc:'2026-11-19T10:00:00Z',tra_loi:null,tra_loi_luc:null},
   {id:3,slug:null,ten:null,loi:'thư riêng',cong_khai:false,da_duyet:false,tao_luc:'2026-11-18T10:00:00Z',tra_loi:null,tra_loi_luc:null}];
   const T={loi_nhan:rows,
    bai_viet:[{slug:'bai-cu',tieu_de:'bài cũ',ngay:'2024-03-01',muc:'diary',doan:['một','hai'],cau_noi_bat:null,anh:null,anh_mo_ta:null,an:false},
              {slug:'nhap',tieu_de:'bài nháp',ngay:'2025-01-01',muc:'notes',doan:['x'],cau_noi_bat:null,anh:null,anh_mo_ta:null,an:true}],
    bong_bong:[{id:20,noi_dung:'ý nghĩ <i>đầu</i>',tiep_cua:null,an:false,tao_luc:'2026-11-29T10:00:00Z'},{id:21,noi_dung:'viết tiếp',tiep_cua:20,an:false,tao_luc:'2026-11-29T11:00:00Z'},
               {id:22,noi_dung:'đang ẩn',tiep_cua:null,an:true,tao_luc:'2026-11-20T10:00:00Z'}],
    sach_doc:[{id:10,ten:'Sách A',tac_gia:'B',dang_doc:true,nam:null,diem:null,doc_lai:false,thu_tu:0},{id:11,ten:'Sách C',tac_gia:null,dang_doc:false,nam:2025,diem:4.5,doc_lai:true,thu_tu:1}]};
   window.__ops=[];window.__T=T;
   window.supabase={createClient(){return{
    auth:{getSession(){return Promise.resolve({data:{session:ses}})},
     signInWithPassword(c){if(c.password!=='dung')return Promise.resolve({data:{},error:{message:'Invalid login credentials',status:400}});ses={user:{email:c.email}};return Promise.resolve({data:{session:ses},error:null})},
     signOut(){ses=null;return Promise.resolve({})}},
    rpc(fn){return Promise.resolve({data:fn==='la_quan_tri'&&!!window.__admin,error:null})},
    from(t){const rows=T[t];let op='select',val=null,id=null,key='id';const q={select(){return q},order(){return q},limit(){return q},
     update(v){op='update';val=v;return q},delete(){op='delete';return q},insert(v){op='insert';val=v;return q},eq(k,v){key=k;id=v;return q},in(k,v){key=k;id=v[0];window.__in=v;return q},
     then(ok,no){window.__ops.push([op,id,val]);window.__bang=t;let data=rows;
      if(op==='insert'){const r=Object.assign({id:100+rows.length},val);rows.push(r);data=[r]}
      if(op==='update'){const r=rows.find(x=>x[key]===id);Object.assign(r,val);data=[r]}
      if(op==='delete'){const i=rows.findIndex(x=>x[key]===id);data=rows.splice(i,1)}
      return Promise.resolve({data,error:null}).then(ok,no)}};return q}}}};})();`;
  async function admin(isAdmin) { const q = await (await b.newContext()).newPage(); q.on('pageerror', e => errs.push(e.message)); q.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
    await q.route('**/config.js', r => r.fulfill({ contentType:'text/javascript', body:'window.DUYEN_SB={url:"https://x.supabase.co",key:"k"}' }));
    await q.route('**/supabase.js', r => r.fulfill({ contentType:'text/javascript', body: FAKE_QT }));
    // the real page pins supabase-js with SRI; serve it without that so the fake loads
    await q.route('**/quan-tri.html', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(/ integrity="[^"]+"/, '') }); });
    await q.addInitScript(`window.__admin=${isAdmin}`); await q.goto(`http://localhost:${PORT}/quan-tri.html`); await q.waitForTimeout(400); return q; }
  let q = await admin(false);
  check('admin: supabase-js pinned with SRI', /supabase-js@2\.45\.4\/dist\/umd\/supabase\.js" integrity="sha384-/.test(fs.readFileSync(path.join(ROOT, 'quan-tri.html'), 'utf8')));
  check('admin: login form first', await q.isVisible('#dang-nhap') && !(await q.isVisible('#hop')));
  await q.click('#xem-mk'); check('admin: show-password toggle', (await q.getAttribute('#mat-khau','type')) === 'text'); await q.click('#xem-mk');
  check('admin: page is not indexed', await q.evaluate(() => /noindex/.test(document.querySelector('meta[name=robots]').content)));
  await q.fill('#email', 'a@b.c'); await q.fill('#mat-khau', 'sai'); await q.click('#nut-vao'); await q.waitForTimeout(200);
  check('admin: wrong password is refused', /Sai/.test(await q.textContent('#bao-dn')) && !(await q.isVisible('#hop')));
  await q.fill('#mat-khau', 'dung'); await q.click('#nut-vao'); await q.waitForTimeout(200);
  check('admin: a non-admin account is turned away', /không phải/.test(await q.textContent('#bao-dn')) && !(await q.isVisible('#hop')));
  q = await admin(true);
  await q.fill('#email', 'a@b.c'); await q.fill('#mat-khau', 'dung'); await q.click('#nut-vao'); await q.waitForTimeout(300);
  // thoughts: the notebook opens on the quick-capture box
  check('thoughts admin: opens first, threads listed, text escaped', await q.isVisible('#nghi') && await q.evaluate(() => document.activeElement.id !== 'x') && (await q.$$('#bb-ds .chuoi-bb')).length === 2
    && (await q.$$('#bb-ds .chuoi-bb:first-child ol > li')).length === 2 && !(await q.$('#bb-ds p i')) && await q.isVisible('.an-bb'), await q.textContent('#bb-ds'));
  check('thoughts admin: mailbox badge still loads', (await q.textContent('#so-cho')) === '1', await q.textContent('#so-cho'));
  await q.fill('#bb-viet', 'nghĩ vu vơ'); await q.reload(); await q.waitForTimeout(400);
  check('thoughts admin: unsent draft survives a reload', (await q.inputValue('#bb-viet')) === 'nghĩ vu vơ');
  if (await q.isVisible('#dang-nhap')){ await q.fill('#email', 'a@b.c'); await q.fill('#mat-khau', 'dung'); await q.click('#nut-vao'); await q.waitForTimeout(300); }
  await q.press('#bb-viet', 'Control+Enter'); await q.waitForTimeout(200);
  let bo = await q.evaluate(() => [__bang].concat(__ops.filter(o => o[0] === 'insert').pop()));
  check('thoughts admin: Ctrl+Enter floats a new thought', bo[0] === 'bong_bong' && bo[3].noi_dung === 'nghĩ vu vơ' && bo[3].tiep_cua === null && (await q.inputValue('#bb-viet')) === '' && /Floating on the pond/.test(await q.textContent('#bao-bb')), bo);
  await q.click('#bb-ds [data-tiep="20"]'); await q.fill('#bb-viet', 'rồi sao nữa'); await q.click('#bb-gui'); await q.waitForTimeout(200);
  bo = await q.evaluate(() => __ops.filter(o => o[0] === 'insert').pop());
  check('thoughts admin: + continue adds to that thread', bo[2].tiep_cua === 20 && bo[2].noi_dung === 'rồi sao nữa' && await q.isHidden('#bb-tiep'), bo);
  await q.fill('#bb-viet', Array(90).fill('chữ').join(' '));
  check('thoughts admin: a long one offers to become a post', await q.isVisible('#bb-dai'));
  await q.click('#bb-thanh-bai'); await q.waitForTimeout(200);
  check('thoughts admin: "make it a post" moves the text into the editor', await q.isVisible('#soan') && (await q.inputValue('#s-noi-dung')).startsWith('chữ chữ') && (await q.evaluate(() => localStorage.getItem('duyen-bb-nhap'))) === null);
  await q.click('#soan-ve'); await q.click('#soan-ve'); await q.click('[data-khu=nghi]'); await q.waitForTimeout(200);
  await q.click('[data-chuoi="20"] [data-an-bb]'); await q.waitForTimeout(200);
  check('thoughts admin: hide hides the whole thread', JSON.stringify(await q.evaluate(() => [__ops.filter(o => o[0] === 'update').pop()[2], window.__in])) === '[{"an":true},[20,21,104]]', await q.evaluate(() => [__ops.filter(o => o[0] === 'update').pop(), window.__in]));
  await q.click('[data-khu=hop]'); await q.waitForTimeout(300);
  check('admin: waiting notes listed, text escaped', await q.isVisible('#hop') && (await q.$$('#ds .the-qt')).length === 1 && !(await q.$('#ds img')) && /waiting/.test(await q.textContent('#ds')), await q.textContent('#ds'));
  check('admin: tab counts', (await q.$$eval('.tab-qt .dem-qt', e => e.map(x => x.textContent).join())) === '1,1,1,3', await q.$$eval('.tab-qt .dem-qt', e => e.map(x => x.textContent).join()));
  await q.click('[data-viec=duyet]'); await q.waitForTimeout(200);
  check('admin: approve sets da_duyet and moves it out of waiting', JSON.stringify((await q.evaluate(() => __ops)).pop()) === '["update",1,{"da_duyet":true}]' && (await q.$$('#ds .the-qt')).length === 0);
  await q.click('[data-loc=hien]'); await q.click('[data-id="1"] [data-viec=tra-loi]'); await q.fill('#tl-1', 'cảm ơn nha'); await q.click('[data-id="1"] [data-viec=luu-tl]'); await q.waitForTimeout(200);
  const op = (await q.evaluate(() => __ops)).pop();
  check('admin: reply is saved', op[0] === 'update' && op[1] === 1 && op[2].tra_loi === 'cảm ơn nha' && !!op[2].tra_loi_luc && /cảm ơn nha/.test(await q.textContent('[data-id="1"] .tl-qt')), op);
  await q.click('[data-id="2"] [data-viec=an]'); await q.waitForTimeout(200);
  check('admin: hide clears da_duyet', JSON.stringify((await q.evaluate(() => __ops)).pop()) === '["update",2,{"da_duyet":false}]');
  await q.click('[data-loc=rieng]'); await q.click('[data-id="3"] [data-viec=xoa]'); await q.waitForTimeout(100);
  check('admin: delete asks for a second click', (await q.evaluate(() => __ops)).pop()[0] !== 'delete' && /Sure\?/.test(await q.textContent('[data-id="3"]')));
  await q.click('[data-id="3"] [data-viec=xoa]'); await q.waitForTimeout(200);
  check('admin: second click deletes', JSON.stringify((await q.evaluate(() => __ops)).pop()) === '["delete",3,null]' && !(await q.$('[data-id="3"]')));

  // posts + reading log from Supabase (bai_viet, sach_doc) replace the built-in copy; a hidden post isn't served by RLS so it simply isn't there
  p = await open(true, null, u => /bai_viet/.test(u)
    ? [{ slug:'bai-moi', tieu_de:'bài mới từ supabase', ngay:'2026-11-25', muc:'diary', doan:['đoạn một <b>x</b>', 'đoạn hai'], cau_noi_bat:'đoạn hai', anh:null, anh_mo_ta:null },
       { slug:'cach-don-dung-luong-macbook', tieu_de:'macbook (đã sửa)', ngay:'2026-02-20', muc:'notes', doan:['sửa rồi'], cau_noi_bat:null, anh:null, anh_mo_ta:null }]
    : [{ ten:'Sách A', tac_gia:'Ai đó', dang_doc:true, nam:null, diem:null, doc_lai:false }, { ten:'Sách B', tac_gia:'', dang_doc:false, nam:2026, diem:4.5, doc_lai:true }]);
  const sb = await p.evaluate(() => ({ n: POSTS.length, t: POSTS.map(x => x.t), read: READ.map(b => b.t + (b.st || '') + (b.y || '') + (b.r || '') + (b.lai || '')), books: BOOKS }));
  check('posts come from Supabase when it answers', sb.n === 2 && sb.t.includes('macbook (đã sửa)') && sb.books.includes('nhat-ky'), sb);
  check('reading log comes from Supabase', JSON.stringify(sb.read) === JSON.stringify(['Sách Adoc', 'Sách B20264.51']), sb.read);
  await p.evaluate(() => { location.hash = '#bai-bai-moi'; }); await p.waitForTimeout(600);
  check('a new post from Supabase opens by its link, text escaped', await p.evaluate(() => { const a = document.getElementById('p-bai-moi'); return !!a && /đoạn một <b>x<\/b>/.test(a.textContent) && !a.querySelector('p b') && !!a.querySelector('mark.hl'); }));
  check('built-in copy is still there as a fallback', await p.evaluate(() => /const POSTS = window\.POSTS_SB \|\| \[/.test(document.getElementById('app').textContent)));

  // admin: post editor + reading log
  const last = () => q.evaluate(() => [__bang].concat(__ops[__ops.length - 1]));
  await q.click('[data-khu=bai]'); await q.waitForTimeout(200);
  check('editor: posts listed, drafts marked', (await q.$$('#bai-ds .mo-qt')).length === 2 && /draft/.test(await q.textContent('#bai-ds')), await q.textContent('#bai-ds'));
  await q.click('#bai-moi'); await q.fill('#s-tieu-de', 'Ngày mưa đầu đông!');
  check('editor: link made from a Vietnamese title', (await q.inputValue('#s-slug')) === 'ngay-mua-dau-dong', await q.inputValue('#s-slug'));
  await q.fill('#s-noi-dung', 'đoạn một\ncòn dòng này\n\n\nđoạn hai'); await q.fill('#s-noi-bat', 'không có trong bài'); await q.click('#soan button[type=submit]'); await q.waitForTimeout(100);
  check('editor: highlight must be in the text', /Câu tô màu/.test(await q.textContent('#bao-soan')) && (await last())[1] !== 'insert');
  await q.fill('#s-noi-bat', 'đoạn hai'); await q.click('#soan button[type=submit]'); await q.waitForTimeout(200);
  const ins2 = await last();
  check('editor: new post saved with paragraphs', ins2[0] === 'bai_viet' && ins2[1] === 'insert' && ins2[3].slug === 'ngay-mua-dau-dong' && JSON.stringify(ins2[3].doan) === '["đoạn một","còn dòng này","đoạn hai"]' && ins2[3].an === false && /Đã lưu/.test(await q.textContent('#bao-soan')), ins2);
  check('editor: after the first save the link is locked and "view" shows', await q.evaluate(() => document.getElementById('s-slug').readOnly && !document.getElementById('s-xem').hidden && /#bai-ngay-mua-dau-dong$/.test(document.getElementById('s-xem').href)));
  await q.fill('#s-tieu-de', 'đổi tên'); await q.click('#soan-ve'); await q.waitForTimeout(50);
  check('editor: unsaved changes need a second click to leave', !(await q.isHidden('#soan')) && /chưa lưu/.test(await q.textContent('#bao-soan')));
  await q.click('#soan button[type=submit]'); await q.waitForTimeout(200);
  const up = await last();
  check('editor: editing updates by link', up[1] === 'update' && up[2] === 'ngay-mua-dau-dong' && up[3].tieu_de === 'đổi tên', up);
  await q.click('#soan-ve'); await q.waitForTimeout(50);
  check('editor: back to the list once saved', await q.isHidden('#soan') && (await q.$$('#bai-ds .mo-qt')).length === 3);
  await q.click('#bai-ds [data-slug=nhap]'); await q.click('#s-xoa'); await q.click('#s-xoa'); await q.waitForTimeout(200);
  check('editor: delete takes two clicks', JSON.stringify(await last()) === '["bai_viet","delete","nhap",null]' && (await q.$$('#bai-ds .mo-qt')).length === 2);
  await q.click('[data-khu=so]'); await q.waitForTimeout(200);
  check('reading log: books listed', (await q.$$('#so-ds .mo-qt')).length === 2 && /4\.5\/5/.test(await q.textContent('#so-ds')), await q.textContent('#so-ds'));
  await q.click('#sach-moi'); await q.fill('#so-ds [name=ten]', 'Sách mới'); await q.fill('#so-ds [name=nam]', '2026'); await q.fill('#so-ds [name=diem]', '4'); await q.click('#so-ds button[type=submit]'); await q.waitForTimeout(200);
  const bk = await last();
  check('reading log: new book goes on top', bk[0] === 'sach_doc' && bk[1] === 'insert' && bk[3].ten === 'Sách mới' && bk[3].nam === 2026 && bk[3].diem === 4 && bk[3].thu_tu === -1 && /Sách mới/.test(await q.textContent('#so-ds li:first-child')), bk);
  await q.click('#so-ds [data-id="11"]'); await q.fill('#so-ds [name=diem]', '9'); await q.click('#so-ds button[type=submit]'); await q.waitForTimeout(100);
  check('reading log: score is checked', /0 đến 5/.test(await q.textContent('#so-ds form')));
  await q.fill('#so-ds [name=diem]', '5'); await q.click('#so-ds button[type=submit]'); await q.waitForTimeout(200);
  check('reading log: edit saves', JSON.stringify((await last()).slice(0, 3)) === '["sach_doc","update",11]' && (await last())[3].diem === 5);

  // slow Supabase: the page stays hidden (water colour only) instead of showing a half-built page, then opens with the curtain
  { const sp = await (await b.newContext()).newPage(); sp.on('pageerror', e => errs.push(e.message));
    await sp.route('**/config.js', r => r.fulfill({ contentType:'text/javascript', body:'window.DUYEN_SB={url:"https://x.supabase.co",key:"k"}' }));
    await sp.route('**/supabase.js', r => r.fulfill({ contentType:'text/javascript', body: FAKE }));
    await sp.route('**/rest/v1/**', async r => { await new Promise(z => setTimeout(z, 900)); r.fulfill({ contentType:'application/json', body:'[]' }).catch(() => {}); });
    await sp.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' }); await sp.waitForTimeout(300);
    const early = await sp.evaluate(() => ({ cho: document.documentElement.classList.contains('cho'), vis: getComputedStyle(document.querySelector('main, header, #s-nuoc') || document.body.firstElementChild).visibility }));
    await sp.waitForTimeout(1600);
    const late = await sp.evaluate(() => ({ cho: document.documentElement.classList.contains('cho'), pads: document.querySelectorAll('#hoa .hoa').length, posts: POSTS.length }));
    check('slow Supabase: page hidden until the app is ready', early.cho && early.vis === 'hidden', early);
    check('slow Supabase: empty answer falls back to the built-in posts', !late.cho && late.pads > 0 && late.posts > 20, late);
    await sp.context().close(); }

  check('no page errors', errs.length === 0, errs);
  await b.close(); server.close();
  console.log(failed ? `\n${failed} failed` : '\nall passed'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
