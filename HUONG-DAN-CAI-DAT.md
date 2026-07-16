# HƯỚNG DẪN CÀI ĐẶT — HỆ THỐNG QUẢN LÝ MINH CHỨNG

Website gồm **1 file duy nhất** ([index.html](index.html)) + **1 Google Apps Script** ([Code.gs](Code.gs)) để lưu trữ minh chứng trên Google Drive. Không cần server, không tốn phí.

---

## Bước 1 — Chạy thử ngay (chế độ demo)

Nhấp đúp file `index.html` để mở bằng trình duyệt. Website chạy ngay với dữ liệu mẫu.
Khi chưa kết nối Google Drive, trang hiển thị dòng cảnh báo vàng **"Chế độ demo"** — tệp tải lên chỉ lưu tạm trên trình duyệt.

## Bước 2 — Tạo thư mục lưu minh chứng trên Google Drive

1. Đăng nhập Google Drive bằng tài khoản của trường (ví dụ `tuyensinhpdt@gmail.com`).
2. Tạo thư mục mới, ví dụ: **`KHO MINH CHUNG - CDBT`**.
3. Mở thư mục đó, nhìn lên thanh địa chỉ:
   `https://drive.google.com/drive/folders/`**`1AbCdEfGh...XyZ`**
   → Chuỗi ký tự sau `folders/` chính là **ID thư mục**. Chép lại.

## Bước 3 — Tạo Google Apps Script

1. Truy cập **https://script.google.com** (cùng tài khoản Google ở Bước 2) → **Dự án mới**.
2. Xóa nội dung có sẵn, dán **toàn bộ nội dung file `Code.gs`** vào.
3. Sửa dòng:
   ```js
   var ROOT_FOLDER_ID = 'DAN_ID_THU_MUC_VAO_DAY';
   ```
   → thay bằng ID thư mục ở Bước 2.
4. Bấm 💾 Lưu, đặt tên dự án: `He thong Minh chung`.

## Bước 4 — Triển khai (Deploy) Web App

1. Bấm **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**.
2. Bấm biểu tượng ⚙️ → chọn loại **Ứng dụng web (Web app)**.
3. Thiết lập:
   - **Thực thi bằng tên (Execute as):** `Tôi (Me)`
   - **Người có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)`
4. Bấm **Triển khai** → Google yêu cầu **cấp quyền**: chọn tài khoản → Advanced → *Go to He thong Minh chung (unsafe)* → Allow. (Cảnh báo này là bình thường vì script do chính bạn viết.)
5. Chép **URL Ứng dụng web** dạng:
   `https://script.google.com/macros/s/AKfycb.../exec`

## Bước 5 — Kết nối website với Apps Script

1. Mở `index.html` bằng Notepad (chuột phải → Open with → Notepad).
2. Tìm dòng (gần cuối file, ngay sau chữ `CẤU HÌNH`):
   ```js
   const GAS_URL = "";
   ```
3. Dán URL ở Bước 4 vào giữa 2 dấu nháy:
   ```js
   const GAS_URL = "https://script.google.com/macros/s/AKfycb.../exec";
   ```
4. Lưu file, mở lại website → mục **Thống kê** sẽ báo **"✅ Đã kết nối"**.

Từ lúc này:
- **Nút "Tải minh chứng lên"** → tệp được lưu thẳng vào Google Drive, tự động xếp vào thư mục con theo danh mục (01. Tự đánh giá, 02. Kiểm định chất lượng...).
- **Nút tải xuống** ⬇ ở mỗi dòng → tải tệp gốc (Word, PDF...) từ Drive về máy.
- **Mã minh chứng và mô tả** được ghi vào phần Description của tệp trên Drive.

## Bước 6 — Thay logo trường

Chép file logo của trường vào **cùng thư mục** với `index.html` và đặt tên là **`logo.png`** — logo tự động hiện ở header và footer. (Chưa có thì trang dùng logo tạm màu đỏ.)

## Đưa website lên Internet (tùy chọn)

Chọn 1 trong các cách miễn phí:
- **GitHub Pages**: tạo repository → tải `index.html` (+ `logo.png`) lên → Settings → Pages → chọn nhánh `main`. Nhận địa chỉ dạng `https://tentruong.github.io`.
- **Netlify Drop** (https://app.netlify.com/drop): kéo thả thư mục `website-minh-chung` vào là xong.
- Hoặc chép vào hosting sẵn có của trường.

## Lưu ý & xử lý sự cố

| Vấn đề | Cách xử lý |
|---|---|
| Tải lên báo lỗi `Failed to fetch` | Kiểm tra GAS_URL đúng dạng `/exec` (không phải `/dev`); Deploy phải chọn **Anyone** |
| Sửa Code.gs xong không thấy thay đổi | Phải **Deploy → Manage deployments → Edit → New version** thì thay đổi mới có hiệu lực |
| Tệp quá lớn | Giới hạn khoảng 25 MB/tệp (giới hạn của Apps Script). Tệp lớn hơn nên tải trực tiếp lên Drive rồi bấm nút làm mới |
| Muốn đổi tên trường, địa chỉ, số điện thoại | Mở `index.html`, tìm và sửa trực tiếp phần chữ tương ứng (khối `topbar`, `brand-text`, `footer`) |
| Muốn thêm/bớt danh mục | Sửa mảng `CATEGORIES` trong `index.html` **và** `CATEGORY_NAMES` trong `Code.gs` (id phải trùng nhau) |

---

*Phát triển cho Phòng Thanh tra - Khảo thí và Đảm bảo chất lượng, Trường Cao đẳng Bến Tre.*
