# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Soạn `AGENTS.md` cho `starter-booking-app`, tối đa 15 dòng, mỗi dòng kiểm được; bỏ dòng code đã kể rõ. | `AGENTS.md` 15 dòng quy ước cho UI, API, dữ liệu, style và kiểm thử. | Đếm đúng 15 dòng; đọc từng dòng và đối chiếu với `src/`, `server/`, `package.json`. |
| 2 | Dựng màn "Lịch theo phòng" cho app đặt phòng họp trong `starter-booking-app`. Đọc `AGENTS.md` trước. Lễ tân cần chọn một phòng và xem ai đặt giờ nào để trả lời điện thoại nhanh. Chỉ hiện booking chưa hủy, sắp xếp ngày rồi giờ; phòng không có lịch phải có lời nhắn; giao diện/ngày giờ giống các màn đã có; màn chỉ xem, không sửa/hủy. Dùng API hiện có, thêm filter `roomId` nếu cần. Trước khi báo xong chạy `npm run build` và bấm qua các nút nav. | Màn `RoomSchedule`, filter `roomId` trong `GET /api/bookings`, helper `formatDate` dùng chung, evidence API + ảnh 4 màn. | Chạy `npm run build`, `npm run server`, `npm run dev`, `npm run screenshot`; mở `evidence/` đối chiếu JSON và ảnh. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: hai booking test tạo bằng PowerShell bị mất dấu tiếng Việt (`Họp Lan sáng` thành `H?p Lan s�ng`).
- Phát hiện bằng cách nào: gọi `GET /api/bookings?roomId=1` thấy `title` sai dấu.
- Đã xử lý và kiểm lại ra sao: hủy booking id 4–5 bằng `PATCH /api/bookings/:id/cancel`, tạo lại bằng Node `fetch` UTF-8, rồi gọi lại API thấy `title` đúng dấu trong `evidence/api-02-bookings-room1.json`.

## 3. Bảng đối chiếu quy ước `AGENTS.md`

| Dòng quy ước | Đạt? | Đã bấm/kiểm gì |
|---|---|---|
| UI và thông báo lỗi tiếng Việt | Đạt | Đọc `src/RoomSchedule.jsx`, `src/main.jsx`; ảnh `01-06-*.png` hiển thị tiếng Việt, không thấy text Anh trong màn mới. |
| Điều hướng ở `src/main.jsx` | Đạt | Thêm `schedule` vào `TITLES`, nút nav và nhánh render; script bấm lần lượt Phòng họp → Đặt phòng → Lịch của tôi → Lịch theo phòng. |
| Dữ liệu qua `fetch('/api/...')`, không hardcode | Đạt | `RoomSchedule` fetch `/api/rooms` và `/api/bookings?roomId=...`; `evidence/api-01-rooms.json`, `api-02..05-*.json` là nguồn dữ liệu. |
| Chỉ hiện booking chưa hủy, sort `date` rồi `startTime` | Đạt | `server/index.js` giữ `cancelled_at IS NULL` và `ORDER BY b.date, b.start_time`; booking Hà phòng Trúc đã hủy không còn trong `api-03-bookings-room2-empty.json` (`[]`). |
| Ngày giờ theo `formatDate` và `startTime–endTime` | Đạt | Tách `src/dateUtils.js`, `MyBookings` và `RoomSchedule` cùng import; ảnh lịch theo phòng hiển thị dạng `Thứ, dd/mm · HH:mm–HH:mm`. |
| Màn chỉ xem, không sửa/hủy | Đạt | `RoomSchedule.jsx` chỉ có `fetch` GET; không render nút Đổi giờ/Hủy lịch; ảnh `04-06-*.png` không có nút hành động trên booking. |
| API mới trong `server/index.js`, trả JSON qua `send` | Đạt | Filter `roomId` đặt trong `GET /api/bookings` ở `server/index.js`, vẫn `return send(response, 200, rows)`. |
| Query booking lọc `roomId`/`owner`, giữ sort và chưa hủy | Đạt | Gọi `/api/bookings?roomId=1`, `roomId=2`, `roomId=3`, `owner=Nam`; JSON tương ứng trong `evidence/api-02..05-*.json`. |
| Không sửa trực tiếp `server/data.db` | Đạt | Chỉ dùng API `POST/PATCH/GET` để tạo và hủy booking test; không mở/sửa file `data.db`. |
| Style dùng class/biến trong `styles.css` | Đạt | Thêm `.schedule-controls` dùng biến sẵn có, không inline style, không mã màu mới. |
| Owner mặc định `Nam` | Đạt | `MyBookings` vẫn fetch `owner=Nam`; `evidence/api-05-bookings-owner-nam.json` chỉ có booking của Nam. |
| Chạy `npm run build` và bấm hết nav | Đạt | `npm run build` thành công; `npm run screenshot` bấm 4 nút nav và chụp `01-rooms.png` đến `06-schedule-room3.png`. |
| Bằng chứng trong `evidence/` | Đạt | `evidence/` có `api-01-rooms.json` đến `api-05-bookings-owner-nam.json` và `01-rooms.png` đến `06-schedule-room3.png`. |
| Không commit `node_modules`, `server/data.db`, `.env` | Đạt | Không tạo `.env`; `.gitignore` đã loại `node_modules/`, `dist/`, `server/data.db`; evidence chỉ chứa png/json. |
| Mâu thuẫn mockup/tài liệu thì API và đề là đúng | Đạt | Không dùng mockup; khi PowerShell làm sai dấu dữ liệu test, đã sửa theo API/UTF-8 thay vì giữ dữ liệu sai. |
