// Dữ liệu bổ sung từ thư mục "Đề và dữ liệu":
// - CE224_De_A.docx (Đề tham khảo A: 30 TN + 1 TL, 75 phút)
// - CE224_De_B.docx (Đề tham khảo B: 30 TN + 1 TL, 75 phút)
// - CE224_On_tap.docx (12 Chuyên đề V5 + Bài tích hợp băng tải)
// - CE224-Bài-tập-thiết-kế.pdf (5 bài tập thiết kế thực tế, TS. Đoàn Duy)
// - CE224-Handout.pdf (Tóm tắt lý thuyết CE224.R11 + 10 câu tự kiểm tra)

const EXAM_A_DATA = {
  id: "de_a",
  title: "Đề tham khảo A — Cuối kỳ HK1 (75 phút)",
  subtitle: "30 câu Trắc nghiệm (7,5 đ) + 1 câu Tự luận (2,5 đ) · Không dùng tài liệu, được dùng máy tính cầm tay",
  durationMinutes: 75,
  mcqs: [
    { id: 101, week: "de_a", cat: "Tín hiệu & Phần cứng", q: "Máy ghi âm phải lưu liên tục trong 6 giờ. Thông số nào còn thiếu để tính dung lượng tối thiểu nếu bỏ qua siêu dữ liệu?", options: ["Điện áp pin", "Số chân GPIO", "Tần số CPU", "Số byte ghi mỗi giây"], ans: 3, src: "(Đề A · C1)", exp: "Dung lượng = tốc độ ghi (byte/s) × thời gian (6 giờ = 21 600 s)." },
    { id: 102, week: "de_a", cat: "Tín hiệu & Phần cứng", q: "Nút nhấn tạo nhiều cạnh trong 4 ms. Mỗi lần nhấn ổn định ít nhất 80 ms. Cách nào lọc được dội?", options: ["Đếm mọi cạnh lên", "Chờ mức ổn định 8 ms rồi ghi nhận một lần", "Đếm cả hai loại cạnh", "Đọc nhanh hơn và ghi mọi thay đổi"], ans: 1, src: "(Đề A · C2)", exp: "8 ms nằm giữa thời gian dội (4 ms) và thời gian giữ ổn định tối thiểu (80 ms) → gộp thành 1 lần nhấn hợp lệ." },
    { id: 103, week: "de_a", cat: "Tín hiệu & Phần cứng", q: "Bộ đếm 8 bit không dấu đang ở 253. Sau 6 xung tăng, giá trị đọc được là bao nhiêu nếu đếm vòng?", options: ["2", "3", "255", "4"], ans: 1, src: "(Đề A · C3)", exp: "Bộ đếm 8 bit có 256 trạng thái (0–255): (253 + 6) mod 256 = 259 mod 256 = 3." },
    { id: 104, week: "de_a", cat: "ADC & GPIO", q: "ADC có 4096 mức đều trên dải 2,048 V. Nhiễu 2 mV tương ứng mấy bước lượng tử?", options: ["2", "1", "8", "4"], ans: 3, src: "(Đề A · C4)", exp: "Bước lượng tử q = 2,048 / 4096 = 0,5 mV. Nhiễu 2 mV / 0,5 mV = 4 bước." },
    { id: 105, week: "de_a", cat: "Bộ nhớ & Linker", q: "Cần giữ mã nhận dạng khi tháo pin, mỗi năm chỉ ghi một lần. Chọn nơi lưu nào?", options: ["Cache dữ liệu", "SRAM thường", "Flash", "Thanh ghi CPU"], ans: 2, src: "(Đề A · C5)", exp: "Flash là bộ nhớ không khả biến (giữ dữ liệu khi mất điện); SRAM/cache/thanh ghi bị mất." },
    { id: 106, week: "de_a", cat: "Clock & Timer", q: "Một cảm biến chỉ phát xung dài 40 µs. Đọc chân mỗi 1 ms có rủi ro gì nếu không có mạch chốt?", options: ["Xung nằm trọn giữa hai lần đọc", "Xung luôn được đọc hai lần", "Bộ đếm luôn tràn", "Tần số CPU tự giảm"], ans: 0, src: "(Đề A · C6)", exp: "Chu kỳ lấy mẫu (1 ms) lớn hơn nhiều độ rộng xung (40 µs) → dễ bỏ sót xung; nên dùng input capture/counter phần cứng." },
    { id: 107, week: "de_a", cat: "Cache & AMAT", q: "Vòng lặp dùng lại cùng hệ số sau vài lệnh. Đây là ví dụ trực tiếp của tính chất nào?", options: ["Phân xử bus", "Song song dữ liệu", "Cục bộ thời gian", "Cục bộ không gian"], ans: 2, src: "(Đề A · C7)", exp: "Truy cập lại cùng một địa chỉ sau thời gian ngắn là cục bộ thời gian (temporal locality)." },
    { id: 108, week: "de_a", cat: "Cache & AMAT", q: "Cache ban đầu rỗng, dòng 16 byte. Đọc tuần tự 32 byte từ biên dòng, không nạp trước hay tranh chấp. Có bao nhiêu lần trượt?", options: ["2", "16", "1", "32"], ans: 0, src: "(Đề A · C8)", exp: "32 byte chiếm đúng 2 dòng cache (16 byte/dòng). Byte đầu của mỗi dòng trượt → tổng 2 lần trượt (miss)." },
    { id: 109, week: "de_a", cat: "Giao tiếp & Mạng", q: "Ba chip SPI dùng chung SCLK và MOSI, mỗi chip cần CS riêng. Cần mấy đường CS nếu không dùng giải mã?", options: ["3", "2", "4", "1"], ans: 0, src: "(Đề A · C9)", exp: "Mỗi slave SPI cần một đường CS (chip select) riêng." },
    { id: 110, week: "de_a", cat: "Giao tiếp & Mạng", q: "Hai cảm biến I2C có địa chỉ cố định giống nhau. Cách nào cho phép đọc riêng từng chiếc?", options: ["Đổi thứ tự đọc phần mềm", "Giảm tốc độ SCL", "Tách bằng bộ chuyển kênh I2C", "Tăng điện trở kéo lên"], ans: 2, src: "(Đề A · C10)", exp: "Dùng bộ chuyển kênh (I2C mux) để tách nhánh, chỉ cảm biến được chọn mới trả lời." },
    { id: 111, week: "de_a", cat: "Giao tiếp & Mạng", q: "Đường truyền gửi 2400 byte/s hữu ích. Một bản ghi 48 byte mất bao lâu nếu không phải đợi?", options: ["200 ms", "5 ms", "20 ms", "50 ms"], ans: 2, src: "(Đề A · C11)", exp: "48 byte / 2400 byte/s = 0,02 s = 20 ms (đáp án bảng: C). Lưu ý: file lời giải gốc Đề A ghi nhầm thành 2400 bit/s ra 200 ms, nhưng đề ghi rõ 2400 byte/s hữu ích." },
    { id: 112, week: "de_a", cat: "Bộ nhớ & Linker", q: "DMA đang ghi vào một vùng nhớ. CPU cần xử lý khối trước trong lúc đó. Nên tổ chức thế nào?", options: ["Đọc vùng đang ghi từ cuối lên", "Dùng hai vùng và đổi vai khi hoàn tất", "Cho CPU xóa vùng DMA đang dùng", "Bỏ tín hiệu hoàn tất"], ans: 1, src: "(Đề A · C12)", exp: "Double-buffering tách quyền sở hữu: DMA ghi vùng này trong khi CPU xử lý vùng kia, xong thì đổi vai." },
    { id: 113, week: "de_a", cat: "Giao tiếp & Mạng", q: "Bộ nhận phát hiện CRC sai. Kết luận nào có cơ sở nhất?", options: ["Khung không vượt qua kiểm tra toàn vẹn", "Dữ liệu chắc chắn được mã hóa", "Biết chính xác bit bị lỗi", "Có thể sửa mọi lỗi bằng CRC"], ans: 0, src: "(Đề A · C13)", exp: "CRC phát hiện lỗi toàn vẹn của khung, bản thân nó không xác định vị trí bit lỗi hay tự sửa mọi lỗi." },
    { id: 114, week: "de_a", cat: "Đa lõi & Đồng bộ", q: "Một bus phục vụ độc quyền A trong 12 µs rồi B trong 9 µs. B yêu cầu ngay khi A bắt đầu. Bao lâu sau B hoàn tất nếu bỏ qua chi phí chuyển?", options: ["9 µs", "3 µs", "12 µs", "21 µs"], ans: 3, src: "(Đề A · C14)", exp: "B chờ 12 µs để A dùng xong + 9 µs B truyền = 21 µs." },
    { id: 115, week: "de_a", cat: "Giao tiếp & Mạng", q: "Trên bus SPI, lỗi chọn sai cạnh lấy mẫu thường cần kiểm tra cặp thông số nào trước?", options: ["Địa chỉ IP và cổng", "Độ phân giải và điện áp ADC", "Bit đầu và bit dừng UART", "CPOL và CPHA"], ans: 3, src: "(Đề A · C15)", exp: "CPOL chọn mức nghỉ của SCK; CPHA chọn cạnh lấy mẫu (cạnh 1 hay 2). Cặp này xác định mode SPI 0–3." },
    { id: 116, week: "de_a", cat: "Thiết kế & FSM", q: "Máy bán vé có hai trạng thái Chờ và Đã trả tiền. Chỉ khi đã trả tiền mới in. Khi nào cần nhớ lịch sử?", options: ["Khi không có đầu vào", "Khi nhấn In cho kết quả khác nhau tùy đã trả tiền hay chưa", "Khi mọi nút luôn bị bỏ qua", "Khi đầu ra chỉ phụ thuộc mức nút hiện tại"], ans: 1, src: "(Đề A · C16)", exp: "Khi cùng một đầu vào (nhấn In) cho đầu ra khác nhau tùy quá khứ (trạng thái) → cần nhớ lịch sử (FSM)." },
    { id: 117, week: "de_a", cat: "Kiến trúc & Real-time", q: "Mỗi chu kỳ đi qua phần chung 3 ms rồi đúng một nhánh 4 hoặc 7 ms. Cận trên thời gian chạy là bao nhiêu?", options: ["11 ms", "14 ms", "10 ms", "7 ms"], ans: 2, src: "(Đề A · C17)", exp: "Trường hợp xấu nhất (WCET) = 3 + max(4, 7) = 10 ms." },
    { id: 118, week: "de_a", cat: "RTOS & Kiểm thử", q: "Một hàng đợi FIFO chứa lần lượt P, Q, R từ cũ đến mới. Lấy ra hai lần rồi thêm S. Phần tử tiếp theo được lấy là gì?", options: ["Q", "S", "R", "P"], ans: 2, src: "(Đề A · C18)", exp: "FIFO (vào trước ra trước): lấy P, lấy Q → còn [R], thêm S → [R, S]. Phần tử lấy tiếp là R." },
    { id: 119, week: "de_a", cat: "RTOS & Kiểm thử", q: "Hai tác vụ cùng tăng bộ đếm từ 12. Cả hai đều đọc 12 trước khi ghi. Kết quả cuối nếu mỗi lần ghi là nguyên tử?", options: ["14", "13", "12", "24"], ans: 1, src: "(Đề A · C19)", exp: "Race condition: cả hai đọc 12 rồi cùng ghi 13 → mất 1 lần tăng." },
    { id: 120, week: "de_a", cat: "CPU & Pipeline", q: "Ngắt báo có dữ liệu. Phân tích một gói mất vài ms. Cách nào giảm thời gian nằm trong ISR?", options: ["Phân tích gói và in log trong ISR", "Xác nhận ngắt, báo cho tác vụ xử lý gói", "Chờ gói kế tiếp trong ISR", "Thử gửi lại cho tới khi thành công"], ans: 1, src: "(Đề A · C20)", exp: "ISR chỉ nên xác nhận/lưu dữ liệu tối thiểu rồi báo (queue/semaphore) cho task xử lý." },
    { id: 121, week: "de_a", cat: "RTOS & Kiểm thử", q: "Tác vụ bắt đầu tại 0, 11, 19, 30 ms. So với lịch 0, 10, 20, 30 ms, độ lệch tuyệt đối lớn nhất là bao nhiêu?", options: ["1 ms", "2 ms", "9 ms", "11 ms"], ans: 0, src: "(Đề A · C21)", exp: "Độ lệch (jitter) từng mốc: |0−0|=0, |11−10|=1, |19−20|=1, |30−30|=0 → lớn nhất là 1 ms." },
    { id: 122, week: "de_a", cat: "RTOS & Kiểm thử", q: "Một công việc cần 6 ms CPU và bị ngắt quãng 3 ms. Nếu chạy ngay khi phát hành, hạn tương đối 8 ms thì sao?", options: ["Trễ 1 ms", "Dư 2 ms", "Trễ 3 ms", "Vừa đúng hạn"], ans: 0, src: "(Đề A · C22)", exp: "Thời gian đáp ứng R = 6 + 3 = 9 ms > hạn 8 ms → trễ 1 ms." },
    { id: 123, week: "de_a", cat: "RTOS & Kiểm thử", q: "Ba tác vụ đều cần một trong hai bộ đệm giống nhau. Cơ chế nào trực tiếp quản lý số bộ đệm còn rảnh?", options: ["Một biến chỉ đọc bằng 2", "Bộ định thời 2 ms", "Cờ nhị phân ban đầu 0", "Semaphore đếm khởi tạo 2"], ans: 3, src: "(Đề A · C23)", exp: "Counting semaphore khởi tạo = 2 đại diện cho đúng 2 bộ đệm khả dụng." },
    { id: 124, week: "de_a", cat: "Đa lõi & Đồng bộ", q: "Hai lõi xử lý hai phần độc lập dài 8 và 5 ms, cùng bắt đầu. Sau đó ghép kết quả mất 2 ms. Tổng thời gian?", options: ["15 ms", "10 ms", "8 ms", "7 ms"], ans: 1, src: "(Đề A · C24)", exp: "Hai phần chạy song song kết thúc sau max(8, 5) = 8 ms, cộng ghép 2 ms → tổng 10 ms." },
    { id: 125, week: "de_a", cat: "Giao tiếp & Mạng", q: "Nút IoT mất mạng 90 s, sinh 2 bản ghi/s. Cần ít nhất bao nhiêu chỗ trống để lưu hết?", options: ["180", "90", "45", "360"], ans: 0, src: "(Đề A · C25)", exp: "90 s × 2 bản ghi/s = 180 bản ghi." },
    { id: 126, week: "de_a", cat: "Giao tiếp & Mạng", q: "Gói MQTT được gửi lại sau khi mất xác nhận. Cách nào tránh ghi hai lần cùng phép đo tại máy chủ?", options: ["Kiểm tra mã thiết bị và số thứ tự duy nhất", "Bỏ dấu thời gian", "Đổi đơn vị của số đo", "Tăng công suất phát"], ans: 0, src: "(Đề A · C26)", exp: "Khoá duy nhất (device ID + sequence number) giúp phát hiện và bỏ bản tin trùng lặp." },
    { id: 127, week: "de_a", cat: "RTOS & Kiểm thử", q: "Watchdog được làm mới trong ngắt định kỳ dù luồng chính treo. Hệ quả nào đáng lo nhất?", options: ["Hệ thống luôn khởi động lại ngay", "Watchdog có thể bỏ sót lỗi treo", "Ngắt chắc chắn dừng theo luồng chính", "Dung lượng Flash giảm"], ans: 1, src: "(Đề A · C27)", exp: "ISR vẫn feed watchdog bình thường dù main/task bị kẹt → watchdog không reset cứu hệ thống." },
    { id: 128, week: "de_a", cat: "Tín hiệu & Phần cứng", q: "Thiết bị dùng 20 mA trong 1 s và 2 mA trong 9 s mỗi chu kỳ. Dòng trung bình là bao nhiêu?", options: ["2,2 mA", "18,2 mA", "11 mA", "3,8 mA"], ans: 3, src: "(Đề A · C28)", exp: "I_avg = (20×1 + 2×9) / (1 + 9) = 38 / 10 = 3,8 mA." },
    { id: 129, week: "de_a", cat: "RTOS & Kiểm thử", q: "Hai bản firmware cho kết quả khác nhau. Cách so sánh nào giúp cô lập ảnh hưởng của thay đổi mã?", options: ["Chỉ xem kích thước tệp", "Dùng hai tải chưa đo", "Phát lại cùng chuỗi đầu vào trên cùng bo mạch", "Thay cả cảm biến và chương trình"], ans: 2, src: "(Đề A · C29)", exp: "Giữ cố định phần cứng, cảm biến và chuỗi đầu vào thì khác biệt kết quả mới phản ánh thay đổi mã." },
    { id: 130, week: "de_a", cat: "Kiến trúc & Real-time", q: "Bản mới giảm thời gian trung bình nhưng có lần vượt hạn cứng. Kết luận nào phù hợp?", options: ["Chỉ cần kiểm tra dung lượng RAM", "Đạt nếu đa số lần đúng hạn", "Đạt vì trung bình giảm", "Chưa đạt yêu cầu thời gian thực cứng"], ans: 3, src: "(Đề A · C30)", exp: "Hard real-time bị vi phạm ngay khi có dù chỉ 1 lần vượt deadline." }
  ],
  essay: {
    id: "ea1",
    week: "de_a",
    title: "Đề A — Máy ghi rung SPI & FIFO trong RAM (2,5 điểm)",
    prompt: "Một máy ghi rung nhận 400 mẫu/s từ cảm biến SPI. Mỗi mẫu lưu đúng 2 byte. Khi thẻ nhớ bận, máy vẫn nhận mẫu và đưa vào FIFO trong RAM. FIFO ban đầu rỗng, chứa được 256 byte hữu ích. Trong một lần thử, thẻ ngừng nhận dữ liệu đúng 250 ms. Xem tốc độ đến là đều và bỏ qua phụ phí.\n\na) Vẽ sơ đồ từ cảm biến đến thẻ, ghi giao tiếp và vị trí FIFO. (1,0 điểm)\nb) Tính số byte tích lại, dung lượng còn dư và thời gian tối đa thẻ có thể bận khi FIFO ban đầu rỗng. (1,0 điểm)\nc) Đề xuất hai lần thử sát biên đầy FIFO và nêu kết quả nếu máy bỏ mẫu mới khi hết chỗ. (0,5 điểm)",
    rubric: [
      { pts: 1.0, text: "a) Sơ đồ khối: Cảm biến → SPI → MCU → FIFO trong RAM → bộ ghi → thẻ nhớ (0,25 đ mỗi ý: đầu vào SPI, MCU nhận mẫu, FIFO trong RAM, đường ra thẻ đúng chiều)." },
      { pts: 0.25, text: "b) Tốc độ vào FIFO = 400 × 2 = 800 byte/s." },
      { pts: 0.25, text: "b) Trong 250 ms (0,25 s): tích lại 800 × 0,25 = 200 byte (100 mẫu)." },
      { pts: 0.25, text: "b) Dung lượng còn dư = 256 − 200 = 56 byte." },
      { pts: 0.25, text: "b) Thời gian tối đa thẻ bận (FIFO rỗng) = 256 / 800 = 0,32 s = 320 ms." },
      { pts: 0.25, text: "c) Ca thử 1: giữ thẻ bận, tạo đúng 128 mẫu (256 byte) → FIFO vừa đầy, chưa mất mẫu." },
      { pts: 0.25, text: "c) Ca thử 2: đưa mẫu thứ 129 khi chưa đọc ra → mẫu mới bị bỏ, 128 mẫu cũ còn nguyên; ghi nhận cờ overflow." }
    ],
    solution: [
      "a) Cảm biến → [SPI] → MCU → [FIFO trong RAM] → bộ ghi → Thẻ nhớ.\n(FIFO nằm sau MCU và trước thẻ nhớ để giữ mẫu trong lúc thẻ bận.)",
      "b) Tốc độ vào = 400 mẫu/s × 2 byte/mẫu = 800 byte/s.\nTrong 250 ms = 0,25 s: tích lại = 800 × 0,25 = 200 byte (100 mẫu).\nDung lượng còn dư = 256 − 200 = 56 byte.\nThời gian chứa tối đa = 256 / 800 = 0,32 s = 320 ms.",
      "c) Ca 1 (sát biên): thẻ bận, tạo đúng 128 mẫu (128×2 = 256 byte) → FIFO vừa đầy, không mất mẫu.\nCa 2 (vượt biên): đưa thêm mẫu thứ 129 khi FIFO chưa giải phóng → mẫu mới bị bỏ, 128 mẫu cũ phải giữ nguyên; kiểm tra cờ overflow và số mẫu nhận/lưu."
    ]
  }
};

