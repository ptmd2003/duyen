# duyên · hôm nay mình viết

Trang cá nhân của Duyên: mặt nước và kệ sách nhật ký. (Khu vườn "projects" đang tạm ẩn.)

Trang chạy tại https://ptmd2003.github.io/duyen/. Đẩy lên nhánh `main` là trang tự cập nhật.

## Các file
- `index.html`: toàn bộ trang (giao diện, bài viết, sổ đọc sách)
- `tex/`, `art/`: vân gỗ, vải, giấy và tranh gáy sách
- `read.js`: bản dự phòng của sổ đọc sách (bản chính giờ nằm trên Supabase, sửa trong trang quản trị)
- `quan-tri.html`: trang riêng của Duyên (cần đăng nhập): bong bóng (ý nghĩ ngắn), lời nhắn, viết/sửa bài, sổ đọc
- `du-lieu-ban-dau.sql`: chép bài viết và sổ đọc có sẵn lên Supabase (chạy một lần)
- `tools/dong-bo.js`: kéo bài/sách từ Supabase về `index.html` + `read.js` để bản dự phòng luôn mới
- `config.js`: địa chỉ Supabase và khoá publishable (công khai được)
- `og.jpg`, `favicon.*`, `apple-touch-icon.png`: ảnh xem trước khi chia sẻ link và icon trên tab
- `supabase.sql`: bảng `loi_nhan`, luật phân quyền và chống spam. Sửa xong thì chạy lại trong Supabase → SQL Editor
- `tests/`: kiểm tra tự động (`cd tests && npm install && npx playwright install chromium && npm test`)
- `todolist.md`: việc đã làm và sắp làm
- `CLAUDE.md`, `.claude/`, `.mcp.json`: ghi chú và công cụ cho Claude Code

## Lời nhắn
- Duyệt lời nhắn: mở https://ptmd2003.github.io/duyen/quan-tri.html, đăng nhập. Có các ngăn "Chờ duyệt", "Đang hiện", "Thư riêng". Bấm "Duyệt, cho hiện", "Ẩn khỏi trang", "Trả lời" hoặc "Xoá" (bấm hai lần mới xoá).
- Trả lời của mình hiện dưới lời nhắn trên trang (chỉ với lời nhắn đã dán lên trang và đã duyệt).
- Vẫn duyệt được kiểu cũ: Supabase → Table Editor → `loi_nhan` → bật `da_duyet`.

### Mở trang quản trị lần đầu (làm một lần)
1. Supabase → SQL Editor: chạy lại cả file `supabase.sql`, rồi chạy cả file `du-lieu-ban-dau.sql` (chép 23 bài và 44 quyển sách hiện có lên).
2. Authentication → Users → Add user → Create new user: email + mật khẩu của mình, tick "Auto Confirm User".
3. SQL Editor, chạy (thay email):
   `insert into public.quan_tri (user_id) select id from auth.users where email = 'email-cua-minh@...' on conflict do nothing;`
4. Đăng ký tài khoản để **mở** (bạn bè cần nó để bình luận, xem phần "Bình luận"). Không sao: ai tạo tài khoản cũng không vào được trang quản trị, chỉ tài khoản trong bảng `quan_tri` mới vào được.
- Lời nhắn "Chỉ Duyên đọc" có `cong_khai = false`, không bao giờ hiện trên trang.
- Cả trang nhận tối đa 20 lời nhắn mỗi 10 phút; lời giống hệt lời đã gửi trong ngày sẽ bị chặn.

## Bình luận
Cuối mỗi bài có phần bình luận. Người đọc chọn một trong hai:
- **Bạn bè**: tạo tài khoản (tên, email, mật khẩu) rồi đăng nhập. Bình luận hiện lên liền, ký bằng tên trong tài khoản, có chiếc lá nhỏ cạnh tên. Họ tự xoá được bình luận của mình.
- **Ẩn danh**: ký tên hay không cũng được, chờ mình duyệt rồi mới hiện (giống lời nhắn).

Mọi bình luận đều nằm trong `quan-tri.html` → Mailbox, ghi rõ "comment by a friend" hay "anonymous comment". Bình luận của bạn bè nằm sẵn ở ngăn "Đang hiện"; muốn gỡ thì bấm "Ẩn khỏi trang" hoặc "Xoá". Có người phá thì vào Authentication → Users xoá tài khoản đó, bình luận của họ cũng mất theo.

