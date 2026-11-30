# Quick Landing

Plugin WordPress (có bản miễn phí) để dựng landing page chạy quảng cáo: ghép section có sẵn, form thu lead, Facebook / TikTok Pixel + Conversion API, A/B test, tên miền riêng, cache HTML.

**Trang giới thiệu & tải về:** https://quick-landing-6grt.vercel.app/

## Cài đặt

1. WordPress → **Plugins → Add New → Upload Plugin**, chọn `quick-landing.zip`, **Install Now** → **Activate**.
2. Menu **Landing Pages → Tạo landing**, chọn một mẫu và sửa nội dung.

Cập nhật: tải file mới, Upload Plugin như trên và chọn **Replace current with uploaded**. Landing và lead được giữ nguyên.

Yêu cầu: WordPress 6.6+, PHP 7.4+.

## Báo lỗi / góp ý

Gửi email tới **hello@agilesoft.vn** kèm: phiên bản WordPress, PHP, theme đang dùng và các bước để tái hiện lỗi. Zalo: 0948593362.

## Về repo này

Repo này chứa **trang giới thiệu** (thư mục gốc, deploy tự động lên Vercel và GitHub Pages mỗi lần push). File cài đặt nằm ở `download/quick-landing.zip` và được tải trực tiếp từ trang. Plugin phát hành theo giấy phép GPL-2.0-or-later.

### Phát hành bản mới

Trong repo plugin (đặt cạnh repo này): `npm run release`. Script build zip, chép sang `download/quick-landing.zip` và cập nhật phiên bản / dung lượng / SHA-256 trong `assets/js/site.js` và `index.html`. Sau đó commit + push repo này.

### Sửa giao diện

Giao diện dùng Tailwind CSS (thiết kế từ Google Stitch), được biên dịch sẵn ra `assets/css/site.css` để trang không phải tải Tailwind lúc chạy. Sau khi sửa class trong `index.html` hoặc `assets/js/site.js`:

```bash
npm install      # lần đầu
npm run build    # biên dịch lại assets/css/site.css (hoặc: npm run watch khi đang sửa)
```

Icon dùng Material Symbols, chỉ tải các icon có trong tham số `icon_names` ở `<head>`. Thêm icon mới thì thêm tên vào danh sách đó (giữ thứ tự a–z).

### Cấu hình trang giới thiệu

Mọi thông tin có thể thay đổi nằm trong `SITE` ở đầu file [`assets/js/site.js`](assets/js/site.js): phiên bản, dung lượng, SHA-256, email, Zalo, URL form nhận tin. Mục nào để trống sẽ tự ẩn khỏi trang.

### Form "Nhận tin khi có bản mới" (Google Sheets)

1. Tạo một Google Sheet → **Tiện ích mở rộng → Apps Script**, dán đoạn dưới rồi **Lưu**.
2. **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**; Thực thi với: *Tôi*; Ai có quyền truy cập: *Bất kỳ ai*.
3. Copy URL kết thúc bằng `/exec` vào `newsletterUrl` trong `assets/js/site.js`.

```js
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['Thời gian', 'Họ tên', 'Email', 'Đồng ý', 'Trang']);
  sheet.appendRow([new Date(), d.name || '', d.email || '', d.consent || '', d.source || '']);
  return ContentService.createTextOutput('ok');
}
```
