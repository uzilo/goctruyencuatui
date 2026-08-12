# Tích hợp chương truyện thực tế

- [x] Kiểm kê toàn bộ tệp chương và định dạng front matter/đoạn song ngữ.
- [x] Chuyển đổi Markdown/HTML thành dữ liệu chương tập trung, giữ cặp dịch và ghi chú an toàn.
- [x] Gắn dữ liệu chương vào từng truyện và đối chiếu 169 tệp chương thực tế.
- [x] Cho phép trình đọc mở đúng nội dung theo `bookId` và `chapterNumber`.
- [x] Kiểm tra chương tiếng Việt, song ngữ, slug đặc biệt và route biên.
- [x] Chạy TypeScript check, production build và kiểm tra trực quan reader.
- [x] Lưu checkpoint mới và bàn giao cải tiến.

## Cải tiến reader: tìm kiếm và mục lục sidebar

- [x] Thiết kế tìm kiếm theo đoạn nội dung song ngữ, không làm mất HTML inline.
- [x] Thêm panel tìm kiếm, đếm kết quả và điều hướng đến đoạn khớp.
- [x] Thêm sidebar mục lục với chương hiện tại và chuyển chương nhanh.
- [x] Kiểm tra responsive, tương thích scroll restoration và build production.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Cải tiến chi tiết truyện: Tiếp tục đọc

- [x] Đọc tiến độ/lịch sử và vị trí cuộn theo `bookId`.
- [x] Thêm nút Tiếp tục đọc tới chương đang dở hoặc chương đầu tiên.
- [x] Hiển thị nhãn tiến độ phù hợp trên trang chi tiết.
- [x] Kiểm tra fallback, responsive và build production.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Cải tiến reader: khôi phục vị trí cuộn

- [x] Thiết kế khóa scroll riêng theo `bookId` và `chapterNumber`.
- [x] Lưu vị trí cuộn theo sự kiện scroll và khôi phục sau khi nội dung render.
- [x] Đồng bộ progress/lịch sử đọc với vị trí đã lưu mà không tạo vòng lặp scroll.
- [x] Kiểm tra điều hướng chương, localStorage, mobile và build production.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Cải tiến reader: bookmark và tùy chỉnh hiển thị

- [x] Thiết kế model bookmark theo `bookId` và `chapterNumber`.
- [x] Thêm nút bookmark và danh sách chương đã đánh dấu trong reader.
- [x] Thêm điều khiển cỡ chữ và màu nền, lưu lựa chọn vào localStorage.
- [x] Kiểm tra khôi phục trạng thái, responsive và build production.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Cải tiến reader: floating settings

- [x] Chuyển nút settings thành floating symbol cố định góc dưới bên phải.
- [x] Mở bảng font size/theme từ floating control và đóng gọn khi chọn xong.
- [x] Kiểm tra không che nội dung, panel tìm kiếm/mục lục và responsive mobile.
- [x] Chạy TypeScript check, production build và lưu checkpoint.

## Sửa responsive header mobile

- [x] Kiểm tra chiều rộng wordmark và nhóm nút tiện ích trên breakpoint nhỏ.
- [x] Tách nút tìm kiếm khỏi vùng brand khi mobile để không chồng lấn.
- [x] Kiểm tra header ở 375px, 390px và desktop.
- [x] Chạy TypeScript check, production build và lưu checkpoint.

## Nâng cấp reader: typography, focus mode, WPM và preload

- [x] Thêm điều khiển dãn cách hàng và độ dãn chữ vào floating settings.
- [x] Thêm Focus Reading với header tự ẩn/hiện theo hướng cuộn.
- [x] Thêm WPM cá nhân, ước tính thời gian đọc và thông tin trên progress bar.
- [x] Preload route chương kế, giữ tương thích với lazy route và scroll restoration.
- [x] Kiểm tra responsive, hiệu năng, TypeScript và production build.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Điều chỉnh reader: tốc độ đọc tự động

- [x] Gỡ Tốc độ đọc và Focus Reading khỏi floating settings.
- [x] Đo tốc độ đọc thực tế từ thời gian active và số từ đã đi qua.
- [x] Lưu tốc độ học được, làm mượt dữ liệu và dùng làm cơ sở ước tính còn lại.
- [x] Cập nhật progress bar, kiểm tra responsive và build production.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Auto-hide header mặc định và progress tối giản

- [x] Bật auto-hide header mặc định cho mọi route reader.
- [x] Khôi phục header khi cuộn lên hoặc chạm gần đầu trang.
- [x] Ẩn hoàn toàn WPM khỏi progress label và tooltip.
- [x] Kiểm tra mọi dạng chương, responsive và production build.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Trạng thái adaptive pace trên progress bar

- [x] Xác định điều kiện chưa đủ dữ liệu tốc độ đọc cá nhân.
- [x] Hiển thị “Đang tính toán thời gian đọc” thay cho số phút trong giai đoạn đầu.
- [x] Chuyển tự động sang số phút khi pace đã có đủ dữ liệu.
- [x] Kiểm tra trạng thái phiên mới, phiên đã học, responsive và production build.
- [x] Lưu checkpoint mới và bàn giao kết quả.

## Transition progress adaptive pace

- [x] Thêm animation chuyển nội dung progress label khi pace đủ dữ liệu.
- [x] Giữ tương thích prefers-reduced-motion và layout mobile.
- [x] Chạy TypeScript check, production build và lưu checkpoint.

## Sửa adaptive pace khi tua nhanh

- [x] Phân biệt scroll nhanh/tua trang với thời gian đọc active.
- [x] Không cập nhật pace từ mẫu có vận tốc bất thường hoặc thời gian active quá ngắn.
- [x] Giữ trạng thái đang tính toán cho đến khi pace đủ tin cậy.
- [x] Kiểm tra kéo nhanh, đọc bình thường, responsive và production build.
- [x] Lưu checkpoint mới và bàn giao bản sửa.

## Full-stack persistence

- [x] Nâng cấp dự án với database, backend API và Manus OAuth.
- [x] Tạo schema cho lịch sử đọc, bookmark, scroll position và reader preferences.
- [x] Sinh và apply migration, thêm query helpers và tRPC procedures.
- [x] Kết nối reader với persistence có fallback local khi chưa đăng nhập.
- [x] Kiểm tra auth, sync, database, TypeScript, tests và production build.
- [x] Lưu checkpoint mới và bàn giao kết quả.
- [x] Merge toàn bộ lịch sử và bookmark local vào database ở lần đăng nhập đầu tiên để drawer không làm mất dữ liệu cũ.
- [ ] Hoàn tất acceptance test thao tác bookmark/reload trong trình duyệt tương tác để xác nhận round-trip dữ liệu DB.

## Redesign dark editorial nocturne

- [x] Chuẩn hóa design tokens theo Ink Night, Ash Paper, Deep Teal và Antique Gold.
- [x] Redesign global shell, landing page, thư viện và chi tiết truyện với hierarchy dark editorial.
- [x] Thiết kế lại reader tối ưu đọc dài, giữ mọi điều khiển và persistence hiện hữu.
- [x] Kiểm tra desktop/mobile, TypeScript, Vitest và production build.
- [x] Lưu checkpoint và bàn giao redesign đã phát hành.

## Đồng bộ GitHub

- [x] Kiểm tra remote, nhánh đích và trạng thái mã nguồn của website.
- [ ] Tạo commit bao gồm toàn bộ mã nguồn website và các thay đổi mới nhất.
- [ ] Push commit lên repository GitHub đã kết nối và xác nhận remote nhận đủ thay đổi.
- [ ] Bàn giao URL repository và commit đã đồng bộ.