### Bật bình luận (làm một lần)
1. Supabase → SQL Editor: chạy lại cả file `supabase.sql` (có thêm phần "Bình luận + bạn bè"). Chưa chạy thì trang chỉ không hiện phần bình luận, không hỏng gì.
2. Authentication → Sign In / Providers → Email: bật "Allow new users to sign up".
3. Cũng ở đó, nên để bật "Confirm email": bạn mới phải bấm link trong thư xác nhận rồi mới bình luận được, đỡ bị máy spam bằng email giả. Lưu ý: email mặc định của Supabase chỉ gửi được vài thư mỗi giờ. Nếu nhiều bạn đăng ký cùng lúc thì cài SMTP riêng (Authentication → Emails → SMTP Settings), hoặc tắt "Confirm email" (khi đó email nào cũng đăng ký được, bình luận hiện liền).
4. Authentication → URL Configuration: Site URL là `https://ptmd2003.github.io/duyen/`, và thêm địa chỉ đó vào Redirect URLs, để link trong thư xác nhận đưa bạn về lại trang.

## Bong bóng (ý nghĩ vu vơ)
- Mở `quan-tri.html`: ngăn **Thoughts** mở ra đầu tiên, con trỏ nằm sẵn trong ô viết. Gõ xong bấm "Let it float ○" (hoặc ⌘/Ctrl + Enter). Đang gõ dở mà tắt trang thì lần sau mở lại vẫn còn.
- Viết tiếp một ý cũ: bấm "+ continue" dưới ý đó, rồi viết như thường. Các ý nối nhau thành một chuỗi.
- Viết dài quá 80 chữ thì hiện "make it a post?": bấm vào là chữ chuyển sang ô viết bài.
- Trên trang: mỗi ý là một bong bóng, không có chữ nào chỉ dẫn. Cả hồ có chừng 10–22 bong bóng (tuỳ màn hình) nhú lên gần đáy, lắc lư nổi lên, tới một độ cao ngẫu nhiên thì vỡ rồi cái khác lại nhú lên từ dưới, thành một ý khác. Bong bóng không đụng tới mặt nước hay chuột. Bấm vào thì mở tờ giấy có ý đó, nút thích và bình luận.
- Bình luận trên bong bóng là bình luận bình thường (bạn bè hiện liền, ẩn danh chờ duyệt), nằm trong Mailbox với chữ "on the thought …".
- "Hide" ẩn cả chuỗi khỏi hồ, "Show again" cho hiện lại; "delete" xoá một ý (xoá ý đầu tiên là xoá cả chuỗi).
- Link riêng cho một chuỗi: `…/duyen/#bb-<số>` (nút "View ↗").

### Bật bong bóng (làm một lần)
Supabase → SQL Editor: chạy lại cả file `supabase.sql` (có thêm phần "Thoughts / bong bóng"). Chưa chạy thì hồ chỉ không có bong bóng, không hỏng gì.

## Viết và sửa bài
- Mở `quan-tri.html` → **Bài viết**. "+ Viết bài mới" hoặc bấm vào một bài để sửa. Lưu xong, tải lại trang chính là thấy.
- Mỗi lần xuống dòng là một đoạn mới. Link YouTube để riêng một dòng sẽ thành video; gắn link: `[chữ](https://…)`.
- "Cuốn sổ": nhật ký vào sổ theo năm (theo ngày của bài); các mục khác vào cuốn riêng (ghi chú, tiếng Nhật, marketing, lớn lên, sách).
- "Ẩn bài này" = để nháp: lưu được nhưng chưa ai thấy.
- Lưu ý: trang có một bản dự phòng (dùng khi Supabase chậm). Bài đã từng hiện rồi mới ẩn/xoá thì vẫn còn trong bản dự phòng cho tới khi chạy `node tools/dong-bo.js keo` và commit. Bài riêng tư cần gỡ hẳn thì nhờ Claude chạy bước này ngay.
- Đường dẫn (vd. `#bai-ngay-mua`) tự tạo từ tiêu đề và giữ nguyên sau lần lưu đầu, để link cũ, lượt thích và lời nhắn không mất.
- **Sổ đọc**: thêm sách (lên đầu danh sách), sửa năm đọc xong, điểm, đang đọc, muốn đọc lại.
- Trang chính lấy bài từ Supabase; nếu Supabase không trả lời trong 2,5 giây thì dùng bản có sẵn trong `index.html`/`read.js`. Thỉnh thoảng nhờ Claude chạy `node tools/dong-bo.js keo` rồi commit để bản dự phòng có bài mới.