const EXAM_B_DATA = {
  id: "de_b",
  title: "Đề tham khảo B — Cuối kỳ HK1 (75 phút)",
  subtitle: "30 câu Trắc nghiệm (7,5 đ) + 1 câu Tự luận (2,5 đ) · Không dùng tài liệu, được dùng máy tính cầm tay",
  durationMinutes: 75,
  mcqs: [
    { id: 201, week: "de_b", cat: "Tín hiệu & Phần cứng", q: "Một thiết bị đeo phải chạy 48 giờ với pin lý tưởng 240 mAh. Dòng trung bình tối đa là bao nhiêu?", options: ["48 mA", "5 mA", "10 mA", "2 mA"], ans: 1, src: "(Đề B · C1)", exp: "I_avg = 240 mAh / 48 h = 5 mA." },
    { id: 202, week: "de_b", cat: "Clock & Timer", q: "Hai tín hiệu có cùng tần số nhưng khác độ rộng mức cao. Muốn phân biệt chúng bằng bộ định thời, cần đo gì?", options: ["Điện áp nguồn CPU", "Khoảng giữa hai cạnh lên liên tiếp", "Số chu kỳ trong một phút", "Khoảng từ cạnh lên đến cạnh xuống kế tiếp"], ans: 3, src: "(Đề B · C2)", exp: "Độ rộng mức cao (T_high) đo từ cạnh lên tới cạnh xuống kế tiếp; khoảng giữa 2 cạnh lên là chu kỳ T." },
    { id: 203, week: "de_b", cat: "ADC & GPIO", q: "Cổng GPIO có giá trị nhị phân 10110010. Đánh số từ bit 0 ở bên phải. Những chân nào đang ở mức cao?", options: ["0, 2, 3, 6", "0, 1, 4, 7", "1, 3, 5, 6", "1, 4, 5, 7"], ans: 3, src: "(Đề B · C3)", exp: "Đọc từ phải (bit 0) qua trái (bit 7): bit 1, 4, 5, 7 bằng 1." },
    { id: 204, week: "de_b", cat: "ADC & GPIO", q: "ADC lưu mỗi mẫu 12 bit trong một ô 16 bit. Ghi 150 mẫu cần bao nhiêu byte?", options: ["300", "2400", "225", "150"], ans: 0, src: "(Đề B · C4)", exp: "Mỗi ô 16 bit = 2 byte → 150 × 2 = 300 byte." },
    { id: 205, week: "de_b", cat: "RTOS & Kiểm thử", q: "Muốn nhận biết lỗi cảm biến bị rút khi dữ liệu hợp lệ luôn đến cách nhau tối đa 15 ms. Chọn cách nào nếu cần báo trong 25 ms kể từ mẫu cuối?", options: ["Báo sau 10 ms im lặng", "Chỉ báo khi số đo bằng 0", "Báo khi im lặng đủ 20 ms", "Báo sau 30 ms im lặng"], ans: 2, src: "(Đề B · C5)", exp: "Ngưỡng timeout phải nằm giữa 15 ms (hợp lệ tối đa) và 25 ms (hạn báo lỗi) → chọn 20 ms." },
    { id: 206, week: "de_b", cat: "Clock & Timer", q: "Bộ định thời đếm mỗi 2 µs. Hai dấu thời gian là 140 và 365, không tràn. Khoảng cách thực là bao nhiêu?", options: ["505 µs", "730 µs", "225 µs", "450 µs"], ans: 3, src: "(Đề B · C6)", exp: "(365 − 140) = 225 nhịp × 2 µs/nhịp = 450 µs." },
    { id: 207, week: "de_b", cat: "Cache & AMAT", q: "CPU đọc nhiều phần tử liền kề của mảng. Vì sao nạp cả dòng cache có thể có lợi?", options: ["Mọi phép cộng chỉ còn một chu kỳ", "Một lần nạp mang về cả dữ liệu sắp dùng", "Không còn lần trượt đầu tiên", "Kích thước RAM vật lý tăng"], ans: 1, src: "(Đề B · C7)", exp: "Tận dụng tính cục bộ không gian (spatial locality)." },
    { id: 208, week: "de_b", cat: "Cache & AMAT", q: "Trong 500 lần đọc có 35 lần phải nạp dòng do trượt cache. Tỷ lệ trúng là bao nhiêu?", options: ["85%", "93%", "65%", "7%"], ans: 1, src: "(Đề B · C8)", exp: "Hit = 500 − 35 = 465 → 465 / 500 = 93% (miss = 7%)." },
    { id: 209, week: "de_b", cat: "Giao tiếp & Mạng", q: "Bản tin 96 bit truyền trên đường 48 kbit/s. Bỏ qua mọi phụ phí, mất bao lâu?", options: ["2 ms", "20 ms", "0,5 ms", "4 ms"], ans: 0, src: "(Đề B · C9)", exp: "96 / 48 000 = 0,002 s = 2 ms." },
    { id: 210, week: "de_b", cat: "Giao tiếp & Mạng", q: "SPI trao đổi song công toàn phần, mỗi chu kỳ truyền một bit mỗi chiều. Gửi và nhận đồng thời 3 byte mỗi chiều cần mấy chu kỳ?", options: ["12", "24", "48", "6"], ans: 1, src: "(Đề B · C10)", exp: "Full-duplex đồng thời: 3 byte = 24 bit → chỉ cần 24 xung clock (không nhân đôi)." },
    { id: 211, week: "de_b", cat: "Giao tiếp & Mạng", q: "Khi ghi I2C, bên gửi vừa phát xong 8 bit. Bit thứ chín thường dùng để làm gì?", options: ["Chọn tốc độ CPU", "Cho bên nhận phản hồi ACK hoặc NACK", "Đặt lại mọi thiết bị", "Truyền bit dữ liệu thứ chín"], ans: 1, src: "(Đề B · C11)", exp: "Xung clock thứ 9 dùng để bên nhận kéo SDA = 0 (ACK) hoặc thả (NACK)." },
    { id: 212, week: "de_b", cat: "Giao tiếp & Mạng", q: "Một đường truyền chỉ cho phép hai đầu luân phiên phát trên cùng kênh. Đây là kiểu truyền nào?", options: ["Đơn công", "Song công toàn phần", "Bán song công", "Phát quảng bá một chiều"], ans: 2, src: "(Đề B · C12)", exp: "Truyền hai chiều nhưng tại một thời điểm chỉ một chiều → bán song công (half-duplex)." },
    { id: 213, week: "de_b", cat: "Giao tiếp & Mạng", q: "Máy gửi truyền các byte 12, 34, 56 liên tiếp. Máy nhận bắt đầu nghe giữa luồng. Điều gì giúp nhận đúng đầu bản tin nhiều byte?", options: ["Tăng dung lượng Flash", "Chỉ đếm nhóm ba byte từ lúc bật", "Dấu đầu khung riêng có cơ chế thoát ký tự", "Đổi màu đèn báo"], ans: 2, src: "(Đề B · C13)", exp: "Cần delimiter/header đầu khung kèm byte stuffing (thoát ký tự) để đồng bộ lại ranh giới bản tin." },
    { id: 214, week: "de_b", cat: "Cache & AMAT", q: "CPU có cache không nhất quán với DMA. DMA vừa ghi xong vào RAM, dòng cache cũ sạch vẫn hợp lệ. Làm gì trước khi CPU đọc?", options: ["Vô hiệu hóa dòng cache cũ liên quan", "Tắt ngắt rồi đọc ngay", "Đọc lại chính dòng cache cũ", "Ghi số 0 vào vùng nhận"], ans: 0, src: "(Đề B · C14)", exp: "Invalidate cache để CPU buộc phải nạp dữ liệu mới từ RAM do DMA vừa ghi." },
    { id: 215, week: "de_b", cat: "Giao tiếp & Mạng", q: "Một giao thức mạng thêm 12 byte tiêu đề vào 36 byte nội dung. Tỷ lệ byte hữu ích trong gói là bao nhiêu?", options: ["75%", "25%", "67%", "33%"], ans: 0, src: "(Đề B · C15)", exp: "36 / (36 + 12) = 36 / 48 = 75% (overhead = 25%)." },
    { id: 216, week: "de_b", cat: "Thiết kế & FSM", q: "Máy có ba trạng thái X, Y, Z. Mỗi xung chuyển X → Y → Z → X. Bắt đầu ở Y, sau 5 xung ở đâu?", options: ["Y", "X", "Không xác định", "Z"], ans: 1, src: "(Đề B · C16)", exp: "Y → Z (1) → X (2) → Y (3) → Z (4) → X (5). Kết thúc ở X." },
    { id: 217, week: "de_b", cat: "RTOS & Kiểm thử", q: "Bộ đệm vòng có 8 ô đánh số 0–7. Chỉ số ghi đang là 6. Sau 5 lần ghi thành công, mỗi lần tăng một ô, chỉ số mới là gì?", options: ["5", "2", "4", "3"], ans: 3, src: "(Đề B · C17)", exp: "(6 + 5) mod 8 = 11 mod 8 = 3." },
    { id: 218, week: "de_b", cat: "RTOS & Kiểm thử", q: "Hàm chạy 40 lần mỗi giây, mỗi lần chiếm CPU 3 ms. Riêng hàm này dùng bao nhiêu phần trăm thời gian một lõi?", options: ["40%", "12%", "7,5%", "3%"], ans: 1, src: "(Đề B · C18)", exp: "40 × 3 ms = 120 ms / 1000 ms = 12%." },
    { id: 219, week: "de_b", cat: "RTOS & Kiểm thử", q: "Hai tác vụ lấy hai khóa theo thứ tự ngược nhau. Quy tắc nào loại bỏ chờ vòng giữa hai khóa?", options: ["Mọi tác vụ đều lấy K1 trước K2", "Tăng kích thước ngăn xếp", "Cho hai tác vụ cùng ưu tiên", "Tăng thời gian giữ khóa"], ans: 0, src: "(Đề B · C19)", exp: "Đặt thứ tự lấy khoá nhất quán toàn cục để phá điều kiện chờ vòng (circular wait) của deadlock." },
    { id: 220, week: "de_b", cat: "RTOS & Kiểm thử", q: "Một tác vụ chờ sự kiện có giới hạn 30 ms. Sự kiện đến sau 12 ms. Vì sao tác vụ có thể chạy lại muộn hơn 12 ms?", options: ["Tác vụ ưu tiên cao hơn đang dùng CPU", "Luôn phải đợi đủ 30 ms", "Mọi tác vụ dùng chung một ngăn xếp", "Sự kiện luôn bị bỏ qua"], ans: 0, src: "(Đề B · C20)", exp: "Tác vụ đã sang trạng thái Ready nhưng scheduler vẫn cấp CPU cho tác vụ ưu tiên cao hơn." },
    { id: 221, week: "de_b", cat: "RTOS & Kiểm thử", q: "Khi đo thời gian chạy, bật in nhật ký đồng bộ làm chu kỳ dài thêm. Nên làm gì để ước lượng ảnh hưởng của phép đo?", options: ["Chỉ đo lúc hệ thống rảnh", "Đổi đồng thời CPU và tải", "So sánh cùng tải khi bật và tắt ghi log", "Bỏ các mẫu chậm"], ans: 2, src: "(Đề B · C21)", exp: "Giữ cố định tải và đầu vào, chỉ bật/tắt logging để đo overhead thực." },
    { id: 222, week: "de_b", cat: "RTOS & Kiểm thử", q: "Tác vụ ghi một cặp tọa độ. Tác vụ đọc đôi khi thấy x mới nhưng y cũ. Cách nào giữ cặp nhất quán?", options: ["Cả hai cùng khóa khi ghi hoặc sao chép cả cặp", "Đánh dấu riêng x là volatile", "Đảo thứ tự ghi x và y", "Đọc y chậm hơn"], ans: 0, src: "(Đề B · C22)", exp: "Dùng mutex/khoá bảo vệ vùng tới hạn khi cập nhật hoặc sao chép trọn cặp (x, y)." },
    { id: 223, week: "de_b", cat: "RTOS & Kiểm thử", q: "RTOS đánh thức tác vụ ở các mốc cố định cách nhau 25 ms. Một lần chạy bắt đầu đúng mốc và kết thúc sau 7 ms. Nếu không bị gián đoạn, tác vụ còn chờ bao lâu đến mốc tiếp theo?", options: ["18 ms", "25 ms", "32 ms", "7 ms"], ans: 0, src: "(Đề B · C23)", exp: "Lịch tuyệt đối cố định 25 ms → còn chờ 25 − 7 = 18 ms." },
    { id: 224, week: "de_b", cat: "Đa lõi & Đồng bộ", q: "Chương trình có 30 ms tuần tự và 60 ms chia đều cho ba lõi. Bỏ qua chi phí phối hợp. Thời gian mới là bao nhiêu?", options: ["30 ms", "50 ms", "60 ms", "90 ms"], ans: 1, src: "(Đề B · C24)", exp: "30 + 60 / 3 = 30 + 20 = 50 ms." },
    { id: 225, week: "de_b", cat: "Đa lõi & Đồng bộ", q: "Hai tầng xử lý chạy đồng thời trên hai lõi, lần lượt 3 và 8 ms mỗi mẫu. Khi đã ổn định và luôn có dữ liệu, bao lâu có một kết quả?", options: ["11 ms", "3 ms", "5 ms", "8 ms"], ans: 3, src: "(Đề B · C25)", exp: "Thông lượng pipeline bị giới hạn bởi tầng chậm nhất: max(3, 8) = 8 ms." },
    { id: 226, week: "de_b", cat: "Giao tiếp & Mạng", q: "Cảm biến chỉ có giao tiếp nối tiếp cục bộ. Khối nào có thể chuyển bản tin của nó lên mạng IP?", options: ["Bộ chia tần số", "Thanh ghi trạng thái", "Gateway có hai giao diện tương ứng", "Bộ so sánh điện áp"], ans: 2, src: "(Đề B · C26)", exp: "Gateway chuyển tiếp giao thức giữa bus cục bộ và mạng IP." },
    { id: 227, week: "de_b", cat: "Giao tiếp & Mạng", q: "Một nút phát số thứ tự liên tiếp, không quay vòng. Nhận được 70, 71, 74, 75 đúng thứ tự. Thiếu bao nhiêu bản tin trong khoảng này?", options: ["1", "4", "2", "3"], ans: 2, src: "(Đề B · C27)", exp: "Thiếu 2 bản tin mang số thứ tự 72 và 73." },
    { id: 228, week: "de_b", cat: "Giao tiếp & Mạng", q: "Ba nút cùng gửi 80 byte mỗi 200 ms. Mỗi giây bên nhận cần xử lý tổng cộng bao nhiêu byte?", options: ["400 byte/s", "4800 byte/s", "240 byte/s", "1200 byte/s"], ans: 3, src: "(Đề B · C28)", exp: "Mỗi nút gửi 5 gói/s → 3 × 5 × 80 = 1200 byte/s." },
    { id: 229, week: "de_b", cat: "RTOS & Kiểm thử", q: "Khi thử mất điện giữa lúc lưu cấu hình, tiêu chí nào kiểm tra đúng khả năng phục hồi?", options: ["CPU không nóng lên", "Ghi được nhiều byte hơn", "Đèn nguồn tắt ngay", "Khởi động lại với bản cũ hoặc mới hợp lệ"], ans: 3, src: "(Đề B · C29)", exp: "Cần bảo toàn tính toàn vẹn (atomic commit): hoặc còn bản cũ hợp lệ hoặc bản mới hoàn chỉnh." },
    { id: 230, week: "de_b", cat: "Thiết kế & FSM", q: "Yêu cầu nào có thể xác minh trực tiếp bằng phép đo đã nêu?", options: ["Hệ thống phải rất nhanh", "Thiết bị nên ít hao pin", "Với tải 50 gói/s, mọi phản hồi trong 1 giờ phải dưới 20 ms", "Phần mềm cần dễ dùng"], ans: 2, src: "(Đề B · C30)", exp: "Yêu cầu tốt nêu rõ tải, khoảng quan sát và ngưỡng định lượng đo được." }
  ],
  essay: {
    id: "eb1",
    week: "de_b",
    title: "Đề B — Trạm đếm khách & UART 8N1 (2,5 điểm)",
    prompt: "Một trạm đếm khách nhận một xung sạch cho mỗi người qua cổng. Bộ đếm phần cứng trong vi điều khiển được đọc và xóa nguyên tử mỗi 200 ms. Ngay sau đó, vi điều khiển gửi một bản tin 6 byte qua UART 8N1 ở 1200 bit/s đến bảng hiển thị. Bỏ qua thời gian xử lý. Bảng chỉ cập nhật khi nhận đủ bản tin.\n\na) Vẽ sơ đồ từ đầu dò đến bảng, ghi đường xung, khối đếm, tín hiệu định kỳ và giao tiếp ra. (1,0 điểm)\nb) Tính thời gian gửi một bản tin và cận trên độ trễ từ lúc có xung đến khi bảng nhận xong bản tin chứa số đếm đó. Có bảo đảm hạn 240 ms không? (1,0 điểm)\nc) Giữ nguyên UART, đề xuất chu kỳ đọc mới để đạt hạn và kiểm tra hai bản tin liên tiếp không chồng nhau. (0,5 điểm)",
    rubric: [
      { pts: 1.0, text: "a) Sơ đồ khối: Đầu dò → chân đếm xung → bộ đếm trong MCU → UART → bảng hiển thị; Timer kích đọc & xoá nguyên tử (0,25 đ mỗi ý)." },
      { pts: 0.25, text: "b) UART 8N1 = 10 bit/byte ⇒ 6 byte = 60 bit." },
      { pts: 0.25, text: "b) Thời gian truyền = 60 / 1200 = 0,05 s = 50 ms." },
      { pts: 0.25, text: "b) Cận trên độ trễ = 200 + 50 = 250 ms." },
      { pts: 0.25, text: "b) Kết luận: 250 > 240 ms ⇒ KHÔNG bảo đảm hạn." },
      { pts: 0.25, text: "c) Chọn chu kỳ T ∈ [50, 190] ms (mẫu: T = 150 ms → cận trên 200 ms ≤ 240 ms)." },
      { pts: 0.25, text: "c) Kiểm tra không chồng: truyền 50 ms xong trước lần gửi kế 100 ms (T ≥ 50 ms)." }
    ],
    solution: [
      "a) Đầu dò → [đường xung] → Counter phần cứng (MCU) → [UART 8N1] → Bảng hiển thị.\nTimer nội (mỗi 200 ms) kích hoạt thao tác đọc & xoá counter nguyên tử.",
      "b) UART 8N1: 10 bit/byte ⇒ 6 byte = 60 bit.\nThời gian truyền = 60 / 1200 = 0,05 s = 50 ms.\nXung đến ngay sau lần đọc có thể chờ gần 200 ms + truyền 50 ms ⇒ cận trên = 250 ms.\nVì 250 ms > 240 ms ⇒ KHÔNG bảo đảm hạn.",
      "c) Điều kiện đạt hạn: T + 50 ≤ 240 ⇒ T ≤ 190 ms.\nĐiều kiện không chồng bản tin: T ≥ 50 ms.\nChọn T = 150 ms: cận trên = 150 + 50 = 200 ms ≤ 240 ms; truyền 50 ms hoàn tất trước lần gửi kế 100 ms."
    ]
  }
};

