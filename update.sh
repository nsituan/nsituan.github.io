#!/bin/bash
# Đẩy mọi thay đổi lên GitHub -> trang tự cập nhật sau ~1 phút.
# Dùng:  ./update.sh "nội dung thay đổi"
set -e
cd "$(dirname "$0")"
# Tự cập nhật ngày "updated" trong profile.json
sed -i '' -E "s/\"updated\": \"[0-9-]+\"/\"updated\": \"$(date +%F)\"/" data/profile.json
git add -A
git commit -m "${1:-Cập nhật nội dung $(date '+%F %H:%M')}" || { echo "Không có gì thay đổi."; exit 0; }
git push
echo "✅ Đã đẩy lên. Xem tại https://nsituan.github.io (đợi ~1 phút)"