## Lượt thích
- Đếm trong bảng `luot_thich` (mỗi bài một dòng). Người đọc chỉ tăng/giảm 1 qua hàm `thich()`; cả trang tối đa 300 lượt bấm mỗi 10 phút.
- Máy người đọc nhớ bài nào họ đã thích. Nút thích chỉ hiện khi bảng đã được tạo (chạy phần "Lượt thích" trong `supabase.sql`).

## Thêm ảnh hoặc lời đề từ
- Ảnh trong bài: thêm `"img":"art/ten-anh.webp","alt":"mô tả"` vào bài trong `POSTS`.
- Video YouTube: để link YouTube thành một đoạn riêng trong `p` (vd. `"https://youtu.be/…"`), trang sẽ hiện khung video, bấm mới tải.
- Link trong bài: viết `[chữ hiện ra](https://…)`; link để trần `https://…` cũng tự bấm được.
- Lời đề từ của một cuốn: thêm `de:"..."` vào cuốn đó trong `SKIN`.

## Nhật ký cập nhật
- 2026-12-03: Bong bóng ý nghĩ giờ chỉ còn ý nghĩ thôi: bỏ chỗ bình luận và nút thích. Bình luận cũ trên ý nghĩ vẫn còn trong trang quản trị.
- 2026-12-03: Sửa lỗi bong bóng bị trượt: lúc vỡ, bong bóng văng ra xa thay vì vỡ tại chỗ, còn cái mới thì trượt từ góc trên bên trái xuống chỗ của nó. Giờ vỡ là biến mất ngay tại chỗ, cái mới nhú lên đúng chỗ của nó.
- 2026-12-03: Trang hộp thư bỏ câu "thư nằm lại bên cạnh, Duyên hồi âm là bạn đọc được" dưới khung viết thư.
- 2026-12-03: Bỏ màn rèm lá lúc mở trang: vào là thấy hồ, lời chào và hoa liền, không phải đợi rèm mở với chữ hiện dần nữa (trước đây mất khoảng 4–5 giây).
- 2026-12-03: Bong bóng rõ lại như cũ (không mờ nữa) và lại nổi từ dưới lên trên, lắc lư rồi vỡ. Giờ không còn giành gợn nước với chuột nên nhìn êm hơn.
- 2026-12-03: Bong bóng không còn đụng tới mặt nước: trước đây mỗi lần bong bóng vỡ lại tạo một gợn nước, chiếm chỗ của vệt gợn chạy theo chuột nên vệt đó cứ bị cắt ngang, nhìn rất lạ. Giờ mặt nước chỉ gợn theo chuột, bong bóng vỡ riêng của nó.
- 2026-12-03: Bong bóng trong hơn (mờ 70%) và chỉ trôi thật chậm theo nước: bỏ chuyện né chuột và né lá sen/lời chào (mấy cái này làm bong bóng bị giật đi).
- 2026-12-03: Bong bóng không còn trượt từ dưới lên trên nữa (nhìn từ trên xuống mặt hồ thì trông như bị kéo đi). Giờ bong bóng nổi lên ngay trên mặt nước, hay đi thành cụm nhỏ, lắc lư trôi chầm chậm, một lúc thì vỡ, rồi chỗ khác lại nổi lên cái mới. Không nổi đè lên lá sen hay lời chào.
- 2026-12-03: Bong bóng bay mượt hơn: không còn vỡ lốp bốp ngay lúc mở trang, cái mới nhú lên đúng từ dưới đáy, bay lên chậm rồi nhanh dần chứ không đều đều như máy, hết nhún lên nhún xuống, và chuột đẩy nhẹ hơn.
- 2026-12-03: Bong bóng trên hồ giờ nổi thật: nhiều hơn hẳn (10–22 cái tuỳ màn hình, rải khắp hồ chứ không dồn một góc), mỗi cái nhú lên từ dưới, lắc lư bay lên rồi tới một độ cao ngẫu nhiên thì vỡ, xong lại nổi lên từ dưới thành một ý khác. Rê chuột gần thì bong bóng vẫn né.
- 2026-12-03: Mở trang nhanh hơn, nhất là trên điện thoại (đo với 4G: từ khoảng 4.1 giây còn 2.9 giây). Trang lấy bài viết ngay từ đầu thay vì đợi font tải xong, font không còn chặn trang hiện lên, bỏ 2 font không dùng, và kệ sách giờ được dựng sau khi rèm mở xong (hoặc ngay khi bấm vào kệ) chứ không dựng lúc vừa mở trang.
- 2026-12-01: Hộp thư giờ là một trang riêng (bấm "mailbox" trên thanh trên cùng, hoặc link `#thu`), không còn là cái hộp nhỏ bật lên nữa. Trên trang là một tờ thư kẻ dòng có tem, "Gửi Duyên," rồi viết bao nhiêu cũng được (tới 3000 chữ, bình luận vẫn 500). Gửi xong tờ thư gấp lại bay đi. Bạn bè đăng nhập thì thấy các thư mình đã gửi và lời Duyên hồi âm nằm ngay bên cạnh. Ô bình luận vẫn là hộp nhỏ như cũ.
- 2026-12-01: Sửa lỗi tạo tài khoản/đăng nhập báo "email chưa đúng nè" dù email đúng (hay gặp trên iPhone, trong trình duyệt của Messenger): trang tự bỏ dấu cách và ký tự vô hình bàn phím lỡ chèn vào email, và dòng báo lỗi tự biến mất khi bạn gõ lại.
- 2026-12-01: Hộp tài khoản bạn bè nói thẳng hơn: hai ngăn là "đăng nhập" và "tạo tài khoản", nút cũng ghi y vậy. Nút và ô nhập nhỏ lại cho vừa điện thoại. Khi Supabase hết lượt gửi thư xác nhận (thư miễn phí chỉ được khoảng 2 thư/giờ), trang báo rõ là thử lại sau chừng 1 tiếng thay vì "đông quá".
- 2026-12-01: Bạn bè có cuốn sổ riêng ở `ban-be.html` (bìa tím, cùng kiểu sổ quản trị của Duyên). Mở sổ là thấy hết thư mình đã gửi Duyên, các bình luận mình đã viết (bấm là về đúng bài), và lời Duyên hồi âm, có nhãn "hồi âm mới". Viết thư mới, xoá thư/bình luận của mình, đổi tên, đổi mật khẩu, quên mật khẩu đều làm ở đây.
- 2026-12-01: Thanh trên cùng có thêm "mailbox" để viết thư riêng cho Duyên. Viết ẩn danh thì gửi xong là bay luôn; còn đăng nhập làm bạn thì đọc lại được thư mình đã gửi và lời Duyên trả lời ngay trong hộp thư. Duyên trả lời thư như cũ trong trang quản trị.
- 2026-12-01: Bong bóng giờ là từng ý nghĩ rời, không còn chuỗi trên trang (chuỗi chỉ Duyên thấy trong trang quản trị). Mỗi lần ghé, vài ý nghĩ ngẫu nhiên trôi lững lờ trên mặt hồ, rê chuột lại gần là né đi, thỉnh thoảng vỡ rồi nổi lên lại thành một ý nghĩ khác.
- 2026-12-01: Gộp "để lại lời nhắn" vào bình luận. Nút dưới sách giờ là "Bình luận", ai cũng viết được, hiện liền, không cần chờ duyệt; Duyên xoá hoặc ẩn bình luận spam trong trang quản trị. Các lời nhắn đã dán lên trang trước đây sẽ thành bình luận của bài đó (sau khi chạy phần SQL mới).
- 2026-12-01: Trên máy tính, thanh dưới sách có nút mục lục và thanh kéo để nhảy tới trang. Mục lục mở ra phủ lên trang trái, bấm tên bài là tới.
- 2026-12-01: Có "bong bóng" cho những ý nghĩ vu vơ. Duyên ghi nhanh trong ngăn Thoughts của trang quản trị (mở ra là viết được liền, viết tiếp thành chuỗi như Threads). Trên mặt hồ, mỗi chuỗi là một bong bóng trong veo, thỉnh thoảng vỡ thành gợn nước; bấm vào thì đọc được cả chuỗi, thả tim và bình luận. Cần chạy lại `supabase.sql` (mục "Bật bong bóng").
- 2026-12-01: Lời nhắn dán cạnh sách (trên máy tính) không còn che chữ nữa. Giấy gấp gọn, chỉ hiện 2 dòng ở mép trang; bấm vào thì mở ra đọc hết, bấm lần nữa thì gấp lại.
- 2026-11-30: Cuối mỗi bài giờ có phần bình luận. Bạn bè tạo tài khoản (tên, email, mật khẩu) thì bình luận hiện liền, có chiếc lá nhỏ cạnh tên, và tự xoá được bình luận của mình. Ai không muốn đăng ký thì viết ẩn danh, chờ Duyên duyệt. Trả lời của Duyên hiện ngay dưới bình luận. Trang quản trị ghi rõ đâu là bình luận của bạn bè, đâu là ẩn danh. Cần làm các bước trong mục "Bật bình luận".
- 2026-11-30: Bấm vào một bông hoa trên mặt hồ giờ mở một cuốn sách chung có tất cả bài viết ("Những gì mình đã viết"), mới nhất trước, mục lục chia theo năm, mở ngay tới bài vừa bấm. Các cuốn trên kệ vẫn giữ như cũ để chia theo chủ đề. Bốn cuốn nhật ký theo năm cũng được gom lại thành một cuốn "Diary" duy nhất; link cũ kiểu `#sach-nk-2023` vẫn mở được.
- 2026-11-30: Con mèo, cây treo, nến và cốc bút trên kệ sách được vẽ lại cho giống tranh vẽ tay: nét mực hơi run, màu loang như màu nước. Mèo giờ là mèo tam thể đang ngủ, có râu, chân xếp gọn, đuôi quấn quanh người; nến có nhãn hoa ép; cốc bút thêm cây cọ và nhành oải hương.
- 2026-11-30: Bỏ tấm vé giấy "GIỮ LẠI" chen giữa bài (không mang ý nghĩa gì). Bài dài giờ chỉ còn ảnh của bài (nếu có) hoặc một nhành lá nhỏ.
- 2026-11-30: Bên trong trang quản trị giờ là cuốn sổ đang mở: ba thẻ Mailbox / Writing / Bookshelf (thẻ Mailbox có số lời nhắn đang chờ). Lời nhắn là tấm bưu thiếp có dấu mộc, trả lời là tờ giấy note tím. Danh sách bài như mục lục chia theo năm; chỗ viết có dòng kẻ, đếm chữ, công tắc để nháp, nút Lưu luôn nằm dưới. Sổ đọc là chồng gáy sách có sao chấm điểm, sách đang đọc có ruy băng. Nút "Lock" gập sổ lại.
- 2026-11-30: Trang đăng nhập quản trị đẹp hơn: một cuốn sổ bìa vải nổi trên mặt hồ, có khoá đồng và ruy băng hồng. Có nút xem mật khẩu, báo khi đang bật Caps Lock; sai mật khẩu thì cuốn sổ lắc lắc, đúng thì bìa mở ra. Vài chữ trên đó để tiếng Anh cho gọn.
- 2026-11-25: Viết và sửa bài ngay trong trang quản trị (ngăn "Bài viết"), không cần đụng vào code nữa; để nháp được. Sổ đọc sách cũng sửa ở đó (ngăn "Sổ đọc"). Bài và sách giờ nằm trên Supabase; trang vẫn có bản dự phòng nếu Supabase chậm. (Cần chạy `supabase.sql` rồi `du-lieu-ban-dau.sql` một lần.)
- 2026-11-25: Có trang riêng `quan-tri.html` để duyệt, ẩn, trả lời và xoá lời nhắn ngay trên điện thoại, không cần vào Supabase nữa. Trả lời của mình hiện dưới tờ giấy lời nhắn trên trang. (Cần làm 4 bước "Mở trang quản trị lần đầu" ở trên.)
- 2026-11-17: Bài có video YouTube giờ hiện video (bấm vào mới tải, như bài "cách dọn dung lượng macbook"). Link trong bài bấm được và mở tab mới. Gắn lại các link bị rơi lúc chuyển từ WordPress: thư viện sách nói, uTorrent/OmniPlayer trong bài học tiếng Nhật, danh sách tài liệu UX/UI.
- 2026-11-15: Mặt nước trên máy tính cũng không hiện tên bài nữa, giống điện thoại. Bỏ chế độ ban đêm, nút đổi ánh sáng nhỏ lại (chỉ còn sáng và chiều). Kéo kệ sách xuống thì thanh menu thu nhỏ và trong hơn. Thanh đọc trên điện thoại trong suốt hơn. Điện thoại: trang sách trượt sang như Kindle/Apple Books, không lật giấy nữa. Máy tính: lật trang mềm như giấy thật hơn (mép giấy nhấc lên trước, cong rồi rơi xuống, có bóng đổ theo trang).
- 2026-11-15: Menu "bài viết" thành "bookshelf", bỏ nút "← Kệ sách". Sổ trên điện thoại lật trang lại như đọc Kindle/Apple Books: chạm hai bên để lật, chạm giữa trang để hiện thanh đọc (mục lục, thanh kéo trang, ẩn/hiện lời nhắn). Lề sách rộng hơn. Nút thích và chia sẻ chuyển xuống góc dưới bên phải, cạnh "Để lại lời nhắn".
- 2026-11-15: "Để lại lời nhắn" giờ là một tờ giấy viết tay: viết trước, ký tên nếu muốn (không bắt buộc), ghim "dán lên trang" nếu muốn hiện lên trang. Gửi thì tờ giấy bay đi. Máy nhớ tên cho lần sau. Ctrl/⌘+Enter để gửi nhanh.
- 2026-11-15: Bỏ hai nhãn gợi ý trên điện thoại: "còn sách ở dưới nữa" ở kệ sách và nhãn năm trên gáy sổ nhật ký.
- 2026-11-15: Điện thoại: mặt nước trở lại kiểu lá sen nằm rải rác như trên máy tính, không hiện tên bài, để người đọc tự chạm vào khám phá. Sổ trên điện thoại đặt thẳng, cuộn xuống để đọc, bỏ hiệu ứng lật trang; máy tính vẫn lật trang như cũ.
- 2026-11-15: Điện thoại: tên bài cạnh lá sen không còn khung trắng, tự mờ đi sau vài giây, chạm mặt nước gần lá sen để xem lại. Kệ sách có gợi ý "còn sách ở dưới nữa", thanh trên cùng không đè lên sách khi cuộn. Sổ trên điện thoại giống cuốn sách hơn: gáy, mép giấy mỏng dần khi đọc, góc trang gập để lật. Chữ nhỏ lại vừa mắt hơn. Cuối mỗi bài có nút thích (đếm chung) và nút chia sẻ. Màn lá lúc mở trang giờ tách ra mềm như lụa thay vì một đường thẳng.
- 2026-11-15: Trên điện thoại gọn hơn: nút đổi ánh sáng lên thanh trên cùng, nút nhạc có hình nốt nhạc, "writings" thành "bài viết". Hoa không còn che chữ ở đầu và cuối trang sách. Nút "Để lại lời nhắn" thành "Đóng" khi đang mở form. Vé "GIỮ LẠI" nằm gọn một dòng. Các nút đủ lớn để bấm bằng ngón tay.
- 2026-11-15: Gửi link trang lên Messenger, Zalo, Facebook giờ hiện ảnh và lời giới thiệu. Có icon hoa trên tab. Cuối mỗi bài có nút "chép link bài này", tab trình duyệt hiện tên bài đang đọc. Sổ đọc sách giờ chỉ sửa ở một chỗ (`read.js`). Lời nhắn trên điện thoại gọn lại: tối đa 2 tờ, bấm vào để đọc hết.
- 2026-11-15: Nối Supabase thật, lời nhắn giờ gửi được tới Duyên. Lời nhắn đã duyệt không còn hiện hai lần. Báo đúng khi chưa gửi được. Bỏ chữ mẫu `[LỜI ĐỀ TỪ CỦA BẠN]`, `[ẢNH CỦA BẠN]`. Thêm chống spam (bẫy bot, chờ 30 giây, giới hạn trong cơ sở dữ liệu). Thêm kiểm tra tự động và ghi chú dự án.
- Trước đó: lật trang mềm hơn, sổ đọc sách từ Notion, kệ sách liền khối.
