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
    // bang xep hang: moi may 1 dong cho moi tro, chi duoc thay bang diem cao hon
    match /scores/{g}/top/{k} {
      allow read: if true;
      allow create, update: if k.matches('^[A-Za-z0-9]{20}$') && g in ['brick','catch','run','stack','throw','meoman','meoreb','meoboss','meodun']
        && request.resource.data.keys().hasOnly(['name','n','ts'])
        && request.resource.data.name is string && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 24
        && !bad(request.resource.data.name)
        && request.resource.data.n is int && request.resource.data.n > 0
        && request.resource.data.n <= (g == 'brick' ? 100000 : g == 'run' ? 20000 : g == 'stack' ? 3000 : g == 'meoman' ? 10000 : g == 'meoreb' ? 100000 : g == 'meoboss' ? 1000000 : g == 'meodun' ? 100 : 400)
        && request.resource.data.ts == request.time
        && (resource == null || request.resource.data.n > resource.data.n
          || (g.matches('^meo.*') && request.resource.data.n == resource.data.n));
      allow delete: if isOwner();
    }
    // game Meo san kho bau: trum the gioi, moi luot cong toi da 1200 diem, toi het 31/12
    match /world/{d} {
      allow read: if true;
      allow create: if d.matches('^2026-12-(2[3-9]|3[01])$') && request.time < timestamp.date(2026, 12, 31) + duration.value(17, 'h')
        && request.resource.data.keys().hasOnly(['n']) && request.resource.data.n is int
        && request.resource.data.n > 0 && request.resource.data.n <= 1200;
      allow update: if request.time < timestamp.date(2026, 12, 31) + duration.value(17, 'h')
        && request.resource.data.keys().hasOnly(['n']) && request.resource.data.n is int
        && request.resource.data.n > resource.data.n && request.resource.data.n <= resource.data.n + 1200;
      allow delete: if isOwner();
    }
    // nguoi tuyet khong lo: ai cung to duoc toi 0h ngay 25/12/2026 gio Viet Nam, sau do khoa lai
    function manOpen() {
      return request.time < timestamp.date(2026, 12, 24) + duration.value(17, 'h');
    }
    match /snowman/{t} {
      allow read: if true;
      allow create, update: if isOwner() || (manOpen() && t in ['a','b','c','d','e','f','g','h','i','j','k','l','m','n','o','p','q','r','s','t','u','v']
        && request.resource.data.keys().hasOnly(['d','ts']) && request.resource.data.ts == request.time
        && request.resource.data.d is string && request.resource.data.d.size() == (t in ['j','k','l','m','n'] ? 25600 : t in ['o','p','q','r'] ? 19200 : t in ['s','t','u','v'] ? 16000 : 12800) && request.resource.data.d.matches('^[.a-p]*$'));
      allow delete: if isOwner();
    }
    match /snowman/by {
      allow create: if manOpen() && request.resource.data.keys().hasOnly(['ids']) && request.resource.data.ids is list && request.resource.data.ids.size() == 1;
      allow update: if manOpen() && request.resource.data.keys().hasOnly(['ids']) && request.resource.data.ids.size() == resource.data.ids.size() + 1
        && request.resource.data.ids.size() <= 3000 && request.resource.data.ids.hasAll(resource.data.ids);
    }
    // timelapse nguoi tuyet: moi nua gio 1 tam, ai chup truoc thi giu tam do
    match /snaps/{t} {
      allow read: if true;
      allow create: if manOpen() && t == string(int(request.time.toMillis() / 1800000))
        && request.resource.data.keys().hasOnly(['d','ts']) && request.resource.data.ts == request.time
        && request.resource.data.d is string && request.resource.data.d.size() > 0 && request.resource.data.d.size() <= 600000;
      allow delete: if isOwner();
    }
    // so bong tuyet dem chung, moi lan them toi da 60
    match /stats/snow {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['n']) && request.resource.data.n is int
        && request.resource.data.n > 0 && request.resource.data.n <= 60;
      allow update: if request.resource.data.keys().hasOnly(['n']) && request.resource.data.n is int
        && request.resource.data.n > resource.data.n && request.resource.data.n <= resource.data.n + 60;
    }
    function isOwner() {
      return request.auth != null && request.auth.token.email == 'EMAIL_CHU_CAY' && request.auth.token.email_verified == true;
    }
    function bad(s) {
      return s.matches('(?i)[\\s\\S]*(^|[^\\p{L}\\p{N}])(vãi cả lồn|vãi lồn|fucking|asshole|địt mẹ|dit me|đụ má|đụ mẹ|chịch|đù má|đù mẹ|du ma|du me|bitch|pussy|đếch|điếm|buồi|nứng|xoạc|dume|đcmm|dcmm|vloz|vclm|fuck|shit|dick|cock|cunt|porn|địt|đéo|lồn|cặc|dái|cứt|đmm|dmm|đcm|dcm|cđm|cdm|đkm|dkm|cmm|clm|cxc|cak|loz|lìn|vcl|vkl|vcc|djt|đjt|dit|fck|sex|xxx|đụ|đĩ|đm|dm|cl|cc|lz|vl)([^\\p{L}\\p{N}]|$)[\\s\\S]*');
    }
    function validWish(id) {
      let d = request.resource.data;
      return d.keys().hasOnly(['name','msg','c','ts','p','k','a'])
        && d.name is string && d.name.size() > 0 && d.name.size() <= 24
        && d.msg is string && d.msg.size() > 0 && d.msg.size() <= 200
        && d.c is string && d.c.size() <= 9 && (!('a' in d) || (d.a is string && d.a.size() <= 8))
        && (!('p' in d) || d.p == d.get('k', id))
        && d.ts == request.time
        && ('k' in d ? (d.k is string && d.k.matches('^[A-Za-z0-9]{20}$') && id == d.name.replace('/', '-') + '_' + d.k)
                     : id.matches('^[A-Za-z0-9]{20}$'));
    }
    function onePerPhone(id) {
      let d = request.resource.data;
      return 'k' in d
        ? getAfter(/databases/$(database)/documents/devices/$(d.k)).data.w == id
        : !existsAfter(/databases/$(database)/documents/devices/$(id));
    }
    function lockOk(k) {
      let d = request.resource.data;
      return k.matches('^[A-Za-z0-9]{20}$') && d.keys().hasOnly(['w']) && d.w is string && d.w.size() <= 60
        && (existsAfter(/databases/$(database)/documents/wishes/$(d.w)) || existsAfter(/databases/$(database)/documents/pending/$(d.w)));
    }
    function validReply(id) {
      let d = request.resource.data;
      return id.matches('^[A-Za-z0-9]{20}$')
        && d.keys().hasOnly(['w','name','msg','k','ts'])
        && d.name is string && d.name.size() > 0 && d.name.size() <= 24
        && d.msg is string && d.msg.size() > 0 && d.msg.size() <= 200
        && d.k is string && d.k.matches('^[A-Za-z0-9]{20}$')
        && d.w is string && d.w.size() <= 60
        && d.ts == request.time
        && exists(/databases/$(database)/documents/wishes/$(d.w));
    }
    // tim: moi may chi +1 hoac -1 cho moi thiep, khop voi danh sach likes cua may do
    function heartOk(id) {
      let n = request.resource.data;
      let after = getAfter(/databases/$(database)/documents/likes/$(n.lk)).data.w;
      let had = exists(/databases/$(database)/documents/likes/$(n.lk))
        && get(/databases/$(database)/documents/likes/$(n.lk)).data.w.hasAny([id]);
      return n.diff(resource.data).affectedKeys().hasOnly(['h','lk'])
        && n.lk is string && n.h is int && n.h >= 0
        && after.hasAny([id]) != had
        && n.h == resource.data.get('h', 0) + (had ? -1 : 1);
    }
    function replyCountOk(id) {
      let n = request.resource.data;
      return n.diff(resource.data).affectedKeys().hasOnly(['r','rk'])
        && n.rk is string && n.r is int
        && n.r == resource.data.get('r', 0) + 1
        && !exists(/databases/$(database)/documents/replies/$(n.rk))
        && getAfter(/databases/$(database)/documents/replies/$(n.rk)).data.w == id;
    }
    // aura: chi may giu ma bi mat cua thiep (keys) moi doi duoc
    function auraOk(id) {
      let n = request.resource.data;
      return n.diff(resource.data).affectedKeys().hasOnly(['a'])
        && id.matches('[\\s\\S]*_' + resource.data.k)
        && getAfter(/databases/$(database)/documents/keys/$(resource.data.k)).data.a == n.a
        && getAfter(/databases/$(database)/documents/keys/$(resource.data.k)).data.ts == request.time;
    }
    function keyOk() {
      let d = request.resource.data;
      return d.keys().hasOnly(['s','a','ts']) && d.s is string && d.s.matches('^[A-Za-z0-9]{40}$')
        && d.a in ['','gold','red','pink','purple','blue','green','rainbow'] && d.ts == request.time;
    }
    match /keys/{k} {
      allow read: if false;
      allow create: if k.matches('^[A-Za-z0-9]{20}$') && keyOk();
      allow update: if keyOk() && request.resource.data.s == resource.data.s;
      allow delete: if isOwner();
    }
    match /wishes/{id} {
      allow read: if true;
      allow create: if isOwner() || (validWish(id)
        && !bad(request.resource.data.name) && !bad(request.resource.data.msg)
        && !exists(/databases/$(database)/documents/pending/$(id))
        && onePerPhone(id));
      allow delete: if isOwner();
      allow update: if isOwner() || auraOk(id) || heartOk(id) || replyCountOk(id);
    }
    match /likes/{k} {
      allow get: if true;
      allow create: if k.matches('^[A-Za-z0-9]{20}$')
        && request.resource.data.keys().hasOnly(['w','x'])
        && request.resource.data.w == [request.resource.data.x]
        && getAfter(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.lk == k
        && getAfter(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.h
           == get(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.get('h', 0) + 1;
      allow update: if request.resource.data.keys().hasOnly(['w','x'])
        && request.resource.data.w.size() <= 600
        && ((request.resource.data.w.size() == resource.data.w.size() + 1
              && request.resource.data.w.hasAll(resource.data.w.concat([request.resource.data.x]))
              && getAfter(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.h
                 == get(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.get('h', 0) + 1)
          || (request.resource.data.w.size() == resource.data.w.size() - 1
              && resource.data.w.hasAll(request.resource.data.w.concat([request.resource.data.x]))
              && getAfter(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.h
                 == get(/databases/$(database)/documents/wishes/$(request.resource.data.x)).data.get('h', 0) - 1));
      allow delete: if isOwner();
    }
    match /replies/{id} {
      allow read: if true;
      allow create: if isOwner() || (validReply(id)
        && !bad(request.resource.data.name) && !bad(request.resource.data.msg)
        && getAfter(/databases/$(database)/documents/wishes/$(request.resource.data.w)).data.rk == id);
      allow delete: if isOwner();
      allow update: if false;
    }
    match /pending/{id} {
      allow create: if (!('w' in request.resource.data) && validWish(id) && onePerPhone(id)
          && !exists(/databases/$(database)/documents/wishes/$(id)))
        || ('w' in request.resource.data && validReply(id));
      allow read, delete: if isOwner();
      allow update: if false;
    }
    match /devices/{k} {
      allow get: if true;
      allow create: if isOwner() || (lockOk(k)
        && !exists(/databases/$(database)/documents/wishes/$(k))
        && !exists(/databases/$(database)/documents/pending/$(k)));
      allow update: if isOwner() || (lockOk(k)
        && !exists(/databases/$(database)/documents/wishes/$(resource.data.w))
        && !exists(/databases/$(database)/documents/pending/$(resource.data.w)));
      allow delete: if isOwner();
    }
    match /photos/{id} {
      allow get: if true;
      allow create: if id.matches('^[A-Za-z0-9]{20}$')
        && request.resource.data.keys().hasOnly(['d','ts'])
        && request.resource.data.d is string
        && request.resource.data.d.size() <= 700000
        && request.resource.data.ts == request.time;
      allow delete: if isOwner();
      allow update: if false;
    }
  }
}
```

   Thay `EMAIL_CHU_CAY` bằng email Google của chủ cây.

   Quy tắc này cho phép ai cũng đọc và thêm lời chúc, nhưng chỉ chủ cây xoá được thiệp. Thiệp có từ cấm vào `pending`, chỉ chủ cây đọc được. Tên tối đa 24 ký tự, lời chúc tối đa 200 ký tự.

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

Mỗi điện thoại (trình duyệt) có một mã riêng. Trong Firebase, document của thiệp tên là `tên người gửi_mã máy`, ví dụ `Khánh Ngọc_a1B2...`, nên tìm theo tên được. Phần mã máy giúp hai người trùng tên không bị đụng nhau. Collection `devices` ghi máy nào đã gửi thiệp nào để Firebase từ chối lần gửi thứ hai, kể cả khi đổi tên.

Thiệp cũ mang mã ngẫu nhiên sẽ tự đổi sang tên người gửi khi chủ cây mở web và đã đăng nhập Google.

Muốn cho một người gửi lại, hãy xoá thiệp của họ trong `wishes`, không cần đụng tới `devices`. Ai dùng trình duyệt khác, tab ẩn danh hoặc xoá dữ liệu trình duyệt thì vẫn gửi thêm được.

## Duyệt thiệp có từ nhạy cảm

Thiệp có từ trong danh sách không lên cây chung mà vào hàng chờ `pending`. Người gửi vẫn thấy thiệp trên máy mình, người khác không thấy. Chủ cây mở link chủ cây, bấm **Duyệt**, đăng nhập Google rồi chọn cho lên cây hoặc xoá.

- `STRONG`: từ tục rõ ràng, chặn ở cả web và Rules. Sửa danh sách này thì phải sửa cả hàm `bad()` trong Rules.
- `SOFT`: từ tuỳ ngữ cảnh, chỉ chặn ở web.
- `ALLOW`: cụm từ được bỏ qua, ví dụ "bầu trời".

Cần bật đăng nhập Google (Authentication → Sign-in method) và thêm tên miền của web vào Authorized domains. Ảnh được bộ nhận diện trong thư mục `loc-anh` kiểm tra ngay trên máy người gửi. Ảnh nghi khiêu dâm, hở hang, hoặc không kiểm tra được thì thiệp vào hàng chờ, ảnh bình thường lên cây ngay. Bộ lọc có thể sai và không nhận ra ảnh bạo lực, xúc phạm; gặp ảnh xấu thì mở thiệp và bấm **Xoá thiệp này**. Chỉnh độ chặt bằng `SAFE_MAX` trong `index.html` (nhỏ hơn là chặt hơn). Khi đưa web lên nơi khác, nhớ chép cả thư mục `loc-anh`, `og.jpg`, `nha-noel.js` và `nguoi-tuyet.js`.

## Tim, trả lời, xoá thiệp

- **Thả tim:** mỗi điện thoại thả được 1 tim cho mỗi thiệp, bấm lại để bỏ. Số tim nằm ở trường `h` của thiệp, danh sách máy đã thả nằm ở `likes`.
- **Trả lời:** ai cũng trả lời được thiệp của nhau. Câu trả lời nằm ở `replies`. Có từ cấm thì vào `pending` chờ duyệt. Khi có trả lời mới, chủ thiệp và những người đã trả lời trong thiệp đó thấy bảng thông báo lúc mở web (hoặc ngay lập tức nếu đang mở), chạm vào để xem. Web không gửi được thông báo khi đã đóng.
- **Xoá thiệp ngay trên web:** ở chế độ chủ cây và đã đăng nhập Google, mở thiệp rồi bấm **Xoá thiệp này** hai lần. Ảnh và câu trả lời của thiệp cũng bị xoá, người gửi có thể gửi thiệp mới.

## Aura của thiệp

Ở bảng viết lời chúc, người gửi chọn 1 trong 7 màu aura (hoặc không). Màu lưu ở trường `a` của thiệp. Thiệp trên cây phát sáng nhẹ, mở ra thì quả cầu sáng bay từ cây ra, bung sóng pixel, rồi vầng sáng và hạt pixel phập phồng quanh lá thư. Đóng thiệp thì lá thư tan thành bụi cùng màu và bay về đúng chỗ trên cây. Thêm hoặc đổi màu ở `const AURAS` trong `index.html`.

Thiệp đã treo rồi vẫn đổi được aura: người gửi mở thiệp của mình, bấm **Thêm aura** hoặc **Đổi aura**, chọn màu rồi **Lưu aura**. Mỗi thiệp có một mã bí mật chỉ nằm trên máy đã gửi (và trong `keys`, không ai đọc được qua web). Firestore chỉ cho đổi khi đúng mã, nên máy khác không đổi được. Xoá dữ liệu trình duyệt hoặc mở bằng trình duyệt khác thì không đổi được nữa.

## Lưu thiệp thành ảnh

Mở một thiệp, bấm **Lưu ảnh** để tạo ảnh dọc 1080 x 1920 có lời chúc, ảnh đính kèm và aura, vừa khung story. Nhấn giữ ảnh, hoặc bấm **Chia sẻ** / **Tải ảnh**.

## Đếm ngược và pháo hoa 0h

Trong 24 giờ cuối, dòng dưới tên cây đếm ngược từng giây. 10 giây cuối hiện số lớn, đúng 0h ngày 25/12 giờ Việt Nam pháo hoa tự bắn 90 giây trên mọi máy đang mở web. Sau đó vẫn chạm trời để bắn. Xem thử: thêm `?demnguoc` vào cuối địa chỉ web. Web đang đóng thì không tự mở lên được.

## Người tuyết khổng lồ

Ở màn hình cây, vuốt từ trái sang phải (hoặc bấm **◀ Vẽ**). Lúc mới vào chỉ có người tuyết để ngắm (kéo một ngón để nhìn quanh), bấm **✎ Vẽ** mới hiện bảng màu, bấm **✓ Xong** để về chế độ ngắm. Chủ cây có thêm nút đỏ **Xoá hết nét vẽ** (đang chọn một phần thì chỉ xoá phần đó), bấm hai lần để xoá; chưa rời màn hình thì bấm **↶ Khôi phục** được. Người tuyết ban đầu trắng hoàn toàn. Mọi người cùng tô chung một người tuyết: chọn phần để phóng to, chọn màu, vẽ bằng một ngón, phóng to thu nhỏ bằng hai ngón. Nét của người khác hiện ra sau khoảng 20 giây. Sau lưng người tuyết là tấm bảng trắng lớn, xung quanh là trời, trăng, mây, cây, nhà, cỏ, mặt tuyết, chỗ nào cũng tô được. Tranh nằm ở `snowman/a` đến `v` (22 mảnh); số người vẽ ở `snowman/by`. Đúng 0h ngày 25/12/2026 giờ Việt Nam tranh khoá lại (cả trên web lẫn trong Firestore), mọi người lưu hình được và hình có trong Recap. Xem thử lúc đã khoá: thêm `?chot`. Code nằm trong `nguoi-tuyet.js`; đổi giờ khoá thì sửa cả `CLOSE` trong file đó và `manOpen` trong Rules.

## Game Mèo săn kho báu

Nằm ở `game/index.html`, mở bằng nút **Chơi game** ở màn hình cây. Tiến trình lưu trên từng máy.

Bảng xếp hạng của game (màn, tái sinh, hạ trùm, hầm ngục) lưu ở `scores/meoman`, `scores/meoreb`, `scores/meoboss`, `scores/meodun`, chốt lúc 23:59 ngày 31/12/2026.

Trùm thế giới mở 19:00 đến 23:59 mỗi tối, tổng điểm cả web lưu ở `world/<ngày>`.

Thông báo mời chơi hiện khi mở web (khối `evt` ở đầu `index.html`), mỗi lần mở một lần, tự ngừng sau 31/12/2026.

## Bảng xếp hạng

Tấm bảng cúp trong nhà, top 10 cho từng trò, lưu ở `scores/<trò>/top/<mã máy>`. Mỗi máy chỉ giữ điểm cao nhất. Tên có từ cấm không lên bảng. Ở chế độ chủ cây, mỗi dòng có nút ✕ để xoá.

## Ngôi nhà Noel và 5 trò chơi

Ở màn hình cây, vuốt từ phải sang trái (hoặc bấm **Nhà ▶**) để vào ngôi nhà, vuốt ngược lại (hoặc **◀ Cây**) để về. Chạm đồ vật để chơi: lò sưởi (Phá gạch), dãy tất (Hứng quà), sofa (Tuần lộc vượt tuyết), quả cầu tuyết (Đắp người tuyết), cửa sổ (Ném tuyết trúng đích). Kỷ lục lưu trên từng máy, điểm cao nhất được gửi lên bảng xếp hạng.

Toàn bộ nằm trong file `nha-noel.js`, nhớ chép theo khi đưa web lên nơi khác. Sửa file này thì tăng số `?v=2` ở dòng `import("./nha-noel.js?v=10")` cuối `index.html` để điện thoại tải bản mới.

## Ném tuyết

- **Ném tuyết:** chạm người tuyết để ném. Số bóng tuyết đếm chung nằm ở `stats/snow`, mỗi máy gửi 6 giây một lần. Cứ thêm 100 quả thì bắn pháo hoa.

## Năm mới

Từ 0h ngày 31/12 (giờ Việt Nam) cây tự đổi sang đỏ vàng với lì xì và biển năm mới, đếm ngược, 0h ngày 1/1 bắn pháo hoa 90 giây và nhạc đổi sang Auld Lang Syne. Trang trí giữ đến hết tháng 1. Xem thử: thêm `?namoi` vào cuối địa chỉ web.

## Nhạc

Web tự chơi 4 bài Giáng sinh cổ đã hết bản quyền bằng tiếng hộp nhạc: Jingle Bells, Silent Night, Deck the Halls, We Wish You a Merry Christmas. Nhạc mặc định bật, bắt đầu sau lần chạm đầu tiên (trình duyệt không cho tự phát sớm hơn). iPhone gạt sang im lặng thì không có tiếng. Chỉnh to nhỏ bằng số `VOLUME` trong `index.html`.

## Ảnh xem trước khi gửi link

File `og.jpg` là ảnh hiện ra khi dán link vào Zalo, Messenger, Facebook. Muốn đổi ảnh thì thay file này, kích thước 1200 x 630.

## Khôi phục tranh người tuyết

Vào bằng link chủ cây, mở người tuyết, bấm **Tranh cũ**: chọn một tấm (web chụp 30 phút một lần), bấm hai lần **Trả tranh về lúc này**. Dùng được cả sau khi tranh đã khoá. Tranh ngay trước khi trả được cất trên máy của bạn và hiện trong danh sách, để đổi ý thì lấy lại.

## Recap sau Giáng sinh

Từ **ngày 25/12 đến hết tháng 1**, web tự hiện nút **Recap** (góc trên bên trái, và nút lớn ở màn hình đầu). Recap là chuỗi màn hình kiểu story, chạm để qua màn tiếp:
1. Tổng số thiệp, số người gửi, số ảnh.
2. Giờ và ngày cây đông vui nhất.
3. Những lời chúc được nhắc nhiều nhất (giáng sinh, an lành, sức khoẻ...).
4. Người treo thiệp đầu tiên và cuối cùng, lời chúc dài nhất.
5. Ảnh mọi người gửi kèm.
6. Tất cả lời chúc chạy chữ như cuối phim.
7. Lời cảm ơn kèm pháo hoa, và nút **Lưu ảnh recap** để lưu hoặc chia sẻ ảnh tổng kết.

8. **Timelapse người tuyết:** từ 22/12, cứ 30 phút có người vào vẽ hoặc xem thì web chụp lại tranh một lần (`snaps`), Recap ghép thành phim khoảng 15 giây, có nút lưu video và lưu hình. Chủ cây thấy thêm nút **Xoá khung này**: bấm để dừng ở khung đang chiếu, bấm lần nữa để xoá khung đó.
9. **Quán quân** từng trò trong nhà Noel và tổng số bóng tuyết.
10. **Ảnh chung**: cây thông với tên mọi người, có nút lưu để đăng lên nhóm.

**Xem trước ngay:** https://veckhoa.github.io/Christmast2026/?recap (chỉ trang người tuyết: `?recap=ve`)

## Ngày và đêm

Bầu trời đổi theo **giờ trên điện thoại của người xem**:
- **Sáng** (khoảng 7h–17h): trời xanh, có mặt trời.
- **Bình minh / hoàng hôn** (khoảng 5h–7h, 17h–19h30): trời cam tím.
- **Đêm**: trời tối, có trăng, sao lấp lánh và sao băng. Đèn dây, quả châu, ngôi sao và đèn đường sáng rõ hơn.

Cảnh tự cập nhật mỗi phút. Muốn xem thử giờ khác, thêm `?gio=21` vào cuối địa chỉ web (ví dụ `https://christmast2026.netlify.app/?gio=21`). Đừng dùng địa chỉ có `?gio=` để làm mã QR.

## Pháo hoa và hiệu ứng Giáng sinh

- **Pháo hoa chỉ nổ khi chạm lên bầu trời** (web mở lên không tự bắn, trừ 90 giây sau 0h ngày 25/12). Trong dịp Giáng sinh (từ 17h ngày 24/12 đến hết 25/12), lần chạm đầu tiên sẽ làm pháo hoa xếp thành chữ **MERRY CHRISTMAS**, sau đó cứ khoảng 12 giây chạm lại sẽ hiện chữ lần nữa.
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
