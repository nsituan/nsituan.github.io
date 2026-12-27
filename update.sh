#!/bin/bash
# Đẩy mọi thay đổi lên GitHub -> trang tự cập nhật sau ~1 phút.
# Dùng:  ./update.sh "nội dung thay đổi"
set -e
cd "$(dirname "$0")"
# Tự cập nhật ngày "updated" trong profile.json
sed -i '' -E "s/\"updated\": \"[0-9-]+\"/\"updated\": \"$(date +%F)\"/" data/profile.json
# Đổi số phiên bản CSS/JS để trình duyệt không dùng bản cũ trong cache
V=$(date +%Y%m%d%H%M)
sed -i '' -E "s#(css/style\.css|js/main\.js|js/post\.js)(\?v=[0-9a-z]+)?\"#\1?v=$V\"#g" index.html post.html
python3 tools/seo.py
git add -A
git commit -m "${1:-Cập nhật nội dung $(date '+%F %H:%M')}" || { echo "Không có gì thay đổi."; exit 0; }
git push
echo "✅ Đã đẩy lên. Xem tại https://nsituan.github.io (đợi ~1 phút)"
