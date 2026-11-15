# NINJAMOD PC — BẢN NHÁP, CHƯA KIỂM CHỨNG

File `ninjamod-pc.js` trong thư mục này **chưa được chạy thử trên Zalo PC thật**. Nó viết dựa trên giả định Zalo PC là app Electron và có thể `require("http")`/`require("https")` ngay trong script Frida — giả định này **có thể sai**, vì script Frida thường chạy trong runtime JS riêng của Frida (QuickJS/V8 của Frida), không phải runtime Node.js thật của app đích, nên `require` kiểu Node có thể không hoạt động như mong đợi.

## Việc cần làm trước khi dùng file này

1. Xác nhận Zalo PC có phải Electron không: vào thư mục cài Zalo (Windows: `%LOCALAPPDATA%\Programs\Zalo\`), tìm `electron.exe` hoặc thư mục `resources` chứa `app.asar`.
2. Nếu đúng là Electron, cách đáng tin hơn Frida ở đây là dùng **Node.js Inspector Protocol** (`--inspect`) hoặc **Chrome DevTools Protocol** (`--remote-debugging-port`) để chạy JS thẳng trong tiến trình thật của Zalo, thay vì đoán cách Frida tương tác với Node bên trong.
3. Cả hai cách trên đều cần Zalo PC **cho phép** cờ debug này — nhiều app thương mại tắt sẵn để chống chỉnh sửa, cần thử mới biết.

Không cài đặt hay chạy file này lên máy thật cho tới khi bước 1–2 được xác nhận.