// 5 bài tập thiết kế thực tế (CE224-Bài-tập-thiết-kế.pdf) + 1 bài tích hợp (CE224_On_tap.docx)
const DESIGN_PROBLEMS = [
  {
    id: "d1",
    tag: "Bài tập thiết kế 1",
    title: "Đếm xe và điều khiển thanh chắn bãi xe (40 chỗ)",
    prompt: "Bãi xe 40 chỗ, 1 làn chung vào/ra. Hai cảm biến quang S1 (ngoài), S2 (trong) cách nhau 1 m (< chiều dài mọi xe), ngõ ra 0 V hoặc 24 V (24 V khi bị che). Động cơ thanh chắn 24 V, 1 A quay 2 chiều. 2 công tắc hành trình 3,3 V (mở hết / đóng hết). Bảng LED hiển thị chỗ trống. MCU 3,3 V, max 8 mA/chân.\n\na) Lập bảng tín hiệu vào/ra của MCU, loại tín hiệu và mạch ghép nối.\nb) Cách phân biệt xe vào/ra và không đếm nhầm khi xe mới che S1 rồi lùi lại.\nc) Vẽ sơ đồ khối hệ thống.",
    solution: [
      "a) Bảng tín hiệu & mạch ghép nối:\n• S1, S2: Số, vào → Mạch chuyển mức 24 V → 3,3 V (vd opto cách ly).\n• Mở hết, đóng hết: Số, vào → Nối thẳng GPIO (đã là 3,3 V).\n• Tốc độ & chiều động cơ: PWM + Số, ra → Cầu H chịu > 24 V và > 1 A.\n• Số chỗ trống: Số, ra → Mạch lái LED (tổng dòng LED > 8 mA/chân MCU).",
      "b) Phân biệt chiều bằng chuỗi trạng thái (FSM), không dựa 1 cảm biến:\n• Xe vào: chỉ S1 → cả hai → chỉ S2 → không che ⇒ giảm chỗ trống đi 1.\n• Xe ra: chỉ S2 → cả hai → chỉ S1 → không che ⇒ tăng chỗ trống thêm 1.\n• Xe che S1 rồi lùi: chỉ S1 → không che ⇒ chưa đủ chuỗi → về ban đầu, không đếm.",
      "c) Sơ đồ khối: S1/S2 → [Opto/chuyển mức] → MCU (3,3 V) ← [Công tắc hành trình]; MCU → [Cầu H] → Động cơ 24 V (1 A); MCU → [Mạch lái LED] → Bảng LED."
    ]
  },
  {
    id: "d2",
    tag: "Bài tập thiết kế 2",
    title: "Đo mức nước bồn 5 m — Chọn cảm biến & ADC",
    prompt: "Cần đo mức nước bồn cao 5 m. Tổng sai số cảm biến + lượng tử hoá ≤ 2 cm; riêng 1 bước lượng tử ≤ 0,5 cm.\n• L1: 0–4 m, ±0,5 cm, 0–5 V\n• L2: 0–6 m, ±1 cm, 4–20 mA tuyến tính\n• L3: 0,2–8 m, ±5 cm, UART\n\na) Chọn cảm biến phù hợp và giải thích vì sao loại 2 loại còn lại.\nb) Đổi dòng bằng điện trở 150 Ω. Tính điện áp khi bồn cạn và khi nước cao 5 m.\nc) ADC Vref = 3,3 V (có 8, 10, 12 bit). Chọn số bit nhỏ nhất đạt yêu cầu.",
    solution: [
      "a) Chọn L2: dải 6 m bao trọn 5 m, sai số 1 cm < 2 cm. Loại L1 (chỉ đo 4 m < 5 m). Loại L3 (sai số 5 cm > 2 cm).",
      "b) Trên điện trở 150 Ω:\n• Bồn cạn (4 mA): 4 mA × 150 Ω = 0,6 V.\n• Cuối dải 6 m (20 mA): 20 mA × 150 Ω = 3,0 V (< 3,3 V, an toàn cho ADC).\n• Độ nhạy: (3,0 − 0,6) / 600 cm = 4 mV/cm.\n• Nước cao 5 m (500 cm): 0,6 V + 500 × 4 mV = 2,6 V.",
      "c) Bước yêu cầu ≤ 0,5 cm ⇔ ≤ 2 mV:\n• 8 bit: 12,9 mV → 3,2 cm (KHÔNG đạt)\n• 10 bit: 3,2 mV → 0,8 cm (KHÔNG đạt)\n• 12 bit: 0,8 mV → 0,2 cm (ĐẠT). Tổng sai số = 1 + 0,2 = 1,2 cm ≤ 2 cm."
    ]
  },
  {
    id: "d3",
    tag: "Bài tập thiết kế 3",
    title: "Điều khiển băng tải — Tìm 4 lỗi trong bản thiết kế",
    prompt: "Động cơ DC 24 V, 1,5 A, max 1500 vòng/phút, cần đổi tốc độ và chiều quay. MCU 3,3 V (chân vào max 3,6 V). Thiết kế nộp:\n• Encoder 500 xung/vòng, ngõ ra 0/5 V, nối thẳng GPIO.\n• Phần mềm đọc chân mỗi 1 ms để đếm xung.\n• PWM → cầu H; chân chọn chiều nối cố định mức cao.\n• Cầu H nhận logic 3,3 V, chịu tối đa 18 V và 3 A.\n\nChỉ ra 4 lỗi (kèm số liệu + hậu quả) và cách sửa.",
    solution: [
      "1) Sai mức điện áp vào: 5 V > 3,6 V → hỏng chân MCU. Sửa: thêm mạch chuyển mức 5 V → 3,3 V.",
      "2) Đọc xung quá chậm: (1500 / 60) × 500 = 12 500 xung/s = 12,5 xung/ms → đếm thiếu rất nhiều. Sửa: đưa vào bộ đếm/encoder phần cứng (timer).",
      "3) Không đổi được chiều quay: chân DIR nối cố định mức cao → chỉ quay 1 chiều. Sửa: nối DIR vào 1 chân GPIO ra của MCU.",
      "4) Cầu H thiếu điện áp chịu đựng: 18 V < 24 V → hỏng cầu H (dù dòng 3 A > 1,5 A là đủ). Sửa: chọn cầu H chịu > 24 V (vd 36 V, 3 A)."
    ]
  },
  {
    id: "d4",
    tag: "Bài tập thiết kế 4",
    title: "Khóa cửa dùng thẻ — Bộ nhớ, MOSFET & Diode flyback",
    prompt: "Lưu hồ sơ 250 người (mã thẻ 8 byte + tên 24 byte), phải còn nguyên khi mất điện. Khóa là cuộn dây 12 V, R = 15 Ω. Đầu đọc thẻ dùng SPI (SCK, MOSI, MISO, CS). Công tắc từ 0/3,3 V.\n\na) Tính dung lượng và chọn giữa: RAM 20 KB, Flash 4 KB, Flash 16 KB.\nb) Tính dòng cuộn dây và chọn MOSFET điều khiển trực tiếp 3,3 V:\n• M1: Vgs dẫn tốt 10 V, 30 V, 10 A\n• M2: Vgs dẫn tốt 2,5 V, 20 V, 0,5 A\n• M3: Vgs dẫn tốt 2,5 V, 30 V, 3 A\nc) Linh kiện mắc song song ngược chiều với cuộn dây là gì và để làm gì?",
    solution: [
      "a) Dung lượng = 250 × (8 + 24) = 8 000 byte. Chọn Flash 16 KB (16 384 B). Loại RAM 20 KB (mất dữ liệu khi mất điện) và Flash 4 KB (4 096 B < 8 000 B).",
      "b) Dòng cuộn dây = 12 V / 15 Ω = 0,8 A. Chọn M3 (dẫn tốt ở 2,5 V ≤ 3,3 V, chịu 30 V > 12 V, dòng 3 A > 0,8 A). Loại M1 (cần Vgs 10 V), loại M2 (chỉ chịu 0,5 A < 0,8 A).",
      "c) Điốt dập (flyback diode) mắc song song, phân cực ngược khi khóa bình thường. Khi MOSFET ngắt, nó cho dòng cuộn dây chạy tiếp, tránh xung điện áp ngược cao phá MOSFET."
    ]
  },
  {
    id: "d5",
    tag: "Bài tập thiết kế 5",
    title: "Theo dõi rung động 3 trục — So sánh Kiến trúc X vs Y",
    prompt: "Nút đo chạy pin theo dõi rung động 3 trục (đã lọc < 400 Hz). Mỗi mẫu/trục dài 2 byte. Đường truyền không dây hữu ích 20 kbit/s.\n• Kiến trúc X: gửi toàn bộ mẫu thô về máy chủ.\n• Kiến trúc Y: lưu 1 s dữ liệu, tự phân tích rồi gửi 16 byte/s.\n\na) Chọn f_s nhỏ nhất trong 500, 1000, 2000 mẫu/s.\nb) Tính tốc độ dữ liệu X, Y; chọn kiến trúc và nêu 1 ưu + 1 nhược điểm.\nc) Phần mềm khác chiếm 3 KB RAM. Với Y, MCU 8 KB có đủ không? Chọn 16 KB hay 32 KB?",
    solution: [
      "a) Nyquist: f_s > 2 × 400 = 800 mẫu/s ⇒ chọn 1 000 mẫu/s (500 gây aliasing; 2000 tốn gấp đôi dữ liệu).",
      "b) X: 1000 × 3 trục × 2 B = 6 000 B/s = 48 kbit/s (> 20 kbit/s, KHÔNG đủ).\nY: 16 B/s = 128 bit/s (<< 20 kbit/s) ⇒ Chọn Y.\n• Ưu: ít phát vô tuyến → tiết kiệm pin.\n• Nhược: cần thêm RAM & CPU; máy chủ không có dữ liệu thô để phân tích lại.",
      "c) 1 s dữ liệu = 6 000 B. Cộng 3 KB (3 072 B) = 9 072 B > 8 192 B (8 KB không đủ) ⇒ chọn 16 KB (dư ~7 KB). Nếu cần double-buffer (2 × 6000 + 3072 = 15 072 B) thì chọn 32 KB cho an toàn."
    ]
  },
  {
    id: "d6",
    tag: "Bài tích hợp V5",
    title: "Bộ đếm sản phẩm trên băng tải (CE224 Ôn tập V5)",
    prompt: "Đầu dò tạo xung mức cao 0,8 ms cho mỗi sản phẩm, tối đa 60 sp/s. MCU đọc GPIO mỗi 2 ms. Cứ 0,5 s gửi số đếm trong bản tin 12 byte qua UART 8N1 ở 9600 bit/s.\n\na) GPIO đọc mỗi 2 ms có đảm bảo đếm đủ xung 0,8 ms không?\nb) Đề xuất hệ thay thế bằng counter phần cứng để không mất xung ở ranh giới 0,5 s.\nc) Nếu max 30 sp/khoảng, tìm số bit tối thiểu. Tính thời gian UART và % bận đường truyền.\nd) Đề xuất 2 ca kiểm thử phát hiện đếm thiếu hoặc gán nhầm khoảng.",
    solution: [
      "a) KHÔNG đảm bảo. Xung đến ngay sau lần đọc ở 0 ms và kết thúc ở 0,8 ms → lần đọc kế ở 2 ms vẫn thấy mức thấp → mất xung.",
      "b) Đầu dò → Counter cạnh lên phần cứng → chụp giá trị tích lũy nguyên tử mỗi 0,5 s (không xoá counter lúc xung đang đến!) → lấy hiệu modulo 2 lần chụp → UART.",
      "c) Đếm 0–30 có 31 giá trị ⇒ ⌈log2(31)⌉ = 5 bit.\nUART 8N1: 12 × 10 = 120 bit → 120 / 9600 = 0,0125 s = 12,5 ms.\nTỷ lệ bận = 12,5 / 500 = 2,5%.",
      "d) Ca 1: tạo 30 xung trong 1 khoảng → kỳ vọng đọc 30.\nCa 2: đặt 2 xung ngay hai phía ranh giới 0,5 s → kỳ vọng mỗi khoảng có đúng 1 xung (kiểm tra cả tổng và từng khoảng)."
    ]
  }
];

