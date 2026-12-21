# Hướng dẫn: Christmast2026 (Cây thông lời chúc)

Web chỉ có 1 file `index.html`. Có 3 bước: tạo nơi lưu lời chúc chung (Firebase), đưa web lên mạng, rồi tạo mã QR.

> Nếu chưa làm bước 1, web chạy ở **chế độ thử**: lời chúc chỉ lưu trên máy đang mở, người khác không thấy. Chế độ này dùng để thử giao diện.

---

## Bước 1: Tạo Firebase (miễn phí) để mọi người thấy lời chúc của nhau

1. Vào https://console.firebase.google.com, đăng nhập Google, bấm **Create a project** (tên tuỳ ý, có thể tắt Google Analytics).
2. Menu trái chọn **Build → Firestore Database → Create database**.
   - Location: chọn `asia-southeast1` (Singapore).
   - Chọn **Start in production mode**.
3. Vào tab **Rules**, xoá hết rồi dán đoạn sau, bấm **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /wishes/{id} {
      allow read: if true;
      allow create: if id.matches('^[A-Za-z0-9]{20}$')
        && request.resource.data.keys().hasOnly(['name','msg','c','ts','p'])
        && request.resource.data.name is string
        && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 24
        && request.resource.data.msg is string
        && request.resource.data.msg.size() > 0 && request.resource.data.msg.size() <= 200
        && request.resource.data.c is string && request.resource.data.c.size() <= 9
        && (!('p' in request.resource.data) || request.resource.data.p == id)
        && request.resource.data.ts == request.time;
      allow update, delete: if false;
    }
    match /photos/{id} {
      allow read: if true;
      allow create: if id.matches('^[A-Za-z0-9]{20}$')
        && request.resource.data.keys().hasOnly(['d','ts'])
        && request.resource.data.d is string
        && request.resource.data.d.size() <= 700000
        && request.resource.data.ts == request.time;
      allow update, delete: if false;
    }
  }
}
```

   Quy tắc này cho phép ai cũng đọc và thêm lời chúc, nhưng không ai sửa hoặc xoá được lời chúc của người khác. Tên tối đa 24 ký tự, lời chúc tối đa 200 ký tự.

4. Bấm bánh răng ⚙ → **Project settings** → kéo xuống **Your apps** → bấm biểu tượng **</>** (Web), đặt tên, bấm **Register app**.
5. Firebase hiện ra một đoạn `const firebaseConfig = { apiKey: "...", ... }`. Copy các giá trị đó.
6. Mở `index.html`, tìm `FIREBASE_CONFIG` ở đầu phần script rồi dán vào:

```js
const FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "ten-du-an.firebaseapp.com",
  projectId: "ten-du-an",
  storageBucket: "ten-du-an.appspot.com",
  messagingSenderId: "123...",
  appId: "1:123...:web:abc..."
};
```

`apiKey` của Firebase được phép để công khai trong web. Bảo vệ dữ liệu là việc của Rules ở bước 3.

**Xoá lời chúc không phù hợp:** vào Firestore Database → collection `wishes` → chọn document → Delete. Nếu thiệp có ảnh, document đó có trường `p` (mã ảnh): vào collection `photos`, tìm document có đúng mã đó và xoá luôn ảnh. Cây trên điện thoại mọi người cập nhật ngay.

---

## Bước 2: Đưa web lên mạng (chọn 1 cách)

**Cách nhanh nhất: Netlify Drop**
1. Tạo một thư mục chỉ chứa `index.html`.
2. Vào https://app.netlify.com/drop và kéo thư mục đó vào.
3. Đăng ký tài khoản Netlify (miễn phí) để giữ trang lâu dài, rồi vào **Site configuration → Change site name** và đặt tên `christmast2026` → địa chỉ web là `https://christmast2026.netlify.app` (nếu tên đã có người dùng thì thêm số, ví dụ `christmast2026-khoa`).

**Cách khác: Firebase Hosting** (dùng chung dự án ở bước 1)
```
npm install -g firebase-tools
firebase login
firebase init hosting     # chọn project, public directory: thư mục chứa index.html
firebase deploy
```
→ địa chỉ `https://ten-du-an.web.app`

**Hoặc GitHub Pages:** tạo repo tên `Christmast2026`, đưa `index.html` lên, vào Settings → Pages → chọn nhánh `main` → địa chỉ `https://<tên-github>.github.io/Christmast2026/`.

---

## Bước 3: Tạo mã QR

1. Mở web đã đưa lên mạng, chọn **Chỉ xem cây**, rồi bấm nút **QR** ở góc trên phải.
2. Nhấn giữ ảnh QR để lưu (hoặc chụp màn hình) và in ra.

Bạn cũng có thể dùng bất kỳ trang tạo QR nào, dán địa chỉ web ở bước 2 vào.

---

## Tuỳ chỉnh nhanh (trong `index.html`)

| Muốn đổi | Tìm |
|---|---|
| Màu thiệp | `const COLORS = [...]` |
| Độ dài tên / lời chúc | `MAX_NAME`, `MAX_MSG` (nhớ sửa luôn số trong Rules) |
| Lời chúc mẫu ở chế độ thử (hiện để trống) | `const SAMPLE = []` |
| Tiêu đề trang | thẻ `<h1 class="title">` và `<h2>` |

