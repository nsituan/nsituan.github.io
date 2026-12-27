# Trang web cá nhân

Website tĩnh, **không cần build, không cần server**. Nội dung tách riêng trong JSON & Markdown → cập nhật chỉ bằng cách sửa file.

## Cấu trúc

```
personal-website/
├── index.html          # Trang chủ
├── post.html           # Trang đọc bài viết
├── css/style.css       # Giao diện (sáng/tối)
├── js/main.js          # Render trang chủ từ JSON
├── js/post.js          # Render bài viết Markdown
├── data/profile.json   # ✏️ Thông tin cá nhân, kỹ năng, dự án, kinh nghiệm
├── data/posts.json     # ✏️ Danh sách bài viết
├── posts/*.md          # ✏️ Nội dung bài viết
└── images/             # Ảnh của bạn (avatar, ảnh bài viết)
```

## Chạy thử trên máy

```bash
cd personal-website
python3 -m http.server 8000
# mở http://localhost:8000
```

> Phải chạy qua server (không mở trực tiếp file `index.html`), vì trình duyệt chặn `fetch` file JSON cục bộ.

## Đưa lên online (GitHub Pages — miễn phí)

1. Tạo tài khoản GitHub, tạo repo tên **`<username>.github.io`** (public).
2. Đẩy code lên:
   ```bash
   cd personal-website
   git init
   git add .
   git commit -m "Khởi tạo trang cá nhân"
   git branch -M main
   git remote add origin https://github.com/<username>/<username>.github.io.git
   git push -u origin main
   ```
3. Vào repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Sau ~1 phút, trang chạy tại `https://<username>.github.io`.

*Thay thế:* kéo-thả thư mục vào [Netlify Drop](https://app.netlify.com/drop) hoặc import repo vào [Vercel](https://vercel.com) / Cloudflare Pages — đều tự deploy mỗi lần push.

**Tên miền riêng:** thêm file `CNAME` chứa tên miền (vd. `tuan.dev`) và trỏ DNS theo hướng dẫn của GitHub Pages.

## Cập nhật nội dung thường xuyên

| Muốn làm gì | Sửa file |
|---|---|
| Đổi tên, giới thiệu, avatar, email, mạng xã hội | `data/profile.json` |
| Thêm kỹ năng / dự án / kinh nghiệm | `data/profile.json` (thêm phần tử vào mảng) |
| Viết bài mới | tạo `posts/<slug>.md` + thêm mục vào `data/posts.json` |

Sau đó chạy một lệnh duy nhất (tự cập nhật ngày, commit và push):

```bash
./update.sh "Thêm bài viết mới"
```

💡 **Không cần máy tính:** mở file trên github.com → bấm ✏️ (Edit) → sửa → *Commit changes*. Trang tự cập nhật sau ~1 phút — làm được cả trên điện thoại.

Nhớ cập nhật trường `"updated"` trong `profile.json` để hiện ngày cập nhật ở chân trang.