// 12 Chuyên đề từ CE224_On_tap.docx (V5) kèm ví dụ & đáp số tự luyện
const V5_TOPICS = [
  { id: 1, title: "Từ yêu cầu đến sơ đồ khối", idea: "Đầu vào → điều hòa tín hiệu → ADC/GPIO/Timer → MCU → PWM/driver → tải. Kiểm tra dải điện áp và trở kháng trước khi nối.", formula: "điện áp sau chia áp = Vin × tỷ lệ ⊂ dải ADC", practice: "Cảm biến xuất 0–5 V, chia áp tỷ lệ 0,6 → dải ADC 0–3 V. Nêu thêm 2 điều kiện cần kiểm tra.", answer: "Cần kiểm tra sai số điện trở, trở kháng nguồn và điện áp cực đại khi nguồn có sai lệch." },
  { id: 2, title: "ADC, mã số và dung lượng lưu", idea: "N bit có 2^N mã (0…2^N−1). Quy ước lấy phần nguyên khác làm tròn. Dung lượng = số mẫu × byte/mẫu.", formula: "q = Vref / 2^N · code = clip(⌊Vin/q⌋, 0, 2^N−1)", practice: "ADC 12 bit, Vref = 3,072 V: tính q, số bước ứng với 3 mV, và bộ nhớ cho 1200 mẫu 16 bit.", answer: "q = 3,072 / 4096 = 0,75 mV. 3 mV / 0,75 mV = 4 bước. Bộ nhớ = 1200 × 2 = 2400 byte." },
  { id: 3, title: "Timer, chu kỳ, duty và tràn [Mở rộng]", idea: "Đo chu kỳ: giữa 2 cạnh lên liên tiếp. Đo mức cao: cạnh lên đến cạnh xuống. Khi tràn 1 vòng: ticks = (sau − trước) mod M.", formula: "T = nhịp × T_tick · f = 1/T · D = T_high / T", practice: "Timer 2 MHz: chu kỳ 800 nhịp, mức cao 300 nhịp. Tính T, f, D.", answer: "T = 800 × 0,5 µs = 400 µs; f = 2,5 kHz; T_high = 150 µs; D = 150/400 = 37,5%." },
  { id: 4, title: "Cache ánh xạ trực tiếp", idea: "Số khối = ⌊địa chỉ / B⌋. Dòng cache = số khối mod N_lines. Ghi rõ khối đang nằm trong dòng trước khi kết luận hit/miss.", formula: "block = ⌊addr/B⌋ · line = block mod N", practice: "B=16, N=4 (rỗng). Truy cập: 14, 15, 16, 17, 14. Đánh dấu miss/hit.", answer: "Miss ở 14 (khối 0, dòng 0) và 16 (khối 1, dòng 1). Khối 1 không đá khối 0 nên lượt 14 cuối HIT." },
  { id: 5, title: "Giao tiếp và thời gian truyền", idea: "UART 8N1 = 10 bit/byte. SPI full-duplex trao đổi đồng thời 2 chiều trên cùng xung clock. I2C = 9 clock/byte (8 data + 1 ACK).", formula: "t = số bit trên dây / bit rate", practice: "I2C gửi 1 byte địa chỉ + 1 byte thanh ghi + 2 byte data (mỗi byte có ACK) ở 100 kHz.", answer: "4 byte × 9 clock = 36 clock → 36 / 100 kHz = 360 µs (chưa tính START/STOP)." },
  { id: 6, title: "Máy trạng thái và sự kiện", idea: "Ghi trạng thái ban đầu, nhãn guard/action và quy tắc cho sự kiện không hợp lệ. Lọc dội trước khi phát sự kiện nút nhấn.", formula: "next_state = δ(state, event)", practice: "Chờ → Bắt đầu → Đang chạy. Thêm Huỷ (ưu tiên hơn Hết giờ). Nếu Huỷ và Hết giờ cùng đến thì sao?", answer: "Huỷ ưu tiên hơn nên chuyển về Chờ và tắt đèn." },
  { id: 7, title: "Lịch tác vụ, đáp ứng và hạn", idea: "R = finish − release. Tải CPU tổng U = Σ(Ci/Ti) < 100% vẫn KHÔNG tự đảm bảo mọi tác vụ đúng hạn!", formula: "R = finish − release · U = Σ(Ci/Ti)", practice: "A phát hành t=0 (C=4, D=6). B ưu tiên cao hơn đến t=3 (C=2). A xong lúc nào? Đạt hạn 6 ms không?", answer: "A chạy 0–3, B chạy 3–5, A chạy 5–6 → A xong đúng hạn 6 ms." },
  { id: 8, title: "Ngắt, tác vụ và dữ liệu chia sẻ", idea: "ISR thoát nhanh. Giữ từng sự kiện + thứ tự + dấu thời gian → dùng queue (cờ đơn chỉ biết ≥ 1 sự kiện). volatile không làm phép đọc–sửa–ghi nguyên tử.", formula: "dem ← dem + 1 phải là nguyên tử hoặc có mutex", practice: "3 sự kiện đến trước khi task chạy: so sánh cờ đơn và queue 3 chỗ.", answer: "Cờ không phân biệt 1 hay 3 sự kiện. Queue 3 chỗ giữ được từng sự kiện và dấu thời gian theo thứ tự." },
  { id: 9, title: "Độ trễ và thông lượng (Pipeline)", idea: "Độ trễ mẫu đầu = tổng thời gian các tầng. Thông lượng (nhịp ra) bị giới hạn bởi tầng chậm nhất.", formula: "latency = Σ(stage_i) · interval = max(stage_i)", practice: "3 tầng 2, 3, 4 ms (giảm từ 6→3). Tầng nào giới hạn? Mẫu thứ 5 ra lúc nào?", answer: "Tầng 4 ms chậm nhất. Mẫu 1 ở 2+3+4 = 9 ms. Mẫu 5 ở 9 + 4×4 = 25 ms." },
  { id: 10, title: "Bộ đệm khi mạng gián đoạn [Mở rộng]", idea: "Tốc độ dọn tồn ròng = send_rate − arrival_rate. Nếu ≤ 0 thì backlog không bao giờ vơi.", formula: "backlog = init + arrival − sent · t_drain = backlog / (send − arrival)", practice: "Có 240 gói tồn, muốn dọn trong 30 s khi vẫn sinh 3 gói/s (20 B/gói). Tính tốc độ gửi tối thiểu.", answer: "240/30 + 3 = 11 gói/s = 220 byte/s hữu ích." },
  { id: 11, title: "Dòng trung bình & Pin [Mở rộng]", idea: "I_avg = tổng điện lượng (mA·s) / tổng thời gian (s). Dòng đỉnh quyết định mạch nguồn, dòng trung bình quyết định tuổi thọ pin.", formula: "I_avg = Σ(Ii·ti) / Σti · t_pin(h) = C(mAh) / I_avg(mA)", practice: "Đo 12 mA (1 s), gửi 36 mA (1 s), ngủ 0,5 mA (18 s). Tính I_avg và số bản tin/phút.", answer: "Q = 12 + 36 + 9 = 57 mA·s / 20 s → I_avg = 2,85 mA; 3 bản tin/phút." },
  { id: 12, title: "Thiết kế để có thể kiểm thử", idea: "Viết yêu cầu định lượng kèm tải & điều kiện biên. Lấy mẫu định kỳ cần N mẫu liên tiếp: cận trên R_max ≈ N × T_sample + T_process + T_output.", formula: "R_max ≈ T_sample × N_samples + T_process + T_output ≤ D", practice: "T_sample = 25 ms, cần 2 mẫu, xử lý + đầu ra = 7 ms. Cận trên? Chu kỳ nguyên max để ≤ 50 ms?", answer: "R_max = 2×25 + 7 = 57 ms (không đạt). 2T + 7 ≤ 50 ⇒ T ≤ 21,5 ⇒ max T = 21 ms." }
];