## Mỗi người 1 thiệp

Mỗi điện thoại (trình duyệt) có một mã riêng, và thiệp được lưu đúng theo mã đó nên Firebase từ chối lần gửi thứ hai. Ai dùng trình duyệt khác, tab ẩn danh hoặc xoá dữ liệu trình duyệt thì vẫn gửi thêm được. Muốn chặn hoàn toàn thì phải bắt đăng nhập. Muốn cho một người gửi lại, hãy xoá thiệp của họ trong `wishes`: mã thiệp chính là mã máy của họ.

## Recap sau Giáng sinh

Từ **ngày 26/12 đến hết tháng 1**, web tự hiện nút **Recap** (góc trên bên trái, và nút lớn ở màn hình đầu). Recap là chuỗi màn hình kiểu story, chạm để qua màn tiếp:
1. Tổng số thiệp, số người gửi, số ảnh.
2. Giờ và ngày cây đông vui nhất.
3. Những lời chúc được nhắc nhiều nhất (giáng sinh, an lành, sức khoẻ...).
4. Người treo thiệp đầu tiên và cuối cùng, lời chúc dài nhất.
5. Ảnh mọi người gửi kèm.
6. Tất cả lời chúc chạy chữ như cuối phim.
7. Lời cảm ơn kèm pháo hoa, và nút **Lưu ảnh recap** để lưu hoặc chia sẻ ảnh tổng kết.

**Xem trước ngay:** https://veckhoa.github.io/Christmast2026/?recap

## Ngày và đêm

Bầu trời đổi theo **giờ trên điện thoại của người xem**:
- **Sáng** (khoảng 7h–17h): trời xanh, có mặt trời.
- **Bình minh / hoàng hôn** (khoảng 5h–7h, 17h–19h30): trời cam tím.
- **Đêm**: trời tối, có trăng, sao lấp lánh và sao băng. Đèn dây, quả châu, ngôi sao và đèn đường sáng rõ hơn.

Cảnh tự cập nhật mỗi phút. Muốn xem thử giờ khác, thêm `?gio=21` vào cuối địa chỉ web (ví dụ `https://christmast2026.netlify.app/?gio=21`). Đừng dùng địa chỉ có `?gio=` để làm mã QR.

## Pháo hoa và hiệu ứng Giáng sinh

- **Pháo hoa chỉ nổ khi chạm lên bầu trời** (web mở lên không tự bắn). Trong dịp Giáng sinh (từ 17h ngày 24/12 đến hết 25/12), lần chạm đầu tiên sẽ làm pháo hoa xếp thành chữ **MERRY CHRISTMAS**, sau đó cứ khoảng 12 giây chạm lại sẽ hiện chữ lần nữa.
- **Xe tuần lộc của ông già Noel** bay ngang trời vào ban đêm (dịp Giáng sinh thì bay cả ban ngày), con tuần lộc đầu có mũi đỏ.
- **Cực quang** xanh tím uốn lượn trên trời đêm.
- Chạm xuống tuyết thì tóe ra tia sáng nhỏ.
- **Mở thiệp:** phong bì bay ra giữa màn hình, mở nắp, lá thư trượt ra, phong bì tan thành bụi rồi lá thư hiện lên. Bấm ◀ ▶ hoặc vuốt để lá thư tan thành bụi và thiệp kế tiếp hiện ra.
- **Gửi thiệp:** bảng nhập tan thành bụi, từng chữ trong lời chúc bay vào lá thư, rồi phong bì gập lại và bay lên cây.
- Khi một thiệp mới được treo lên cây, kể cả thiệp người khác vừa gửi, chỗ đó sẽ lóe sáng.
- Dòng chữ dưới tiêu đề đếm ngược số ngày đến Giáng sinh.

**Xem thử ngay (demo):** thêm `?demo` vào cuối địa chỉ: https://veckhoa.github.io/Christmast2026/?demo
Chế độ demo bật trời đêm, cực quang, xe tuần lộc bay thường xuyên, và chữ MERRY CHRISTMAS khi chạm trời. Lời chúc gửi ở chế độ demo vẫn lưu thật lên cây chung. Đừng dùng link có `?demo` để làm mã QR.

## Cách web hoạt động

1. Quét QR → nhập tên → viết lời chúc → **Treo lên cây**.
2. Bảng chữ tan thành bụi. Phần chữ bay vào lá thư trong phong bì, phần bụi còn lại gom thành cây thông pixel (mọc từ gốc lên ngọn).
3. Lá thư trượt vào phong bì, nắp gập lại, dán tem vàng, rồi phong bì bay lên treo vào một chỗ trên cây.
4. Ai cũng chạm được vào từng thiệp để đọc. Trong thiệp có thể vuốt trái/phải hoặc bấm ◀ ▶ để xem thiệp khác.
5. Khi có người khác gửi, thiệp mới tự "bật" lên cây trên mọi điện thoại đang mở, không cần tải lại trang.
6. Cây xếp vừa khoảng 30–40 thiệp với kích thước lớn. Khi đông người hơn, thiệp tự thu nhỏ lại để vừa (hiển thị tối đa 600 lời chúc).
