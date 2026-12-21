# ChYHab trên máy cá nhân

Chạy `node local.cjs` với Node 22 trở lên rồi mở http://localhost:8769/?games=1. Bản tĩnh vẫn dùng được Single, hội thoại mẫu và Word Flip.

- Để đấu trên cùng máy, mở hai cửa sổ (dùng cửa sổ riêng tư cho hồ sơ khác). Chọn bộ từ ở cả hai, mở Meteor Blast → 1v1. Một người tạo phòng và người kia nhập mã. Hai bên dùng cùng đề từ phần giao nhau của hai bộ. Tối đa 20 câu, 3 tim mỗi người, điểm bằng nhau là hòa. Rời trận sẽ hủy phòng. Phòng chỉ lưu tạm trong RAM. Dùng cho luyện tập, chưa có chống gian lận hay đấu qua Internet.
- ChyBuddy mặc định dùng kịch bản. Chế độ AI tùy chọn cần Ollama và qwen3.5:2b đã có sẵn trên máy. Chỉ gửi chủ đề, vai, hai từ và tối đa sáu tin gần nhất đến mô hình trên 127.0.0.1. Không tự tải mô hình. Khi mô hình lỗi sẽ chuyển về kịch bản. Có thể có phản hồi sai. Lịch sử nằm trong trình duyệt theo vai, có thể xóa từng cuộc trò chuyện. Không dùng hồ sơ trình duyệt chung cho dữ liệu riêng tư.
- Xu chỉ để minh họa. Không triển khai máy chủ thử nghiệm này ra Internet.

## Đối chiếu từ vựng Global Success

Mỗi unit có một nhóm từ chọn lọc. Ba unit ban đầu có nguồn trong js/game-pool.js. Các unit bổ sung theo lớp và số bài dưới đây.

- 7-2 [Unit 2](https://loigiaihay.com/tieng-anh-7-unit-2-tu-vung-a109357.html)
- 7-3 [Unit 3](https://loigiaihay.com/tieng-anh-7-unit-3-tu-vung-a109370.html)
- 7-4 [Unit 4](https://vietjack.com/tieng-anh-7-moi/tu-vung-unit-4-lop-7.jsp)
- 7-5 [Unit 5](https://loigiaihay.com/tieng-anh-7-unit-5-tu-vung-a109496.html)
- 7-6 [Unit 6](https://vietjack.com/tieng-anh-7-moi/tu-vung-unit-6-lop-7.jsp)
- 7-7 [Unit 7](https://vietjack.com/tieng-anh-7-moi/tu-vung-unit-7-lop-7.jsp)
- 7-8 [Unit 8](https://loigiaihay.com/tieng-anh-7-unit-8-tu-vung-a109779.html)
- 7-9 [Unit 9](https://loigiaihay.com/tieng-anh-7-unit-9-tu-vung-a109803.html)
- 7-10 [Unit 10](https://loigiaihay.com/tieng-anh-7-unit-10-tu-vung-a109869.html)
- 7-11 [Unit 11](https://vietjack.com/tieng-anh-7-moi/tu-vung-unit-11-lop-7.jsp)
- 7-12 [Unit 12](https://loigiaihay.com/tieng-anh-7-unit-12-tu-vung-a109952.html)
- 8-3 [Unit 3](https://loigiaihay.com/tieng-anh-8-unit-3-tu-vung-a142143.html)
- 8-4 [Unit 4](https://loigiaihay.com/tieng-anh-8-unit-4-tu-vung-a142312.html)
- 8-5 [Unit 5](https://loigiaihay.com/tieng-anh-8-unit-5-tu-vung-a142313.html)
- 8-6 [Unit 6](https://loigiaihay.com/tieng-anh-8-unit-6-tu-vung-a142431.html)
- 8-7 [Unit 7](https://loigiaihay.com/tieng-anh-8-unit-7-tu-vung-a142432.html)
- 8-8 [Unit 8](https://goctienganh.com/en/global-success/grade-8/unit-8-shopping/)
- 8-9 [Unit 9](https://vietjack.com/tieng-anh-8-moi/tu-vung-unit-9-lop-8.jsp)
- 8-10 [Unit 10](https://loigiaihay.com/tieng-anh-8-unit-10-tu-vung-a142715.html)
- 8-11 [Unit 11](https://vietjack.com/tieng-anh-8-moi/tu-vung-unit-11-lop-8.jsp)
- 8-12 [Unit 12](https://vietjack.com/tieng-anh-8-moi/tu-vung-unit-12-lop-8.jsp)

## Meteor 1v1 qua Internet

Chỉ mở cổng riêng của Meteor qua HTTPS. Không chuyển tiếp cổng 8769, Ollama hoặc thư mục dự án. Máy chủ giữ trạng thái phòng trong RAM, dùng chung một tiến trình cho hai người. Máy chủ và đường hầm cần chạy suốt lúc chơi.

1. Mở cửa sổ lệnh trong repo. Dùng Cloudflare Quick Tunnel đã cài bằng lệnh `cloudflared tunnel --url http://127.0.0.1:8771`. Sao chép địa chỉ HTTPS vừa nhận, bỏ dấu / cuối.
2. Trong cửa sổ PowerShell khác, đặt `$env:METEOR_ORIGIN='https://TEN-MOI.trycloudflare.com'` bằng địa chỉ đó và chạy `node online.cjs`. Mở đường dẫn riêng có #key in ra trên máy. Mỗi lần khởi động lại có khóa mới.
3. Mỗi bên chọn phạm vi học. Mặc định là Global Success lớp 8 Unit 1 trộn lớp 7. Chọn Play 1v1 → Create room → Copy invite link. Gửi riêng link vừa sao chép cho đối thủ. Người nhận chọn Join room trên trang mời. Nếu chỉ chia sẻ link không có mã phòng, người nhận bấm Play 1v1 rồi nhập mã 6 số.
4. Khi kết thúc, chọn New room để tạo phòng mới. Dùng Ctrl+C tại cả hai cửa sổ để ngừng chia sẻ. Đường dẫn cũ sẽ hết hiệu lực.

Giữ riêng toàn bộ link. Người giữ khóa có thể tạo và vào phòng trên cùng máy chủ. Chỉ dùng dữ liệu luyện tập, không nhập thông tin cá nhân. Danh sách ID từ, đáp án, mã phiên và điểm đi qua Cloudflare tới máy chủ. Không có tài khoản, ví, hội thoại hoặc lưu lịch sử trận trên máy chủ. Máy chủ chấm đáp án và không trả đáp án trước lượt trả lời. Đây là chế độ luyện tập, người chơi vẫn có thể tra từ từ kho công khai. Khi mất kết nối ngắn ứng dụng thử gửi lại với cùng mã lượt để tránh tính điểm hai lần. Nếu đóng hoặc tải lại trang giữa trận, hãy tạo phòng mới.

Tài liệu [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).