// Nội dung mới từ CE224-Handout.pdf (CE224.R11, TS. Đoàn Duy)
const HANDOUT_HIGHLIGHTS = [
  {
    title: "1. EDP 8 bước & Verification vs Validation",
    content: "Engineering Design Process (8 bước lặp): Identify Problem → Research → Develop Solutions → Select Best → Build Prototype → Test & Evaluate → Communicate → Redesign.\n• Verification: \"Are we building the system right?\" — so với đặc tả từng giai đoạn; review/inspection (không chạy mã), QA phụ trách, chi phí sửa thấp.\n• Validation: \"Are we building the right system?\" — so với nhu cầu người dùng; kiểm thử hộp đen/trắng (có chạy mã), chi phí sửa cao."
  },
  {
    title: "2. Model-Based Design & CPS",
    content: "• Modeling (WHAT — mô phỏng hành vi) · Design (HOW — tạo sản phẩm, tối ưu) · Analysis (WHY — mổ xẻ nguyên nhân).\n• Fidelity = mức độ khớp giữa mô hình và đối tượng thật.\n• CPS = tính toán + mạng + vật lý vòng kín. Ghép nhiều mô hình tất định vẫn có thể ra hệ KHÔNG tất định vì ngữ nghĩa phần mềm/mạng bỏ qua thời gian.\n• PID: u(t) = Kp·e(t) + Ki·∫e(τ)dτ + Kd·de/dt."
  },
  {
    title: "3. FSM, ESM & Timed Automata",
    content: "• Guard: true, p1, ¬p1, p1∧p2, p1∨p2, p3>5. Stuttering transition: default khi đầu vào vắng mặt, giữ nguyên trạng thái.\n• Receptive: mọi đầu vào đều có cạnh đi được. Deterministic: mỗi (state, input) có đúng 1 cạnh.\n• Event-triggered (chỉ phản ứng khi có đầu vào — cạnh ¬x không bao giờ đi nếu x là đầu vào duy nhất!) vs Time-triggered.\n• Extended FSM (ESM): thêm biến. Số trạng thái max = |States| × số giá trị các biến (vd bãi xe M chỗ: 1 state + count 0..M)."
  },
  {
    title: "4. Ghép & Phân cấp FSM (HFSM) — Mô hình hoá Ngắt",
    content: "• History: khi quay lại, máy con tiếp tục từ trạng thái đã nhớ (A, B(C,D) → 4 trạng thái).\n• Reset: khi quay lại, bắt đầu từ trạng thái khởi đầu (→ 3 trạng thái: A, C, D).\n• Preemptive: xét guard cấp trên trước khi máy con phản ứng.\n• Mô hình hoá ngắt trong slide: vào ISR bằng cạnh reset + preemptive, quay về bằng cạnh history."
  },
  {
    title: "5. Sensor Fusion (Marzullo vs Schmid & Schossmaier)",
    content: "Có n cảm biến, tối đa f cái hỏng (cần ít nhất n − f khoảng trùng nhau):\n• Marzullo: từ min đến max nằm trong ≥ (n − f) khoảng → chắc chắn chứa giá trị thật (sound) nhưng có thể nhảy đột ngột.\n• Schmid & Schossmaier: từ cận dưới lớn thứ (f + 1) đến cận trên nhỏ thứ (f + 1) → liên tục nhưng không đảm bảo sound."
  },
  {
    title: "6. Timer AVR, Bộ nhớ & RTOS (FreeRTOS)",
    content: "• Timer OCR1A (slide ATmega168): OCR1A = f_CPU / (prescaler × f_int) − 1.\n• Heap rủi ro: memory leak & fragmentation. Garbage collection thường dừng hệ thống → không hợp real-time.\n• Thread chung bộ nhớ; Process riêng bộ nhớ (giao tiếp qua pipe/file).\n• FreeRTOS: pre-emptive hoặc co-operative, queue, semaphore, mutex, software timer, kiểm tra tràn stack."
  }
];

const HANDOUT_SELF_CHECK = [
  { q: "1. Dự án mới có nhiều rủi ro kỹ thuật và cần prototype sớm. Chọn waterfall hay spiral?", a: "Spiral." },
  { q: "2. Họp review đặc tả và cho người dùng nghiệm thu: cái nào là verification, cái nào là validation?", a: "Review đặc tả là verification; nghiệm thu là validation." },
  { q: "3. Máy event-triggered chỉ có 1 đầu vào x. Cạnh có guard ¬x khi nào được đi?", a: "Không bao giờ, vì máy chỉ phản ứng khi x có mặt." },
  { q: "4. Vẽ FSM điều khiển bơm: bật khi mức ≤ 20%, tắt khi mức ≥ 80%.", a: "2 trạng thái TẮT (khởi đầu) và BẬT. TẮT → BẬT khi ≤ 20%; BẬT → TẮT khi ≥ 80%." },
  { q: "5. ESM có 3 trạng thái và 1 biến từ 0 đến 9. Số trạng thái tối đa?", a: "3 × 10 = 30 trạng thái." },
  { q: "6. Máy cấp trên rời B khi máy con ở D, rồi quay lại B. Máy con ở đâu nếu cạnh vào là history? Nếu là reset?", a: "History: ở D. Reset: về trạng thái khởi đầu C." },
  { q: "7. Ba cảm biến báo [2; 5], [4; 8], [3; 6], tối đa 1 hỏng. Marzullo chọn khoảng nào?", a: "Cần ≥ 2 khoảng trùng nhau → chọn [3; 6]." },
  { q: "8. Nguồn 5 V, LED sụt 2 V, dòng 15 mA. Tính điện trở.", a: "(5 − 2) / 0,015 = 200 Ω." },
  { q: "9. Timer 16 MHz, prescaler 64, cần ngắt 1000 Hz. Tính giá trị so sánh.", a: "16 000 000 / (64 × 1000) − 1 = 249." },
  { q: "10. Trong khai báo `char *p, q;`, biến nào là con trỏ?", a: "Chỉ p; q là kiểu char." }
];

const EXTRA_FLASHCARDS = [
  { id: 33, cat: "Đề A/B mới", front: "Cấu trúc đề tham khảo cuối kỳ A & B (HK1 2026-2027)", back: "75 phút · KHÔNG dùng tài liệu · Được dùng máy tính cầm tay.\n30 câu TN × 0,25 đ = 7,5 đ + 1 câu TL (a: sơ đồ 1đ, b: tính toán 1đ, c: kiểm chứng 0,5đ) = 2,5 đ." },
  { id: 34, cat: "Handout R11", front: "Verification vs Validation khác nhau thế nào?", back: "Verification: 'Are we building the system right?' (so với đặc tả, review không chạy mã, rẻ hơn).\nValidation: 'Are we building the right system?' (so với nhu cầu người dùng, test có chạy mã)." },
  { id: 35, cat: "Handout R11", front: "HFSM: History vs Reset vs Preemptive", back: "History: quay lại tiếp tục trạng thái cũ của máy con.\nReset: quay lại trạng thái khởi đầu.\nPreemptive: xét guard cấp trên trước khi máy con phản ứng (ngắt dùng reset+preemptive vào, history ra)." },
  { id: 36, cat: "Handout R11", front: "Sensor Fusion: Marzullo vs Schmid & Schossmaier", back: "n cảm biến, tối đa f hỏng:\n• Marzullo: min→max thuộc ≥ (n−f) khoảng (sound nhưng có thể nhảy đột ngột).\n• Schmid & Schossmaier: cận dưới lớn thứ (f+1) → cận trên nhỏ thứ (f+1) (liên tục)." },
  { id: 37, cat: "Handout R11", front: "Số trạng thái tối đa của Extended FSM (ESM)", back: "|States| × số giá trị của từng biến.\nVd đèn giao thông 4 state + count 0..60 → tối đa 4 × 61 = 244 (thực tế đến được 189)." },
  { id: 38, cat: "Đề A/B mới", front: "Công thức dòng trung bình I_avg & thời gian pin lý tưởng", back: "I_avg = Σ(Ii · ti) / Σti  (mA·s / s = mA).\nt_pin (giờ) = Dung lượng (mAh) / I_avg (mA)." },
  { id: 39, cat: "Đề A/B mới", front: "Công thức dọn hàng đợi (backlog) khi mạng có lại", back: "backlog = init + arrival − sent.\nt_drain = backlog / (send_rate − arrival_rate) — nếu send_rate ≤ arrival_rate thì không bao giờ vơi!" },
  { id: 40, cat: "Đề A/B mới", front: "Tại sao Watchdog feed trong ISR định kỳ là nguy hiểm?", back: "Nếu luồng chính/task bị treo nhưng ISR vẫn chạy đều đặn và làm mới watchdog, watchdog sẽ bỏ sót lỗi treo và không reset hệ thống. (Đề A · C27)" },
  { id: 41, cat: "Đề A/B mới", front: "Cận trên độ trễ khi lấy mẫu định kỳ N lần liên tiếp", back: "R_max ≈ N_samples × T_sample + T_process + T_output (sự kiện đến ngay sau 1 lần đọc). (V5 #12)" },
  { id: 42, cat: "Bài tập thiết kế", front: "Tại sao cần Diode flyback (mắc song song ngược chiều) cho cuộn dây/relay?", back: "Khi MOSFET/transistor ngắt đột ngột, cuộn dây sinh xung điện áp ngược (back-EMF) rất cao. Diode cho dòng chạy tiếp → bảo vệ linh kiện đóng cắt." },
  { id: 43, cat: "Bài tập thiết kế", front: "Khi chọn MOSFET lái trực tiếp bằng chân MCU 3,3 V cần kiểm tra 3 thông số nào?", back: "1) Vgs(th)/dẫn tốt ≤ 3,3 V (vd 2,5 V, KHÔNG chọn 10 V).\n2) Vds max > nguồn tải.\n3) Id max > dòng tải (kèm dự phòng)." },
  { id: 44, cat: "Đề A/B mới", front: "Giải pháp tránh ghi trùng khi gói MQTT bị gửi lại", back: "Kiểm tra cặp khoá duy nhất: mã thiết bị (device ID) + số thứ tự (sequence number) tại máy chủ. (Đề A · C26)" }
];
