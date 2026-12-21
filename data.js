// Dữ liệu ôn tập CE224 — Thiết kế hệ thống nhúng (STM32F407VET6 "Black")
// Bám sát tài liệu agent.md (Tuần 0, 1, 2, 3, 4, 7, 8, 9) và cau_hoi_on_tap_bo_sung_CE224.md

const COURSE_INFO = {
  code: "CE224",
  name: "Thiết kế hệ thống nhúng",
  board: 'STM32F407VET6 "Black board"',
  lecturerLT: "TS. Đoàn Duy (duyd@uit.edu.vn) — ra đề & chấm thi cuối kỳ",
  lecturerTH: "ThS. Lê Hoài Nghĩa (nghialh@uit.edu.vn)",
  weights: "Đồ án (thay giữa kỳ) 15% · Quá trình 15% · Thực hành 20% · Thi cuối kỳ 50%",
  examRule: "Được dùng tài liệu giấy, KHÔNG dùng thiết bị điện tử.",
  examPart1: "Phần 1 – Trắc nghiệm (6 đ): 12 câu × 0,5 đ, ghi đáp án ra giấy.",
  examPart2: "Phần 2 – Tự luận (4 đ): 2 câu × 2 đ (tính AMAT, clock APB/timer, sơ đồ khối, định thời, quy trình thiết kế, biên dịch mã nguồn)."
};

const WEEKS_DATA = [
  {
    id: "w1",
    label: "Tuần 1",
    title: "Giới thiệu hệ thống nhúng, ADC/DAC, RESET & GPIO",
    chapter: "Chương 1",
    status: "ok",
    summary: [
      "Hệ thống nhúng = phần cứng + phần mềm (+ cơ khí, truyền động…) thực hiện chức năng chuyên biệt; độ tin cậy là tối quan trọng. 3 xu thế: automotive, smart systems, IoT (xe hiện đại: 70–100 ECU).",
      "Hard real-time: trễ deadline = sai/hỏng (túi khí, ABS, máy tạo nhịp tim) → cần predictability, WCET quan trọng hơn average-case. Soft real-time: trễ chỉ giảm chất lượng (video, âm thanh, UI).",
      "Sản lượng lớn → tối ưu chi phí đơn vị; sản lượng nhỏ → tối ưu chi phí phát triển (dùng module/board có sẵn).",
      "IoT 3 tầng: (1) Thiết bị đầu cuối (CE224 tập trung) → (2) Hạ tầng kết nối (gateway; Wi-Fi, BLE, Zigbee, LoRa, 4G/5G, MQTT) → (3) Cloud.",
      "Sơ đồ khối cơ bản: cảm biến → thiết bị xử lý → cơ cấu chấp hành → phản hồi (vd máy lạnh có hysteresis T_SET ± HYST).",
      "CPU 8/16/32-bit = độ rộng bus dữ liệu. Bus địa chỉ 32-bit → 4 GB (0x0000 0000–0xFFFF FFFF).",
      "Sau RESET: CPU đọc 2 word đầu bảng vector tại 0x0000 0000: [0] = MSP ban đầu (_estack), [1] = Reset_Handler → SystemInit → copy .data Flash→SRAM, xoá .bss → __libc_init_array → main. Clock ngoại vi TẮT sau reset.",
      "HAL bắt buộc thứ tự: bật clock → cấu hình chân → dùng. Thanh ghi BSRR ghi nguyên tử (bit n = set, bit n+16 = reset). HAL_Delay dùng SysTick 1 ms (blocking)."
    ],
    formulas: [
      "LSB = Vref / 2^n  |  raw = Vin / LSB  |  Sai số lượng tử tối đa = ±½ LSB",
      "12-bit, Vref = 3,3 V → LSB = 3,3 / 4096 ≈ 0,806 mV",
      "Tốc độ lấy mẫu (Nyquist): f_s ≥ 2 × f_max_signal",
      "Thời gian chuyển đổi ADC = (thời gian lấy mẫu + 12 chu kỳ) / ADCCLK (ADCCLK ≤ 36 MHz)",
      "Cảm biến nhiệt nội STM32F407: T = (V − 0,76) / 0,0025 + 25  (V25 = 0,76 V; dốc 2,5 mV/°C)",
      "DAC: Vout = D × Vref / 2^n (PA4, PA5; 12-bit)"
    ],
    tables: [
      {
        title: "Hệ thống nhúng vs Đa dụng (PC, server)",
        headers: ["Tiêu chí", "Hệ thống nhúng", "Đa dụng"],
        rows: [
          ["Chức năng", "Chuyên biệt, cố định khi xuất xưởng", "Nhiều ứng dụng, người dùng cài tuỳ ý"],
          ["Tài nguyên", "Hữu hạn (MHz, KB–MB RAM)", "Dồi dào (GHz, GB RAM, bộ nhớ ảo)"],
          ["Ràng buộc", "Giá, kích thước, công suất, real-time", "Ưu tiên throughput trung bình"],
          ["Vòng đời", "5–20 năm, khó cập nhật, chạy 24/7", "Nâng cấp thường xuyên"]
        ]
      }
    ],
    exercises: [
      "Liệt kê 5 hệ thống nhúng trong phòng; xác định cảm biến, thiết bị xử lý, cơ cấu chấp hành, phản hồi.",
      "Phân loại hard/soft real-time: túi khí, máy phát nhạc, máy đo nhịp tim, máy giặt, drone.",
      "ADC 12-bit, Vref = 3,3 V: tính LSB; đọc 1234 → điện áp (≈ 0,994 V); tín hiệu 1 kHz → f_s ≥ 2 kHz.",
      "Từ schematic: địa chỉ ODR GPIOA (0x4002 0014) và giá trị ghi để bật D2 (PA6 = 0), tắt D3 (PA7 = 1).",
      "Viết chương trình HAL polling: K0 (PE4) → D2 sáng, K1 (PE3) → D3 sáng."
    ]
  },
  {
    id: "w2",
    label: "Tuần 2",
    title: "Tổ chức hệ thống nhúng, Harvard sửa đổi & Cây Clock",
    chapter: "Chương 1–2",
    status: "ok",
    summary: [
      "3 loại yếu tố kiến trúc: Module (chia theo chức năng), Component & Connector (đơn vị xử lý & cơ chế liên lạc), Allocation (ánh xạ SW–HW–môi trường).",
      "3 lớp phần mềm: Phần cứng (bắt buộc) → Phần mềm hệ thống (RTOS, driver, middleware, HAL) → Phần mềm ứng dụng (main.c).",
      "STM32F407 (Cortex-M4) = Harvard sửa đổi: 3 bus lõi I-bus (lệnh), D-bus (dữ liệu), S-bus (SRAM & ngoại vi) cùng nhìn 1 không gian 4 GB. Ma trận bus AHB đa lớp: 8 master × 7 slave. CCM RAM 64 KB chỉ nối D-bus → DMA không vào được.",
      "Giải mã STM32F407VET6: V = 100 chân · E = 512 KB Flash · T = LQFP · 6 = −40…85 °C. Thuộc mức ULSI (> 1.000.000 transistor), đóng gói LQFP-100 (0,5 mm).",
      "QUAN TRỌNG (hay ra thi): Nếu hệ số chia APB ≠ 1 thì clock timer = 2 × PCLK → TIM APB1 = 84 MHz, TIM APB2 = 168 MHz.",
      "Bắt buộc đặt FLASH_LATENCY_5 TRƯỚC khi tăng SYSCLK lên 168 MHz (giảm latency SAU khi giảm clock)."
    ],
    formulas: [
      "SYSCLK = HSE × N / (M × P) = 8 × 336 / (8 × 2) = 168 MHz  (PLLM=8, PLLN=336, PLLP=2, PLLQ=7)",
      "HCLK (AHB) = SYSCLK / 1 = 168 MHz",
      "PCLK1 (APB1) = HCLK / 4 = 42 MHz  →  Timer APB1 = 2 × 42 = 84 MHz",
      "PCLK2 (APB2) = HCLK / 2 = 84 MHz  →  Timer APB2 = 2 × 84 = 168 MHz",
      "ADCCLK = PCLK2 / {2,4,6,8} ≤ 36 MHz  →  chọn chia ≥ 4 từ 84 MHz",
      "Prescaler: PSC = f_timer / f_mong_muốn − 1"
    ],
    tables: [
      {
        title: "So sánh Von Neumann, Harvard và Harvard sửa đổi",
        headers: ["Tiêu chí", "Von Neumann", "Harvard", "Harvard sửa đổi"],
        rows: [
          ["Bộ nhớ", "Chung lệnh + dữ liệu", "Tách hẳn", "Tách bus, chung không gian địa chỉ"],
          ["Số bus", "1", "≥ 2", "Nhiều bus qua ma trận bus"],
          ["Băng thông", "Thấp, nghẽn cổ chai", "Cao, nạp song song", "Cao, có arbiter"],
          ["Ví dụ", "PC x86, 8051", "TMS320 DSP, PIC, AVR", "ARM Cortex-M4 (STM32F407)"]
        ]
      },
      {
        title: "Phân loại IC theo mức tích hợp",
        headers: ["Mức", "Số transistor", "Ví dụ"],
        rows: [
          ["SSI", "đến 100", "cổng 74xx, flip-flop rời"],
          ["MSI", "100 – 3.000", "bộ đếm, thanh ghi dịch, giải mã"],
          ["LSI", "3.000 – 100.000", "8080, 6800, RAM nhỏ"],
          ["VLSI", "100.000 – 1.000.000", "MCU 8/16-bit, ASIC cỡ vừa"],
          ["ULSI", "> 1.000.000", "STM32F407, SoC di động, FPGA, GPU"]
        ]
      }
    ],
    exercises: [
      "Von Neumann là gì? Các thành phần chính và vai trò.",
      "STM32F407 Black là Von Neumann hay Harvard? Vai trò I-bus, D-bus, S-bus.",
      "Cho HSE=8, PLLM=8, PLLN=336, PLLP=2, AHB/1, APB1/4, APB2/2: tính SYSCLK, HCLK, PCLK1, PCLK2, clock TIM2, TIM1.",
      "PSC để TIM2 đếm 1 tick = 1 µs? (83). Nếu APB1 → /2 thì PSC đổi thế nào? (167).",
      "Giải thích từng ký tự STM32F407VET6 và phân loại mức tích hợp, đóng gói."
    ]
  },
  {
    id: "w3",
    label: "Tuần 3",
    title: "CPU, Pipeline, ILP, Ngắt, Cache & AMAT",
    chapter: "Chương 2–3",
    status: "ok",
    summary: [
      "Thanh ghi Cortex-M4: R13 = SP (MSP/PSP), R14 = LR (EXC_RETURN khi vào ngắt), R15 = PC (đọc = lệnh hiện tại + 4), xPSR (N,Z,C,V,Q, T=1), PRIMASK (cấm mọi ngắt che được), BASEPRI (cấm ngắt ưu tiên thấp hơn ngưỡng).",
      "Pipeline Cortex-M4: 3 tầng Fetch–Decode–Execute (tăng throughput, KHÔNG giảm thời gian 1 lệnh). Hazard dữ liệu & điều khiển (flush). Xử lý: bubble/no-op, interlock, forwarding → làm timing phụ thuộc dữ liệu, khó WCET.",
      "DSP: phải thực hiện 1 tap FIR trong 1 chu kỳ lệnh (MAC + tăng 2 con trỏ/bộ đệm tròn). Cortex-M4F có lệnh DSP/SIMD (SMLAD, UADD8, QADD16) + FPU.",
      "Memory-mapped I/O: mọi ngoại vi STM32 là ô nhớ → bắt buộc dùng volatile. Ngắt Cortex-M4: CPU tự đẩy R0–R3, R12, LR, PC, xPSR; có tail-chaining; NVIC có 82 nguồn ngắt che được + 16 ngoại lệ hệ thống, 4 bit (16 mức ưu tiên).",
      "Dùng dải bit GIỮA làm set index để các khối liền kề rơi vào tập khác nhau, giảm xung đột.",
      "STM32F407 KHÔNG có data cache như Cortex-A; dùng ART Accelerator (prefetch + cache lệnh 64 dòng × 128 bit + cache dữ liệu hằng số nhỏ) che 5 wait-state Flash ở 168 MHz."
    ],
    formulas: [
      "Cache (m, S, E, B):  C = S × E × B  |  s = log2(S)  |  b = log2(B)  |  t = m − s − b",
      "AMAT = (1 − miss) × hit_cost + miss × miss_cost",
      "Ví dụ slide (miss cost = 20): 2 KB (15%, hit 2) → 4,700 | 4 KB (6,5%, hit 3) → 4,105 (TỐI ƯU) | 8 KB (5,565%, hit 4) → 4,890"
    ],
    tables: [
      {
        title: "4 hình thức ILP",
        headers: ["Hình thức", "Cơ chế", "Ưu điểm", "Hạn chế"],
        rows: [
          ["CISC", "1 lệnh gộp nhiều thao tác (MAC, FIRS)", "Hiệu quả cho lọc số", "Khó compiler; timing khó đoán"],
          ["Subword/SIMD", "Chia ALU thành làn hẹp 8/16-bit", "Ảnh/âm thanh nhanh", "Chỉ cho dữ liệu nhỏ đồng nhất"],
          ["Superscalar", "HW tự phát nhiều lệnh/chu kỳ", "Không sửa mã", "Timing cực khó đoán"],
          ["VLIW", "1 lệnh dài chỉ rõ từng đơn vị", "Timing lặp lại, dự đoán được", "Compiler gánh phức tạp"]
        ]
      },
      {
        title: "3 kiểu ánh xạ Cache",
        headers: ["Tiêu chí", "Direct (E = 1)", "Fully associative", "Set associative"],
        rows: [
          ["Số bộ so sánh tag", "1", "Bằng số dòng", "Bằng E"],
          ["Lỗi xung đột", "Nhiều nhất", "Không có", "Ít"],
          ["Chi phí phần cứng", "Thấp nhất", "Cao nhất (TLB)", "Trung bình (2/4/8-way)"],
          ["Thay thế", "Không cần", "Random, LRU, FIFO", "Random, LRU, FIFO"]
        ]
      }
    ],
    exercises: [
      "So sánh 3 loại cache mapping: số bộ so sánh tag, ưu/nhược điểm.",
      "Cache 2 KB, miss 15%, hit 3, miss cost 25 → tính AMAT (6,3 chu kỳ).",
      "(m,S,E,B) = (32,8,1,8): xác định s, b, t, C và đếm miss cho int data[16] tại 0x0.",
      "Vì sao dùng bit GIỮA làm set index thay vì bit cao?",
      "Write-through vs write-back, vai trò dirty bit và rủi ro với DMA."
    ]
  },
  {
    id: "w4",
    label: "Tuần 4",
    title: "Bus, DMA, Bộ nhớ, Memory Map, Linker, GPIO & PWM",
    chapter: "Chương 3–4",
    status: "ok",
    summary: [
      "Chu kỳ bus 4 pha: phát địa chỉ → khẳng định điều khiển (RD/WR) → wait-state (READY; Flash 168 MHz cần 5 WS) → chốt dữ liệu, nhả điều khiển.",
      "DMA STM32F407: 2 bộ × 8 stream × 8 channel. Normal, circular (ADC/audio), double-buffer. DMA2 có memory-to-memory & ADC/SPI1/USART1. Buffer DMA phải ở SRAM thường (KHÔNG được ở CCM).",
      "Memory map: Flash 0x0800 0000 (512 KB) · CCM 0x1000 0000 (64 KB) · System mem 0x1FFF 0000 · SRAM 0x2000 0000 (112+16 KB) · Peripheral 0x4000 0000 (GPIOA 0x4002 0000, ODR 0x4002 0014) · FSMC 0x6000 0000 · Private 0xE000 0000.",
      "Linker script: .isr_vector, .text, .rodata → FLASH; .data có 2 bản (Flash gốc + SRAM làm việc); .bss không chiếm Flash (xoá 0 lúc khởi động); Stack ở đỉnh SRAM mọc xuống, Heap mọc lên.",
      "GPIO: Push-pull (chủ động 2 mức, không nối chung output) vs Open-drain (chỉ kéo 0, wired-AND, bắt buộc cho I²C). Nút K0 (PE4)/K1 (PE3) pull-up (nhấn = 0); K_UP (PA0) pull-down (nhấn = 1). Debounce 10–20 ms.",
      "Test = phát hiện sự tồn tại lỗi; Debug = tìm nguyên nhân/vị trí (heisenbug khó debug). 5 bước debug: tái hiện → thu hẹp → giả thuyết (ưu tiên clock, chân, volatile) → đo kiểm chứng → sửa nguyên nhân."
    ],
    formulas: [
      "PWM: f_PWM = TIMCLK / ((PSC + 1) × (ARR + 1))   |   duty = CCR / (ARR + 1)",
      "Ví dụ TIM3 (APB1 → 84 MHz), 1 kHz, 25%: PSC = 83, ARR = 999, CCR = 250",
      "Điện trở hạn dòng LED: R_min = (VDD − V_LED) / I_max  (vd 3 V, 2 V, 18 mA → ≥ 56 Ω)"
    ],
    tables: [
      {
        title: "Phân bố ngoại vi theo Bus (STM32F407)",
        headers: ["Bus", "Tần số", "Ngoại vi tiêu biểu"],
        rows: [
          ["AHB1", "168 MHz", "GPIOA–E, RCC, DMA1/DMA2, CRC, Flash interface"],
          ["AHB2", "168 MHz", "USB OTG FS, DCMI, RNG, hash/crypto"],
          ["AHB3", "168 MHz", "FSMC (SRAM/NOR/LCD ngoài)"],
          ["APB1", "42 MHz (TIM 84)", "TIM2–7, TIM12–14, USART2/3, UART4/5, SPI2/3, I2C1–3, CAN, DAC"],
          ["APB2", "84 MHz (TIM 168)", "TIM1, TIM8–11, USART1/6, SPI1, ADC1–3, SDIO, SYSCFG, EXTI"]
        ]
      },
      {
        title: "So sánh công nghệ bộ nhớ",
        headers: ["Loại", "Khả biến", "Đặc điểm chính"],
        rows: [
          ["SRAM", "Có", "6T/bit, nhanh nhất, đắt nhất, không refresh"],
          ["DRAM", "Có (hơn SRAM)", "1T1C/bit, rẻ, mật độ cao, phải refresh ~64 ms → khó WCET"],
          ["NOR Flash", "Không", "Đọc theo byte (XIP), < 10^6 lần ghi — Flash trong MCU"],
          ["NAND Flash", "Không", "Theo khối (≥ 512 B), rẻ nhất, < 10^7 lần — SD/USB"],
          ["EEPROM", "Không", "Ghi theo byte, rất chậm, ~10^5–10^6 lần"]
        ]
      }
    ],
    exercises: [
      "Lập bảng bus, tần số, TIMCLK cho USART1, USART2, TIM3, TIM1, SPI1, ADC1.",
      "Chọn ≥ 2 cặp PSC, ARR cho TIM3 PWM 20 kHz (TIMCLK = 84 MHz) với ≥ 100 mức duty.",
      "Đếm cache miss với (32,8,1,8) cho int data[16] và data[32] tại 0x0.",
      "Viết chương trình K0 tăng 10%, K_UP giảm 10% độ sáng D2 (PA6, active-low), in qua USART1 115200."
    ]
  },
  {
    id: "w5610",
    label: "Tuần 5, 6, 10*",
    title: "Phần KHÔNG CÓ SLIDE — Cách ôn & Nguồn phụ",
    chapter: "Chương 3–4, 5, 6–7",
    status: "missing",
    summary: [
      "Không có slide Tuần 5 (Mô hình bộ nhớ C, WCET, tối ưu, biên dịch/liên kết), Tuần 6 (RTOS, tác vụ, đồng bộ hoá, định thời), và Tuần 10 (IoT, báo cáo đồ án).",
      "Nguồn liên quan ĐÃ CÓ trong các slide khác: Linker script / .text/.rodata/.data/.bss / stack/heap / Reset_Handler (Tuần 1, 4); Hard/soft RT & WCET (Tuần 1, 3, 4); Định thời đa lõi (Tuần 7); Mô hình IoT 3 tầng (Tuần 1).",
      "Nguồn phụ được phép dùng: bộ 52 câu Studocu (đặc biệt câu 42–52 về deadlock, busy waiting, multitasking, RTOS, preemptive, TCB, priority inversion, ISR) và file bổ sung A1–A11.",
      "[Ngoài slide] Khi trả lời các chủ đề Tuần 5, 6, 10 phải gắn nhãn [Ngoài slide] và đối chiếu giáo trình / cách diễn đạt của thầy."
    ],
    formulas: [
      "[Ngoài slide] Chuỗi biên dịch: Source (.c) → Preprocessor (.i) → Compiler (.s) → Assembler (.o) → Linker (+ .ld) → Executable (.elf/.hex/.bin)",
      "[Ngoài slide] 3 trạng thái tác vụ RTOS: Running · Ready · Blocked/Waiting",
      "[Ngoài slide] 4 điều kiện Deadlock: Mutual exclusion · Hold & wait · No preemption · Circular wait"
    ],
    tables: [],
    exercises: [
      "Trình bày quá trình biên dịch mã nguồn C thành file chạy và cách .text/.data/.bss nằm trên Flash/SRAM.",
      "Giải thích Priority Inversion và cách khắc phục (Priority Inheritance, Priority Ceiling) [Ngoài slide].",
      "Nêu 4 điều kiện xảy ra Deadlock và quy tắc tránh deadlock bằng thứ tự lấy khoá."
    ]
  },
  {
    id: "w7",
    label: "Tuần 7",
    title: "Đa vi xử lý, Amdahl, LDREX/STREX, MESI, Hu & Richard",
    chapter: "Chương 2, 7",
    status: "ok",
    summary: [
      "4 động lực đa lõi: nhu cầu ứng dụng, tường công suất (công suất động ∝ V²·f), giới hạn ILP, cách ly chức năng real-time.",
      "Đồng thời (concurrent) = về logic (có thể đan xen trên 1 CPU); Song song (parallel) = vật lý trên phần cứng riêng. Song song luôn đồng thời, ngược lại không.",
      "Đồng bộ hoá đa lõi: volatile KHÔNG đủ (không nguyên tử, không rào cản bộ nhớ). Cần LDREX/STREX + __DMB(). STREX trả 0 = thành công, 1 = thất bại.",
      "False sharing: 2 biến khác nhau nằm chung 1 dòng cache làm 2 lõi liên tục invalidate nhau.",
      "3 mô hình HĐH đa xử lý: Mỗi CPU 1 OS (STM32H7) · Chủ–tớ · SMP (Linux, FreeRTOS SMP).",
      "Bất thường Richard (Graham): định thời đa xử lý không đơn điệu! Gốc 3 CPU = 12; giảm mọi thời gian 1 đv → 13; thêm CPU thứ 4 → 15; bỏ ràng buộc ưu tiên → 16."
    ],
    formulas: [
      "Định luật Amdahl: S(N) = 1 / [(1 − P) + P / N]   |   Trần (N → ∞): S_max = 1 / (1 − P)",
      "Crossbar: n² điểm giao   |   Mạng đa tầng (Omega): (n / 2) × log2(n) chuyển mạch 2×2",
      "Mức Hu: level(τ) = tổng thời gian dài nhất từ τ tới tác vụ lá (ưu tiên mức lớn trước)"
    ],
    tables: [
      {
        title: "Giao thức đồng nhất cache MESI",
        headers: ["Trạng thái", "Ý nghĩa", "Nơi khác có bản sao?"],
        rows: [
          ["M (Modified)", "Đã sửa, khác bộ nhớ chính; chịu trách nhiệm ghi lại", "Không"],
          ["E (Exclusive)", "Sạch, giống bộ nhớ chính, chỉ cache này giữ", "Không"],
          ["S (Shared)", "Sạch, giống bộ nhớ chính", "Có"],
          ["I (Invalid)", "Không hợp lệ, phải nạp lại", "Không xác định"]
        ]
      }
    ],
    exercises: [
      "P = 85%: tính Amdahl với N = 2, 4, 16, 64; trần; cần P bao nhiêu để đạt 10× với 16 lõi? (P = 0,96).",
      "So sánh số chuyển mạch Crossbar vs Omega với n = 16, 64, 256.",
      "Tính mức Hu cho đồ thị τ1→τ2,τ3; τ2→τ4,τ5; τ3→τ6 (e=1) và định thời 2 CPU (makespan 4) & 3 CPU (makespan 3).",
      "Giải thích vì sao STREX = 1 phải lặp và vai trò __DMB() trong spinlock."
    ]
  },
  {
    id: "w8",
    label: "Tuần 8",
    title: "Mạng nhúng, OSI, UART/SPI/I²C/CAN/Ethernet & IoT",
    chapter: "Chương 4",
    status: "ok",
    summary: [
      "Hệ nhúng phân tán: không có bộ nhớ chung, trao đổi qua message. Lợi ích: giảm dây (xe > 2 km dây, 70–100 ECU), cách ly lỗi, hiệu năng/chi phí tốt.",
      "OSI 7 lớp: UART/SPI/I²C/CAN dừng ở lớp 1–2. HAL/driver ↔ lớp 1–2; LwIP ↔ lớp 3–4; MQTT ↔ lớp 7.",
      "UART: không đồng bộ, 1 start(0) + 5–9 data (LSB trước) + parity + 1–2 stop(1). Sai baud < 2–3%. Chân MCU là TTL 3,3 V, nối thẳng RS-232/COM hỏng chip (cần MAX232). HAL: phải gọi lại HAL_UART_Receive_IT trong callback.",
      "SPI: 4 dây, full-duplex, không địa chỉ/ACK, chọn slave bằng CS = 0. Mode 0 (0,0) phổ biến nhất; W25Q16 hỗ trợ Mode 0 và 3 (JEDEC ID: 0xEF, 0x40, 0x15).",
      "I²C: 2 dây open-drain + pull-up 4,7 kΩ, đa master, địa chỉ 7/10 bit, bit 8: đọc(1)/ghi(0), ACK ở xung thứ 9. Phân xử không phá huỷ: địa chỉ nhỏ thắng. Board: I2C1 = PB6/PB7 (TRÙNG CE/CSN của NRF24L01!), MPU6050 = 0x68.",
      "CAN: vi sai CANH/CANL, không địa chỉ đích (ID nội dung), bit trội 0 thắng → ID nhỏ thắng. Ethernet: CSMA/CD + backoff mũ nhị phân."
    ],
    formulas: [
      "UART 8N1 = 10 bit/byte  →  115200 baud: 10/115200 ≈ 86,8 µs/byte (11 520 B/s)",
      "UART 8E2 = 12 bit/byte  →  9600 baud: 12/9600 = 1,25 ms/byte (800 B/s)",
      "UART Baud = fCK / (8 × (2 − OVER8) × USARTDIV)"
    ],
    tables: [
      {
        title: "So sánh chuẩn giao tiếp trên board",
        headers: ["Chuẩn", "Dây / Tốc độ", "Cấu hình", "Ứng dụng"],
        rows: [
          ["UART", "2 (TX, RX); 9,6k–4,5M", "Điểm–điểm, không đồng bộ", "Console, module AT"],
          ["SPI", "4 (SCK, MOSI, MISO, CS); tới 42 Mb/s", "1 master, nhiều slave, full-duplex", "W25Q16, NRF24L01, LCD"],
          ["I²C", "2 (SCL, SDA); 100k/400k/1M", "Đa master, địa chỉ, ACK", "MPU6050, EEPROM, RTC"],
          ["CAN", "2 (CANH, CANL); tới 1 Mb/s (40 m)", "Đa master, phân xử theo ID", "Ô tô, công nghiệp"],
          ["USB OTG FS", "2 (D+, D−); 12 Mb/s", "Host/Device", "CDC, MSC, HID"],
          ["Ethernet", "MAC nội + PHY LAN8720; 10/100", "CSMA/CD", "LwIP, web server"]
        ]
      },
      {
        title: "4 Mode SPI (Bản ĐÚNG — sửa lỗi câu 32 Studocu)",
        headers: ["Mode", "CPOL", "CPHA", "SCK nghỉ", "Lấy mẫu ở cạnh"],
        rows: [
          ["0", "0", "0", "Thấp", "Lên (cạnh 1)"],
          ["1", "0", "1", "Thấp", "Xuống (cạnh 2)"],
          ["2", "1", "0", "Cao", "Xuống (cạnh 1 — Studocu ghi 'lên' là SAI)"],
          ["3", "1", "1", "Cao", "Lên (cạnh 2)"]
        ]
      }
    ],
    exercises: [
      "UART 115200 8N1: thời gian 1 byte và thông lượng hữu ích? Nếu 9600 8E2 thì sao?",
      "I²C: M1 = 0x44 và M2 = 0x4C cùng START → ai thắng, ở bit thứ mấy?",
      "CAN: ID 0x120, 0x100, 0x1A0 → thứ tự truyền là gì? (0x100 → 0x120 → 0x1A0).",
      "So sánh MQTT (TCP, pub/sub, broker) và CoAP (UDP, REST)."
    ]
  },
  {
    id: "w9",
    label: "Tuần 9",
    title: "Phương pháp thiết kế, Yêu cầu, Mô hình hoá & FSM",
    chapter: "Chương 1, 8",
    status: "ok",
    summary: [
      "Design flow: Waterfall (1 lần, 5 bước) · Spiral (nhiều phiên bản, 3 pha requirements–construction–testing) · Successive refinement (nguyên mẫu thô rồi tinh chỉnh) · V-model (truy vết, ISO 26262 / IEC 62304) · Agile/Scrum (sprint 2–4 tuần).",
      "HW/SW co-design: Front-end (phân hoạch chức năng HW vs SW) + Back-end (hiện thực song song, chốt giao diện sớm bằng ICD).",
      "Yêu cầu tốt: cụ thể, đo được, khả thi, kiểm thử được, không mâu thuẫn. Bảo trì chiếm 60–80% chi phí vòng đời phần mềm; OTA phải thiết kế bootloader từ đầu.",
      "3 sơ đồ bắt buộc trong báo cáo: sơ đồ khối chức năng · sơ đồ kết nối · sơ đồ vận hành (lưu đồ/FSM).",
      "Hệ liên tục (actor): Nhân quả, nhân quả chặt chẽ (mỗi vòng feedback phải có ≥ 1 actor nhân quả chặt chẽ), không nhớ, tuyến tính, bất biến thời gian (LTI), ổn định BIBO.",
      "FSM: Mealy (đầu ra phụ thuộc trạng thái VÀ đầu vào, ghi trên cung) vs Moore (chỉ phụ thuộc trạng thái, an toàn hơn cho HW). Chuyển sang C: enum + switch-case, KHÔNG dùng HAL_Delay (dùng HAL_GetTick())."
    ],
    formulas: [
      "FSM = (States, Inputs, Outputs, update, initialState)",
      "update: States × Inputs → States × Outputs",
      "Tổ hợp đồng bộ hai FSM: tối đa |StatesA| × |StatesB| trạng thái (vd 3 × 4 = 12)"
    ],
    tables: [
      {
        title: "So sánh các mô hình quy trình thiết kế",
        headers: ["Mô hình", "Ưu điểm", "Nhược điểm", "Phù hợp"],
        rows: [
          ["Waterfall", "Đơn giản, tài liệu rõ", "Không quay lui; sai yêu cầu → sai hết", "Yêu cầu rõ, ổn định, hệ nhỏ"],
          ["Spiral", "Giảm rủi ro sớm", "Tốn thời gian, cần quản lý rủi ro", "Dự án lớn, nhiều bất định"],
          ["Successive ref.", "Có sản phẩm chạy sớm", "Tích tụ nợ kỹ thuật", "Nghiên cứu, đồ án, sản phẩm mới"],
          ["V-model", "Truy vết, hợp chuẩn an toàn", "Nặng tài liệu, chậm thay đổi", "Ô tô (ISO 26262), y tế (IEC 62304)"],
          ["Agile/Scrum", "Thích ứng nhanh", "Khó với HW chu kỳ chế tạo dài", "SW nhúng trên HW có sẵn"]
        ]
      }
    ],
    exercises: [
      "Chọn 1 hệ (nhà kính, đèn giao thông, kho, máy bán hàng): viết ≥ 4 yêu cầu chức năng + 3 phi chức năng đo được.",
      "Thiết kế FSM máy bán hàng (nhận 5k & 10k, hàng 15k, trả tiền thừa, nút huỷ) và chuyển sang C.",
      "Bộ điều nhiệt hysteresis 18/22 °C: bỏ hysteresis (cả hai = 20 °C) thì chuyện gì xảy ra?",
      "Tổ hợp đồng bộ 2 FSM có 3 và 4 trạng thái: tối đa bao nhiêu trạng thái?"
    ]
  }
];

// 40 câu trắc nghiệm chuẩn phong cách đề thi CE224 (4 lựa chọn, đáp án sai hợp lý, kèm nguồn + bẫy)
const MCQ_BANK = [
  { id: 1, week: "w1", cat: "Kiến trúc & Real-time", q: "Đặc điểm nào đúng nhất với hệ thống Hard Real-Time?", options: ["Chỉ cần thời gian đáp ứng trung bình nhanh", "Trễ deadline đồng nghĩa hệ thống sai hoặc hỏng; WCET quan trọng hơn average-case", "Chỉ đo hiệu quả bằng QoS và tỷ lệ mất khung hình", "Có thể dùng bộ nhớ ảo và cache nhiều cấp để tối ưu"], ans: 1, src: "(Tuần 1)", exp: "Hard real-time (túi khí, ABS, máy tạo nhịp tim) yêu cầu predictability vì một lần trễ deadline cũng không chấp nhận được → WCET quan trọng hơn average-case." },
  { id: 2, week: "w1", cat: "Kiến trúc & Real-time", q: "Thuật ngữ 'CPU 8-bit / 16-bit / 32-bit' nói về độ rộng của thành phần nào?", options: ["Bus địa chỉ", "Bus dữ liệu", "Bus điều khiển", "Dung lượng bộ nhớ Flash"], ans: 1, src: "(Tuần 1)", exp: "Độ rộng bus dữ liệu quyết định số bit CPU (8/16/32-bit). Bus địa chỉ 32-bit quyết định không gian địa chỉ 2^32 = 4 GB." },
  { id: 3, week: "w1", cat: "ADC & GPIO", q: "ADC 12-bit, Vref = 3,3 V có giá trị LSB xấp xỉ bao nhiêu?", options: ["0,403 mV", "0,806 mV", "1,611 mV", "3,222 mV"], ans: 1, src: "(Tuần 1)", exp: "LSB = Vref / 2^n = 3,3 / 4096 ≈ 0,806 mV. Sai số lượng tử tối đa là ±½ LSB." },
  { id: 4, week: "w1", cat: "ADC & GPIO", q: "Tín hiệu tương tự có tần số cao nhất 1 kHz. Theo định lý Nyquist, tần số lấy mẫu tối thiểu là bao nhiêu?", options: ["500 Hz", "1 kHz", "2 kHz", "4 kHz"], ans: 2, src: "(Tuần 1)", exp: "f_s ≥ 2 × f_max = 2 × 1 kHz = 2 kHz." },
  { id: 5, week: "w1", cat: "Khởi động & Thanh ghi", q: "Ngay sau khi nhấn RESET trên Cortex-M4 (STM32F407), CPU đọc 2 word đầu tiên của bảng vector tại 0x0000 0000 theo thứ tự nào?", options: ["[0] = main(), [1] = Reset_Handler", "[0] = MSP ban đầu (_estack), [1] = Reset_Handler", "[0] = Reset_Handler, [1] = MSP ban đầu", "[0] = SystemInit, [1] = NMI_Handler"], ans: 1, src: "(Tuần 1, 4)", exp: "Word [0] là MSP ban đầu (_estack), word [1] là địa chỉ Reset_Handler. Sau reset, clock ngoại vi đang TẮT." },
  { id: 6, week: "w2", cat: "Kiến trúc & Real-time", q: "ARM Cortex-M4 trên STM32F407 thuộc kiến trúc nào?", options: ["Von Neumann thuần tuý", "Harvard thuần tuý (tách không gian địa chỉ)", "Harvard sửa đổi (tách bus, chung không gian địa chỉ 4 GB)", "Dataflow thuần tuý"], ans: 2, src: "(Tuần 2, 4)", exp: "Cortex-M4 có 3 bus lõi I-bus, D-bus, S-bus nhưng cùng nhìn 1 không gian địa chỉ 4 GB qua ma trận bus AHB 8 master × 7 slave." },
  { id: 7, week: "w2", cat: "Kiến trúc & Real-time", q: "Giải mã ký tự trong mã chip STM32F407VET6: ý nghĩa đúng là gì?", options: ["V=64 chân, E=512 KB, T=BGA, 6=−40…85°C", "V=100 chân, E=512 KB Flash, T=LQFP, 6=−40…85°C", "V=100 chân, E=256 KB Flash, T=LQFP, 6=0…70°C", "V=144 chân, E=1 MB Flash, T=QFP, 6=−40…105°C"], ans: 1, src: "(Tuần 2)", exp: "STM32F407VET6: V = 100 chân, E = 512 KB Flash, T = LQFP, 6 = −40…85 °C; mức tích hợp ULSI." },
  { id: 8, week: "w2", cat: "Clock & Timer", q: "Với HSE = 8 MHz, PLLM = 8, PLLN = 336, PLLP = 2, AHB /1, APB1 /4, APB2 /2. Tần số clock đếm của TIM2 (APB1) và TIM1 (APB2) lần lượt là?", options: ["42 MHz và 84 MHz", "84 MHz và 84 MHz", "84 MHz và 168 MHz", "42 MHz và 168 MHz"], ans: 2, src: "(Tuần 2)", exp: "BẪY HAY GẶP: Hệ số chia APB ≠ 1 thì clock timer = 2 × PCLK. PCLK1 = 42 → TIM2 = 84 MHz; PCLK2 = 84 → TIM1 = 168 MHz." },
  { id: 9, week: "w2", cat: "Clock & Timer", q: "Để TIM2 (clock đếm 84 MHz) tạo 1 tick đúng bằng 1 µs, giá trị PSC cần đặt là bao nhiêu?", options: ["84", "83", "167", "41"], ans: 1, src: "(Tuần 2)", exp: "PSC = f_timer / f_mong_muốn − 1 = 84 MHz / 1 MHz − 1 = 83. Nếu APB1 đổi thành /2 → TIM2 = 168 MHz → PSC = 167." },
  { id: 10, week: "w2", cat: "Clock & Timer", q: "Khi cấu hình SYSCLK từ mặc định lên 168 MHz trên STM32F407, thứ tự nào với FLASH_LATENCY_5 là đúng?", options: ["Tăng clock trước, đặt FLASH_LATENCY_5 sau", "Đặt FLASH_LATENCY_5 trước, tăng SYSCLK sau", "Không cần đặt vì ART tự chỉnh", "Chỉ cần đặt khi dùng DRAM ngoài"], ans: 1, src: "(Tuần 2, 3)", exp: "Phải tăng Flash latency TRƯỚC khi tăng clock, nếu sai chip đọc sai lệnh và treo ngay. Giảm latency SAU khi giảm clock." },
  { id: 11, week: "w2", cat: "Kiến trúc & Real-time", q: "Loại yếu tố kiến trúc nào ánh xạ task RTOS vào CPU nào hoặc biến nằm ở vùng nhớ nào?", options: ["Module", "Component & Connector", "Allocation", "Interface"], ans: 2, src: "(Tuần 2)", exp: "3 loại yếu tố: Module (chức năng), Component & Connector (xử lý & liên lạc), Allocation (ánh xạ SW–HW–môi trường)." },
  { id: 12, week: "w3", cat: "CPU & Pipeline", q: "Pipeline trên ARM Cortex-M4 có mấy tầng và mục đích chính là gì?", options: ["5 tầng — giảm thời gian 1 lệnh chạy", "3 tầng (Fetch–Decode–Execute) — tăng throughput", "3 tầng — làm thời gian mọi lệnh không phụ thuộc dữ liệu", "2 tầng — loại bỏ hoàn toàn hazard điều khiển"], ans: 1, src: "(Tuần 3)", exp: "Pipeline tăng throughput (số lệnh/đơn vị thời gian), KHÔNG làm 1 lệnh đơn lẻ chạy nhanh hơn." },
  { id: 13, week: "w3", cat: "CPU & Pipeline", q: "Khi đọc thanh ghi PC (R15) trên Cortex-M4, giá trị thu được là?", options: ["Địa chỉ lệnh kế tiếp (+2)", "Địa chỉ lệnh hiện tại", "Địa chỉ lệnh hiện tại + 4", "Địa chỉ lệnh hiện tại + 8"], ans: 2, src: "(Tuần 3)", exp: "Do pipeline 3 tầng trên Cortex-M4, đọc PC trả về địa chỉ lệnh hiện tại + 4." },
  { id: 14, week: "w3", cat: "CPU & Pipeline", q: "Trong thiết kế hệ thống nhúng real-time, hình thức ILP nào thường được ưu tiên hơn Superscalar?", options: ["CISC phức tạp", "VLIW", "Thực thi suy đoán (speculative)", "Out-of-order execution"], ans: 1, src: "(Tuần 3)", exp: "VLIW có timing lặp lại, dự đoán được hơn superscalar (phần cứng tự phát lệnh động, timing rất khó đoán)." },
  { id: 15, week: "w3", cat: "CPU & Pipeline", q: "Khi xảy ra ngắt trên Cortex-M4, nhóm thanh ghi nào được phần cứng TỰ ĐỘNG đẩy vào stack?", options: ["R0–R7, SP, LR, PC", "R0–R3, R12, LR, PC, xPSR", "R4–R11, LR, PC", "Chỉ PC và xPSR"], ans: 1, src: "(Tuần 3)", exp: "CPU tự động stack R0–R3, R12, LR, PC, xPSR, nạp EXC_RETURN vào LR và hỗ trợ tail-chaining." },
  { id: 16, week: "w3", cat: "Cache & AMAT", q: "Cho cấu hình cache (m, S, E, B) = (32, 8, 1, 8). Các giá trị (s, b, t, C) lần lượt là?", options: ["s=3, b=3, t=26, C=64 B", "s=3, b=3, t=26, C=8 B", "s=8, b=8, t=16, C=64 B", "s=4, b=2, t=26, C=32 B"], ans: 0, src: "(Tuần 3)", exp: "s = log2(8) = 3; b = log2(8) = 3; t = 32 − 3 − 3 = 26; C = S×E×B = 8×1×8 = 64 B." },
  { id: 17, week: "w3", cat: "Cache & AMAT", q: "Vì sao cache dùng dải bit GIỮA làm set index thay vì dải bit CAO?", options: ["Để tiết kiệm bộ so sánh tag", "Để các khối nhớ liền kề rơi vào các tập khác nhau, giảm xung đột", "Để giảm kích thước tag bit", "Vì địa chỉ byte không có bit cao"], ans: 1, src: "(Tuần 3)", exp: "Nếu dùng bit cao làm index, các khối liên tiếp sẽ cùng index và đá nhau liên tục (lỗi xung đột tăng vọt)." },
  { id: 18, week: "w3", cat: "Cache & AMAT", q: "Với miss cost = 20 chu kỳ: cache 2 KB (miss 15%, hit 2), 4 KB (miss 6,5%, hit 3), 8 KB (miss 5,565%, hit 4). Cấu hình tối ưu theo AMAT là?", options: ["2 KB (AMAT = 4,700)", "4 KB (AMAT = 4,105)", "8 KB (AMAT = 4,890)", "Cả 3 như nhau"], ans: 1, src: "(Tuần 3)", exp: "Kết luận ngược trực giác: từ 4 KB lên 8 KB AMAT tăng (xấu đi) vì chi phí hit tăng nhanh hơn mức giảm miss." },
  { id: 19, week: "w3", cat: "Cache & AMAT", q: "Phát biểu nào đúng về cache trên vi điều khiển STM32F407?", options: ["Có cả L1 data cache và L1 instruction cache lớn", "Không có data cache; dùng ART Accelerator (prefetch + cache lệnh 64×128 bit)", "Không có bất kỳ cache hay bộ đệm nào", "Dùng write-back cache 64 KB cho DMA"], ans: 1, src: "(Tuần 3)", exp: "Cortex-M4 trên F407 không có data cache; ST dùng ART Accelerator giúp gần như 0 wait-state hiệu dụng với Flash 5 WS." },
  { id: 20, week: "w3", cat: "Cache & AMAT", q: "Rủi ro lớn nhất của chính sách ghi cache Write-back (dùng dirty bit) khi kết hợp với DMA là?", options: ["Tốn thêm nhiều điện năng hơn write-through", "Bộ nhớ chính có thể chứa dữ liệu cũ không nhất quán với cache", "Không thể dùng với SRAM", "Bắt buộc dùng direct-mapped"], ans: 1, src: "(Tuần 3, 4)", exp: "Write-back chỉ ghi xuống bộ nhớ chính khi block bẩn bị thay thế → DMA đọc trực tiếp RAM có thể thấy dữ liệu cũ." },
  { id: 21, week: "w4", cat: "Bộ nhớ & Linker", q: "Loại bộ nhớ nào được coi là 'khả biến hơn' SRAM và gây khó cho phân tích WCET?", options: ["NOR Flash", "DRAM", "EEPROM", "Mask ROM"], ans: 1, src: "(Tuần 4)", exp: "DRAM (1T1C/bit) phải refresh định kỳ (~64 ms mỗi hàng). Mất dữ liệu ngay cả khi còn nguồn nếu không refresh; wait do refresh làm thời gian truy cập biến thiên." },
  { id: 22, week: "w4", cat: "Bộ nhớ & Linker", q: "Khẳng định nào đúng khi so sánh NOR Flash và NAND Flash?", options: ["NOR rẻ hơn NAND và chỉ đọc/ghi theo khối", "NOR cho phép thực thi trực tiếp (XIP), dùng làm Flash trong MCU; NAND theo khối, dùng cho thẻ SD/USB", "NAND nhanh hơn khi truy cập ngẫu nhiên từng byte", "Cả hai đều có số lần ghi không giới hạn như SRAM"], ans: 1, src: "(Tuần 4)", exp: "NOR: truy cập byte, XIP, < 10^6 lần ghi. NAND: theo khối ≥ 512 B, mật độ cao, rẻ nhất, < 10^7 lần ghi." },
  { id: 23, week: "w4", cat: "Bộ nhớ & Linker", q: "Đặc điểm quan trọng nhất của CCM RAM (64 KB @ 0x1000 0000) trên STM32F407 là?", options: ["Chứa dữ liệu khi mất nguồn", "Chỉ CPU (D-bus) truy cập được, 0 WS; DMA KHÔNG truy cập được", "Dùng để lưu bảng vector và .text", "Tự động đồng bộ với Flash"], ans: 1, src: "(Tuần 2, 4, 7)", exp: "CCM là scratchpad cho CPU. Nếu đặt buffer DMA ở CCM RAM sẽ không hoạt động!" },
  { id: 24, week: "w4", cat: "Bộ nhớ & Linker", q: "Trong Linker script STM32F407, section nào KHÔNG chiếm dung lượng Flash và được xoá về 0 lúc khởi động?", options: [".text", ".rodata", ".data", ".bss"], ans: 3, src: "(Tuần 4)", exp: ".data có 2 bản (gốc Flash + làm việc SRAM); .bss không chiếm Flash, chỉ cần nhãn _sbss/_ebss để Reset_Handler xoá 0." },
  { id: 25, week: "w4", cat: "ADC & GPIO", q: "Trên board STM32F407 Black, LED D2 (PA6) và nút K0 (PE4) hoạt động thế nào?", options: ["D2 active-high; K0 pull-down nhấn = 1", "D2 active-low (ghi 0 sáng); K0 pull-up nhấn = 0", "D2 active-low; K0 pull-down nhấn = 1", "D2 active-high; K0 pull-up nhấn = 0"], ans: 1, src: "(Tuần 4)", exp: "LED D2/D3 (PA6/PA7) active-low. Nút K0 (PE4)/K1 (PE3) nối GND → pull-up, nhấn = 0. Riêng K_UP (PA0) nối 3V3 → pull-down, nhấn = 1." },
  { id: 26, week: "w4", cat: "ADC & GPIO", q: "Vì sao ghi chân GPIO bằng thanh ghi BSRR an toàn hơn ODR khi dùng cùng ngắt (ISR)?", options: ["Vì BSRR tự động bật clock GPIO", "Vì BSRR thao tác nguyên tử (không đọc–sửa–ghi), còn ODR không nguyên tử", "Vì BSRR có điện trở kéo lên nội", "Vì ODR chỉ đọc được, không ghi được"], ans: 1, src: "(Tuần 1, 4)", exp: "BSRR: ghi 1 vào bit n = set, bit n+16 = reset, nguyên tử, không bị ngắt xen giữa quá trình đọc–sửa–ghi." },
  { id: 27, week: "w4", cat: "ADC & GPIO", q: "Cấu hình đầu ra GPIO nào bắt buộc dùng cho bus I²C?", options: ["Push-pull không pull-up", "Open-drain kèm điện trở kéo lên (pull-up)", "Analog mode", "Input floating"], ans: 1, src: "(Tuần 4, 8)", exp: "Open-drain chỉ kéo xuống 0, mức cao nhờ pull-up 4,7 kΩ → wired-AND an toàn, không ngắn mạch khi đa master." },
  { id: 28, week: "w4", cat: "Clock & Timer", q: "Ngoại vi nào nằm trên bus APB2 (84 MHz) của STM32F407?", options: ["TIM3, USART2, I2C1", "USART1, SPI1, ADC1, TIM1", "GPIOA, DMA1, RCC", "CAN1, DAC, UART4"], ans: 1, src: "(Tuần 4)", exp: "APB2 (84 MHz): TIM1, TIM8–11, USART1/6, SPI1, ADC1–3, SDIO, SYSCFG, EXTI. APB1 (42 MHz): TIM2–7, USART2/3, SPI2/3, I2C1–3, CAN, DAC." },
  { id: 29, week: "w7", cat: "Đa lõi & Đồng bộ", q: "Theo định luật Amdahl, với P = 90% song song hoá được, trần tăng tốc tối đa khi N → ∞ là bao nhiêu?", options: ["4,7×", "6,4×", "9×", "10×"], ans: 3, src: "(Tuần 7)", exp: "S_max = 1 / (1 − P) = 1 / (1 − 0,9) = 10×. Phần tuần tự 10% quyết định trần, không phải số lõi." },
  { id: 30, week: "w7", cat: "Đa lõi & Đồng bộ", q: "Trong spinlock dùng LDREX/STREX trên ARM, giá trị trả về của __STREXW bằng bao nhiêu nghĩa là lấy khoá THÀNH CÔNG?", options: ["1", "0", "−1", "Khác 0"], ans: 1, src: "(Tuần 7)", exp: "STREX trả 0 = thành công, trả 1 = thất bại (phải lặp lại cả chu trình LDREX/STREX). Sau lấy/nhả khoá cần __DMB()." },
  { id: 31, week: "w7", cat: "Đa lõi & Đồng bộ", q: "Vì sao từ khoá `volatile` KHÔNG ĐỦ để đồng bộ dữ liệu chia sẻ giữa nhiều lõi?", options: ["Vì volatile làm trình biên dịch báo lỗi", "Vì volatile chỉ cấm tối ưu bộ nhớ, KHÔNG tạo tính nguyên tử và KHÔNG có rào cản bộ nhớ", "Vì volatile chỉ dùng cho biến kiểu float", "Vì volatile tự tắt ngắt trên mọi lõi"], ans: 1, src: "(Tuần 7)", exp: "volatile bắt buộc cho memory-mapped I/O, nhưng trên đa lõi cần lệnh nguyên tử (LDREX/STREX) và memory barrier (DMB/DSB)." },
  { id: 32, week: "w7", cat: "Đa lõi & Đồng bộ", q: "Hiện tượng nào trong giao thức MESI xảy ra khi 2 biến độc lập nằm chung 1 dòng cache khiến 2 lõi liên tục invalidate nhau?", options: ["Priority inversion", "False sharing", "Clock stretching", "Bus skew"], ans: 1, src: "(Tuần 7)", exp: "False sharing làm giảm mạnh hiệu năng cache đa lõi dù 2 lõi truy cập 2 biến khác nhau." },
  { id: 33, week: "w7", cat: "Đa lõi & Đồng bộ", q: "Bất thường Richard (Graham) trong định thời đa xử lý chứng minh điều gì?", options: ["Thêm CPU luôn giảm makespan tuyến tính", "Định thời đa xử lý không đơn điệu: thêm CPU hoặc giảm thời gian tác vụ có thể làm makespan TĂNG", "Mutex không ảnh hưởng đến thời gian hoàn thành", "Hu luôn tối ưu tuyệt đối cho mọi đồ thị"], ans: 1, src: "(Tuần 7)", exp: "Slide Tuần 7: gốc 3 CPU = 12 → giảm mọi tác vụ 1 đv = 13 → thêm CPU thứ 4 = 15 → bỏ ràng buộc = 16." },
  { id: 34, week: "w8", cat: "Giao tiếp & Mạng", q: "Trong SPI, Mode 2 (CPOL = 1, CPHA = 0) có đặc điểm SCK nghỉ và cạnh lấy mẫu nào? (Lưu ý bẫy Studocu câu 32!)", options: ["SCK nghỉ thấp, lấy mẫu cạnh lên", "SCK nghỉ thấp, lấy mẫu cạnh xuống", "SCK nghỉ cao, lấy mẫu cạnh xuống", "SCK nghỉ cao, lấy mẫu cạnh lên"], ans: 2, src: "(Tuần 8, A8)", exp: "CPOL=1 → SCK nghỉ CAO. CPHA=0 → lấy mẫu ở cạnh THỨ NHẤT (từ cao xuống thấp = cạnh XUỐNG). Tài liệu Studocu cũ ghi 'lên' là SAI." },
  { id: 35, week: "w8", cat: "Giao tiếp & Mạng", q: "UART 115200 8N1: thời gian truyền 1 byte và thông lượng hữu ích là?", options: ["69,4 µs/byte — 14 400 B/s", "86,8 µs/byte — 11 520 B/s", "104,2 µs/byte — 9 600 B/s", "1,25 ms/byte — 800 B/s"], ans: 1, src: "(Tuần 8)", exp: "8N1 = 1 start + 8 data + 1 stop = 10 bit. T = 10 / 115200 ≈ 86,8 µs/byte → 115200/10 = 11 520 B/s." },
  { id: 36, week: "w8", cat: "Giao tiếp & Mạng", q: "Trên bus I²C, hai master cùng phát START với địa chỉ 7-bit 0x2A và 0x28. Kết quả phân xử là?", options: ["Cả hai hỏng dữ liệu và phải phát lại", "0x2A thắng vì lớn hơn", "0x28 thắng ở bit thứ 6 vì phát 0 đọc 0 (bit trội 0)", "Ngẫu nhiên theo thời gian thực"], ans: 2, src: "(Tuần 8)", exp: "0x2A = 010 1010, 0x28 = 010 1000. Ở bit thứ 6, 0x2A phát 1 nhưng đọc 0 nên thua; 0x28 thắng và truyền trọn vẹn." },
  { id: 37, week: "w8", cat: "Giao tiếp & Mạng", q: "Phát biểu nào đúng khi nối chân USART1 của STM32F407 với cổng COM RS-232 máy tính?", options: ["Nối thẳng trực tiếp TX–RX là chạy", "Không được nối thẳng vì MCU là TTL 3,3 V còn RS-232 lưỡng cực ±3…15 V — cần IC MAX232", "Chỉ cần thêm điện trở pull-up 4,7 kΩ", "Chỉ cần đảo cực dây GND"], ans: 1, src: "(Tuần 8, A7)", exp: "RS-232: +3…+15 V = 0, −3…−15 V = 1 (đảo, lưỡng cực). Nối thẳng sẽ làm hỏng chip STM32." },
  { id: 38, week: "w8", cat: "Giao tiếp & Mạng", q: "Giao thức IoT nào hoạt động theo mô hình Publish/Subscribe qua broker và chạy trên nền TCP?", options: ["CoAP", "MQTT", "CAN", "SPI"], ans: 1, src: "(Tuần 8)", exp: "MQTT chạy trên TCP (pub/sub, header 2 byte, QoS 0/1/2). CoAP chạy trên UDP (REST, gói rất nhỏ)." },
  { id: 39, week: "w9", cat: "Thiết kế & FSM", q: "Mô hình quy trình thiết kế nào bắt buộc truy vết (traceability) giữa nhánh thiết kế và nhánh kiểm thử, thường dùng trong ISO 26262 (ô tô) và IEC 62304 (y tế)?", options: ["Waterfall", "V-model", "Successive refinement", "Agile"], ans: 1, src: "(Tuần 9)", exp: "V-model nối mỗi mức thiết kế ở nhánh trái với một mức kiểm thử tương ứng ở nhánh phải." },
  { id: 40, week: "w9", cat: "Thiết kế & FSM", q: "Khác biệt chính giữa máy trạng thái hữu hạn Mealy và Moore là gì?", options: ["Mealy không có trạng thái ban đầu", "Mealy: đầu ra phụ thuộc trạng thái và đầu vào; Moore: đầu ra chỉ phụ thuộc trạng thái", "Moore không chuyển sang mã C được", "Mealy chỉ dùng cho hệ liên tục"], ans: 1, src: "(Tuần 9)", exp: "Mealy ghi guard/action trên cung (giáo trình dùng). Moore đầu ra chỉ phụ thuộc trạng thái (an toàn hơn khi hiện thực phần cứng)." }
];

// 8 bài Tự luận có Barem chấm điểm (mỗi câu 2,0 điểm đúng cấu trúc đề CE224)
const ESSAY_BANK = [
  {
    id: "e1",
    week: "w2",
    title: "Tính cây clock APB/Timer & cấu hình Prescaler (TIM2, TIM3 PWM)",
    prompt: "Cho STM32F407 với HSE = 8 MHz, PLLM = 8, PLLN = 336, PLLP = 2, AHB /1, APB1 /4, APB2 /2.\n(a) Tính SYSCLK, HCLK, PCLK1, PCLK2, clock đếm của TIM2 (APB1) và TIM1 (APB2).\n(b) Tính PSC để TIM2 đếm 1 tick = 1 µs. Nếu đổi APB1 từ /4 sang /2 thì PSC đổi thế nào?\n(c) Đề xuất 2 cặp (PSC, ARR) cho TIM3 (APB1) tạo PWM 20 kHz với ít nhất 100 mức duty.",
    rubric: [
      { pts: 0.5, text: "Tính đúng SYSCLK = 8×336/(8×2) = 168 MHz, HCLK = 168 MHz, PCLK1 = 42 MHz, PCLK2 = 84 MHz." },
      { pts: 0.5, text: "Áp dụng đúng quy tắc ×2 cho timer khi hệ số chia APB ≠ 1: TIM2 = 84 MHz, TIM1 = 168 MHz." },
      { pts: 0.5, text: "Tính đúng PSC = 84M/1M − 1 = 83; khi APB1/2 → PCLK1 = 84 MHz → TIM2 = 168 MHz → PSC = 167." },
      { pts: 0.5, text: "Chọn được ≥ 2 cặp (PSC, ARR) có tích (PSC+1)(ARR+1) = 84M/20k = 4200 và ARR+1 ≥ 100." }
    ],
    solution: [
      "Bước 1 — Công thức & thay số cây clock:\nSYSCLK = HSE × N / (M × P) = 8 × 336 / (8 × 2) = 168 MHz\nHCLK = SYSCLK / 1 = 168 MHz\nPCLK1 = 168 / 4 = 42 MHz  |  PCLK2 = 168 / 2 = 84 MHz",
      "Bước 2 — Quy tắc clock Timer: do hệ số chia APB1 (=4 ≠ 1) và APB2 (=2 ≠ 1), clock timer gấp đôi PCLK:\nTIM2 (APB1) = 2 × 42 = 84 MHz  |  TIM1 (APB2) = 2 × 84 = 168 MHz",
      "Bước 3 — PSC cho 1 tick = 1 µs (1 MHz):\nPSC = f_timer / 1 MHz − 1 = 84 − 1 = 83.\nNếu APB1 đổi sang /2 → PCLK1 = 84 MHz → TIM2 = 168 MHz → PSC = 168 − 1 = 167.",
      "Bước 4 — PWM 20 kHz trên TIM3 (TIMCLK = 84 MHz):\n(PSC+1)(ARR+1) = 84.000.000 / 20.000 = 4200.\nCặp 1: PSC = 0, ARR = 4199 (4200 mức duty — độ phân giải cao nhất).\nCặp 2: PSC = 41, ARR = 99 (100 mức duty)."
    ]
  },
  {
    id: "e2",
    week: "w3",
    title: "Tính AMAT & chọn kích thước cache tối ưu",
    prompt: "Một hệ thống nhúng khảo sát 3 cấu hình cache với chi phí miss penalty = 20 chu kỳ:\n- Cache 2 KB: miss rate = 15%, hit cost = 2 chu kỳ\n- Cache 4 KB: miss rate = 6,5%, hit cost = 3 chu kỳ\n- Cache 8 KB: miss rate = 5,565%, hit cost = 4 chu kỳ\n(a) Tính AMAT cho từng cấu hình.\n(b) Nên chọn cấu hình nào? Giải thích kết luận ngược trực giác.",
    rubric: [
      { pts: 0.4, text: "Viết đúng công thức: AMAT = (1 − miss) × hit_cost + miss × miss_cost." },
      { pts: 0.9, text: "Tính đúng cả 3 giá trị: 2 KB = 4,700; 4 KB = 4,105; 8 KB = 4,890 chu kỳ (mỗi giá trị 0,3 đ)." },
      { pts: 0.7, text: "Kết luận chọn 4 KB và giải thích: tăng từ 4 KB → 8 KB làm hit cost tăng nhanh hơn mức giảm miss rate → tồn tại kích thước tối ưu." }
    ],
    solution: [
      "Công thức: AMAT = (1 − miss) × hit_cost + miss × miss_cost",
      "Cache 2 KB: (1 − 0,15) × 2 + 0,15 × 20 = 1,7 + 3,0 = 4,700 chu kỳ.",
      "Cache 4 KB: (1 − 0,065) × 3 + 0,065 × 20 = 2,805 + 1,300 = 4,105 chu kỳ.",
      "Cache 8 KB: (1 − 0,05565) × 4 + 0,05565 × 20 = 3,7774 + 1,1130 = 4,890 chu kỳ.",
      "Nhận xét: Chọn 4 KB. Cache lớn hơn chưa chắc nhanh hơn vì chi phí truy cập hit tăng (+1 chu kỳ) lớn hơn lợi ích giảm miss."
    ]
  },
  {
    id: "e3",
    week: "w3",
    title: "Tách trường địa chỉ Cache & đếm cache miss",
    prompt: "Cho cache ánh xạ trực tiếp (m, S, E, B) = (32, 8, 1, 8).\n(a) Tính số bit index (s), offset (b), tag (t) và tổng dung lượng cache (C).\n(b) Khai báo `int data[16]` (int = 4 byte) bắt đầu tại địa chỉ 0x0. Duyệt tuần tự mảng 1 lần → có bao nhiêu miss?\n(c) Giải thích vì sao dùng dải bit GIỮA làm set index thay vì bit cao.",
    rubric: [
      { pts: 0.8, text: "Tính đúng s = log2(8) = 3, b = log2(8) = 3, t = 32−3−3 = 26, C = 8×1×8 = 64 B." },
      { pts: 0.7, text: "Tính kích thước mảng = 16×4 = 64 B; số block = 64/8 = 8 block → mỗi block miss lần đầu = 8 miss (50% hit rate vì 2 int/block)." },
      { pts: 0.5, text: "Giải thích đúng: bit giữa phân bố các khối liền kề vào các tập khác nhau, giảm lỗi xung đột." }
    ],
    solution: [
      "a) s = log2(8) = 3 bit; b = log2(8) = 3 bit; t = 32 − 3 − 3 = 26 bit; C = S × E × B = 8 × 1 × 8 = 64 byte.",
      "b) Mảng int data[16] chiếm 16 × 4 = 64 byte. Mỗi block chứa B = 8 byte = 2 phần tử int. Tổng cộng 64 / 8 = 8 block liên tiếp. Do duyệt tuần tự 1 lần, phần tử đầu của mỗi block bị miss (compulsory miss), phần tử thứ 2 hit → tổng = 8 miss, 8 hit.",
      "c) Dùng bit giữa làm set index giúp các địa chỉ liền kề (cục bộ không gian) ánh xạ vào các tập khác nhau, giảm xung đột (conflict miss)."
    ]
  },
  {
    id: "e4",
    week: "w4",
    title: "Bố cục bộ nhớ chương trình C, Linker script & quá trình sau RESET",
    prompt: "(a) Trình bày vị trí các section `.isr_vector`, `.text`, `.rodata`, `.data`, `.bss`, `stack`, `heap` trên Flash và SRAM của STM32F407.\n(b) Mô tả trình tự xảy ra ngay sau khi nhấn RESET cho tới khi vào hàm `main()`.\n(c) Nêu ngắn gọn các bước biên dịch mã nguồn C thành file chạy.",
    rubric: [
      { pts: 0.8, text: "Phân loại đúng Flash (.isr_vector, .text, .rodata, bản gốc .data) và SRAM (bản làm việc .data, .bss, heap mọc lên, stack ở đỉnh mọc xuống)." },
      { pts: 0.7, text: "Đúng trình tự RESET: đọc vector [0]=MSP, [1]=Reset_Handler → set SP → SystemInit → copy .data, xoá .bss → __libc_init_array → main; nhắc clock ngoại vi tắt." },
      { pts: 0.5, text: "Đúng chuỗi: Preprocessor → Compiler → Assembler → Linker (dùng .ld) → .elf/.hex/.bin." }
    ],
    solution: [
      "a) Flash (0x0800 0000): .isr_vector, .text, .rodata, và bản gốc .data (_sidata).\nSRAM (0x2000 0000): bản làm việc .data (_sdata→_edata), .bss (_sbss→_ebss, không chiếm Flash), heap mọc lên, stack đặt ở đỉnh SRAM (_estack) mọc xuống.",
      "b) Sau RESET: CPU đọc 2 word đầu tại 0x0000 0000 (alias Flash): [0] = MSP ban đầu, [1] = Reset_Handler → set SP → SystemInit (FPU, reset RCC) → copy .data từ Flash sang SRAM, xoá .bss về 0 → __libc_init_array → main(). Lưu ý: clock ngoại vi TẮT.",
      "c) Biên dịch: Preprocessor → Compiler → Assembler → Linker (kèm linker script STM32F407VETX_FLASH.ld gán section vào vùng nhớ) → file chạy (.elf / .hex / .bin)."
    ]
  },
  {
    id: "e5",
    week: "w7",
    title: "Định luật Amdahl & Định thời đa vi xử lý (Hu)",
    prompt: "(a) Một chương trình có P = 85% song song hoá được. Tính tăng tốc S(N) theo Amdahl với N = 2, 4, 16 và trần khi N → ∞. Muốn đạt 10× với 16 lõi thì P phải bằng bao nhiêu?\n(b) Cho đồ thị ưu tiên: τ1→τ2,τ3; τ2→τ4,τ5; τ3→τ6 (thời gian mọi tác vụ e = 1). Tính mức Hu và lập lịch trên 2 CPU và 3 CPU.",
    rubric: [
      { pts: 0.7, text: "Tính đúng S(2)=1,739; S(4)=2,759; S(16)=4,923; trần = 6,667." },
      { pts: 0.5, text: "Giải đúng phương trình (1−P) + P/16 = 0,1 → P = 0,96 (96%)." },
      { pts: 0.8, text: "Mức Hu: τ1=3; τ2,τ3=2; τ4,τ5,τ6=1. Lập lịch đúng 2 CPU (makespan=4) và 3 CPU (makespan=3)." }
    ],
    solution: [
      "a) S(N) = 1 / [(1 − P) + P/N]\n- N = 2: 1 / (0,15 + 0,425) = 1,739×\n- N = 4: 1 / (0,15 + 0,2125) = 2,759×\n- N = 16: 1 / (0,15 + 0,053125) = 4,923×\n- Trần N→∞: 1 / 0,15 = 6,667×\nMuốn S(16) = 10: (1 − P) + P/16 = 0,1 → 1 − (15/16)P = 0,1 → P = 0,9 × 16 / 15 = 0,96 (96%).",
      "b) Mức Hu (tổng thời gian dài nhất tới lá): level(τ4,τ5,τ6) = 1; level(τ2,τ3) = 2; level(τ1) = 3.\n- 2 CPU: [τ1] → [τ2, τ3] → [τ4, τ5] → [τ6] ⇒ makespan = 4.\n- 3 CPU: [τ1] → [τ2, τ3] → [τ4, τ5, τ6] ⇒ makespan = 3."
    ]
  },
  {
    id: "e6",
    week: "w8",
    title: "Phân xử I²C/CAN & Tính thông lượng UART",
    prompt: "(a) UART 115200 8N1: tính thời gian truyền 1 byte và thông lượng hữu ích. Nếu đổi sang 9600 baud 8E2 thì sao?\n(b) Trên bus I²C, hai master cùng phát START với địa chỉ 7-bit M1 = 0x44 và M2 = 0x4C. Ai thắng, ở bit thứ mấy? Giải thích dựa trên mạch open-drain.\n(c) Trên bus CAN, 3 nút cùng phát ID 0x120, 0x100, 0x1A0. Cho biết thứ tự truyền.",
    rubric: [
      { pts: 0.7, text: "8N1 = 10 bit → 86,8 µs/byte, 11 520 B/s. 8E2 = 12 bit → 1,25 ms/byte, 800 B/s." },
      { pts: 0.8, text: "0x44 = 100 0100, 0x4C = 100 1100 → khác ở bit thứ 4 (từ MSB). M1 phát 0 thắng, M2 phát 1 đọc 0 nên rút lui." },
      { pts: 0.5, text: "CAN: bit trội 0 thắng → thứ tự 0x100 → 0x120 → 0x1A0." }
    ],
    solution: [
      "a) 8N1 = 1 start + 8 data + 1 stop = 10 bit → 10 / 115200 ≈ 86,8 µs/byte → 11 520 byte/s.\n8E2 = 1 + 8 + 1 (parity) + 2 = 12 bit → 12 / 9600 = 1,25 ms/byte → 800 byte/s.",
      "b) Viết nhị phân 7-bit:\nM1 (0x44) = 1 0 0 0 1 0 0\nM2 (0x4C) = 1 0 0 1 1 0 0\nBit khác đầu tiên từ MSB là bit thứ 4. Do bus I²C open-drain + pull-up hoạt động như phép AND, M1 phát 0 kéo đường SDA xuống 0; M2 phát 1 nhưng đọc lại 0 nên biết thua và rút lui. M1 truyền trọn vẹn.",
      "c) CAN cũng phân xử bit trội 0 thắng → ID nhỏ thắng → Thứ tự truyền: 0x100 → 0x120 → 0x1A0."
    ]
  },
  {
    id: "e7",
    week: "w9",
    title: "Thiết kế FSM bộ điều nhiệt Hysteresis & chuyển sang mã C",
    prompt: "Cho bộ điều nhiệt có 2 trạng thái {cooling, heating}, khởi đầu = cooling. Vào: nhiệt độ temp (°C); Ra: heatOn/heatOff.\nĐiều kiện: đang cooling và temp ≤ 18 → chuyển heating (heatOn); đang heating và temp ≥ 22 → chuyển cooling (heatOff).\n(a) Lập bảng chuyển trạng thái đầy đủ (gồm cả guard giữ nguyên).\n(b) Vì sao phải có khoảng hysteresis (18–22 °C)? Nếu đặt cả hai ngưỡng bằng 20 °C thì sao?\n(c) Viết khung code C (enum + switch-case) không dùng HAL_Delay.",
    rubric: [
      { pts: 0.7, text: "Lập đủ 4 dòng chuyển trạng thái (Hiện tại | Guard | Kế tiếp | Action)." },
      { pts: 0.6, text: "Giải thích hysteresis tránh bật/tắt liên tục do nhiễu quanh 20 °C, bảo vệ cơ cấu chấp hành/máy nén." },
      { pts: 0.7, text: "Viết đúng enum, biến trạng thái khởi tạo COOLING, switch-case với if(temp <= 18) / if(temp >= 22)." }
    ],
    solution: [
      "a) Bảng chuyển:\n- cooling | temp ≤ 18 | heating | heatOn\n- cooling | temp > 18 | cooling | —\n- heating | temp ≥ 22 | cooling | heatOff\n- heating | temp < 22 | heating | —",
      "b) Hysteresis tạo vùng trễ 4 °C tránh thiết bị đóng/cắt liên tục (chattering) khi nhiệt độ dao động quanh 20 °C → tăng tuổi thọ relay/máy nén.",
      "c) Mã C:\ntypedef enum { S_COOLING, S_HEATING } State;\nState st = S_COOLING;\nvoid fsm_step(float temp) {\n  switch (st) {\n    case S_COOLING:\n      if (temp <= 18.0f) { heatOn(); st = S_HEATING; }\n      break;\n    case S_HEATING:\n      if (temp >= 22.0f) { heatOff(); st = S_COOLING; }\n      break;\n  }\n}"
    ]
  },
  {
    id: "e8",
    week: "w1",
    title: "ADC, Nyquist & Mạch giao tiếp công suất",
    prompt: "(a) Cho ADC 12-bit, Vref = 3,3 V. Tính LSB; giá trị raw = 1234 tương ứng điện áp nào? Tín hiệu 1 kHz cần tần số lấy mẫu tối thiểu bao nhiêu?\n(b) Vì sao không được nối trực tiếp động cơ DC hoặc relay vào chân GPIO của STM32F407? Nêu giải pháp và tính điện trở hạn dòng tối thiểu cho LED (VDD = 3 V, V_LED = 2 V, I_max = 18 mA).",
    rubric: [
      { pts: 1.0, text: "LSB = 3,3/4096 ≈ 0,806 mV; Vin = 1234×3,3/4096 ≈ 0,994 V; Nyquist f_s ≥ 2 kHz." },
      { pts: 0.6, text: "GPIO chỉ ~25 mA/chân (tổng ~120 mA), tải cảm có back-EMF. Giải pháp: transistor/MOSFET/cầu H/relay, opto cách ly, diode flyback." },
      { pts: 0.4, text: "R_min = (3 − 2) / 0,018 ≈ 55,6 Ω → chọn ≥ 56 Ω (thực tế thường 100 Ω)." }
    ],
    solution: [
      "a) LSB = 3,3 / 4096 ≈ 0,806 mV.\nVin = 1234 × 3,3 / 4096 ≈ 0,994 V.\nTheo Nyquist: f_s ≥ 2 × 1 kHz = 2 kHz.",
      "b) GPIO STM32 chỉ cấp ~25 mA/chân (tổng ~120 mA) ở 3,3 V; tải cảm như động cơ/relay sinh dòng ngược back-EMF phá hỏng MCU.\nGiải pháp: dùng mạch công suất (MOSFET, L298/DRV8833, relay), cách ly quang (opto PC817), diode dập (flyback), nguồn riêng nối mass chung.\nĐiện trở LED: R_min = (3 − 2) / 0,018 ≈ 55,6 Ω → chọn ≥ 56 Ω."
    ]
  }
];

// Phần A — Bổ sung & hiệu chỉnh 52 câu Studocu (A1–A11)
const SUPPLEMENT_A = [
  { id: "A1", ref: "Câu 6", issue: "Chỉ có hình, chưa có lời giải thích", fix: "Sơ đồ tổ chức bộ nhớ & vi xử lý (Von Neumann): CPU nối với bộ nhớ bằng bus dữ liệu và tín hiệu điều khiển. Bộ nhớ nối với khối Vào và khối Ra, nối ra ngoại vi qua bus I/O.", src: "(Tuần 2)" },
  { id: "A2", ref: "Câu 7", issue: "Bảng Timer/Counter hơi rối", fix: "Timer đếm xung clock nội (biết trước tần số → đo thời gian, PWM, trễ). Counter đếm sự kiện/xung ngoài (đếm sản phẩm, encoder). Trên STM32 cùng khối TIM chạy được cả 2 chế độ (Encoder: TIM2/TIM3).", src: "(Tuần 4) [Ngoài slide]" },
  { id: "A3", ref: "Câu 9", issue: "Chỉ liệt kê tên cách giảm interrupt latency", fix: "Giải thích từng biện pháp: ưu tiên ngắt (NVIC 16 mức); không tắt ngắt dài (dùng BASEPRI thay PRIMASK); HW tự đẩy R0–R3, R12, LR, PC, xPSR + tail-chaining; dùng Timer/DMA (jitter ≈ 0); ISR ngắn gọn; đo WCET trên đúng board.", src: "(Tuần 3, 7)" },
  { id: "A4", ref: "Câu 16", issue: "Text ghi nhỏ=8-bit, hình ghi 8/16-bit", fix: "Nhỏ (8/16-bit): 8051, PIC16F8X. Trung bình (16-bit): PIC18, 68HC12. Lớn (32-bit): ARM Cortex-M3/M4, LPC2000. Ý chung: quy mô càng lớn thì bus dữ liệu càng rộng và càng nhiều MCU phối hợp.", src: "(Tuần 1)" },
  { id: "A5", ref: "Câu 17", issue: "Câu hỏi & đáp án lệch nhau (hỏi 'yêu cầu', đáp án là '3 yếu tố kiến trúc')", fix: "Nếu hỏi yêu cầu: (1) Yêu cầu chức năng; (2) Yêu cầu phi chức năng (timing, tin cậy, công suất, giá, an toàn, bảo mật); (3) Yêu cầu ảnh hưởng thiết kế (chi phí PT/SX, sản lượng, mW/MIPS, vòng đời). Module/Component & Connector/Allocation là 3 yếu tố kiến trúc.", src: "(Tuần 1, 2, 9)" },
  { id: "A6", ref: "Câu 24", issue: "'3 trạng thái HĐH nhúng' nhưng đáp án là 3 loại HĐH", fix: "3 LOẠI HĐH nhúng: Sensor-node OS, Smart-card OS, RTOS. 3 TRẠNG THÁI tác vụ trong HĐH: Running (đang chạy), Ready (sẵn sàng), Blocked/Waiting (chờ tài nguyên/sự kiện).", src: "[Ngoài slide]" },
  { id: "A7", ref: "Câu 25", issue: "Thiếu phần điện trở và DTE/DCE của RS-232", fix: "DTE (PC/terminal) – DCE (modem): nối thẳng; DTE–DTE: cáp chéo (null modem). Trở kháng đầu vào RS-232: 3–7 kΩ. Slide Tuần 8: +3…+15 V = 0, −3…−15 V = 1 (điển hình; giới hạn 25 V). Chân MCU là TTL 3,3 V → bắt buộc MAX232.", src: "(Tuần 8) [Ngoài slide]" },
  { id: "A8", ref: "Câu 32", issue: "BẪY LỚN: Mode 2 SPI ghi sai ('cạnh lên')", fix: "CPOL = mức nghỉ SCK; CPHA = 0 lấy mẫu cạnh 1, CPHA = 1 lấy mẫu cạnh 2. Mode 0 (0,0): nghỉ thấp, cạnh LÊN. Mode 1 (0,1): nghỉ thấp, cạnh XUỐNG. Mode 2 (1,0): nghỉ cao, cạnh XUỐNG (Studocu ghi lên là SAI). Mode 3 (1,1): nghỉ cao, cạnh LÊN.", src: "(Tuần 8)" },
  { id: "A9", ref: "Câu 33", issue: "Ví dụ 'cứ 10 s' của USB Interrupt transfer có lẽ là 10 ms", fix: "Interrupt transfer truyền định kỳ lượng nhỏ (chuột, bàn phím); chu kỳ hỏi của host tính theo ms (vd 10 ms). Bulk ≈ TCP; Isochronous ≈ UDP. STM32F407: USB OTG FS (PA11/PA12, 12 Mb/s).", src: "(Tuần 8) [Ngoài slide]" },
  { id: "A10", ref: "Câu 35, 38", issue: "Turing Machine / Lambda Calculus không phải mô hình RT; ưu điểm DFG nghiêng về DFD", fix: "Mô hình nhúng (Tuần 9): Actor (liên tục), FSM (rời rạc), Modal model (lai). DFG trong nhúng thể hiện rõ phụ thuộc dữ liệu để tìm phần chạy song song (vd piSquared và piCubed độc lập).", src: "(Tuần 7, 9)" },
  { id: "A11", ref: "Câu 49, 50, 51", issue: "TCB còn dang dở; thiếu cách khắc phục priority inversion & deadlock", fix: "TCB thêm: ngữ cảnh thanh ghi, con trỏ TCB kế, timeout. Priority inversion → Priority Inheritance / Priority Ceiling [Ngoài slide]. Deadlock (4 điều kiện: loại trừ tương hỗ, giữ và chờ, không trưng dụng, chờ vòng) → lấy khoá theo thứ tự nhất quán. Đa lõi: volatile không đủ, cần LDREX/STREX + DMB.", src: "(Tuần 7) [Ngoài slide]" }
];

// Phần B — Toàn bộ 31 câu hỏi mới (53–83)
const SUPPLEMENT_B = [
  { id: 53, cat: "Kiến trúc & CPU", q: "So sánh Von Neumann, Harvard và Harvard sửa đổi. Cortex-M4 thuộc loại nào?", a: "Von Neumann: chung bộ nhớ và 1 bus → nghẽn cổ chai. Harvard: tách hẳn bộ nhớ lệnh/dữ liệu, 2 bus riêng. Harvard sửa đổi: tách bus nhưng chung 1 không gian địa chỉ, qua ma trận bus có arbiter. Cortex-M4 (STM32F407) = Harvard sửa đổi (I-bus, D-bus, S-bus, chung 4 GB; AHB matrix 8×7).", src: "(Tuần 2, 4)" },
  { id: 54, cat: "Kiến trúc & CPU", q: "Cho HSE = 8 MHz, PLLM = 8, PLLN = 336, PLLP = 2, AHB /1, APB1 /4, APB2 /2. Tính SYSCLK, HCLK, PCLK1, PCLK2, clock TIM2 và TIM1.", a: "SYSCLK = 8×336/(8×2) = 168 MHz; HCLK = 168 MHz; PCLK1 = 42 MHz; PCLK2 = 84 MHz. Hệ số chia APB ≠ 1 → timer = 2×PCLK ⇒ TIM2 (APB1) = 84 MHz, TIM1 (APB2) = 168 MHz. ADCCLK ≤ 36 MHz (chia ≥ 4 từ 84 MHz). PLL48CK = 48 MHz (PLLQ=7).", src: "(Tuần 2)" },
  { id: 55, cat: "Kiến trúc & CPU", q: "TIM2 đếm 1 tick = 1 µs thì PSC bằng bao nhiêu? Tính PWM 1 kHz, duty 25% trên TIM3.", a: "TIM2: PSC = 84 MHz / 1 MHz − 1 = 83 (nếu APB1/2 → 168 MHz → PSC = 167). TIM3 (APB1, 84 MHz): PSC = 83, ARR = 999, CCR = 250 ⇒ f = 84M/(84×1000) = 1 kHz, duty = 250/1000 = 25%.", src: "(Tuần 2, 4)" },
  { id: 56, cat: "Kiến trúc & CPU", q: "Pipeline là gì? Cortex-M4 có mấy tầng? Nêu hazard và cách xử lý.", a: "Tăng throughput, không giảm latency 1 lệnh. Cortex-M4: 3 tầng Fetch–Decode–Execute (đọc PC = lệnh hiện tại + 4). Hazard dữ liệu & điều khiển (flush). Xử lý: bubble/no-op, interlock, forwarding, out-of-order, branch prediction → làm timing khó đoán WCET.", src: "(Tuần 3)" },
  { id: 57, cat: "Kiến trúc & CPU", q: "Nêu 4 hình thức song song mức lệnh (ILP).", a: "CISC (gộp nhiều thao tác, vd MAC), Subword/SIMD (chia ALU rộng thành làn hẹp), Superscalar (HW tự phát nhiều lệnh/chu kỳ, khó đoán WCET), VLIW (lệnh dài chỉ rõ từng đơn vị, timing dự đoán được). Nhúng ưu tiên VLIW hơn superscalar.", src: "(Tuần 3)" },
  { id: 58, cat: "Kiến trúc & CPU", q: "Một bộ xử lý được gọi là DSP khi nào? Cortex-M4F có hỗ trợ DSP không?", a: "Phải thực hiện 1 tap FIR trong 1 chu kỳ lệnh (nhân + cộng accumulator + tăng 2 con trỏ/bộ đệm tròn). Đặc trưng: Harvard, MAC phần cứng, fixed-point 16–24 bit, accumulator 40–56 bit. Cortex-M4F có lệnh DSP/SIMD (SMLAD, UADD8, QADD16) + FPU (CMSIS-DSP).", src: "(Tuần 2, 3)" },
  { id: 59, cat: "Nhập xuất & GPIO", q: "So sánh I/O instruction và memory-mapped I/O. Vì sao phải dùng `volatile`?", a: "I/O instruction: lệnh riêng (x86 IN/OUT), không gian I/O tách biệt. Memory-mapped: ngoại vi là ô nhớ ở địa chỉ cố định (LDR/STR); mọi ngoại vi STM32 là memory-mapped (vd ODR GPIOA = 0x4002 0014). volatile cấm compiler tối ưu bỏ lệnh đọc, nhưng KHÔNG đủ đồng bộ đa lõi.", src: "(Tuần 3, 4)" },
  { id: 60, cat: "Nhập xuất & GPIO", q: "So sánh polling và interrupt. Mô tả trình tự một lần ngắt trên Cortex-M4.", a: "Polling: đơn giản, dễ phân tích timing, tốn CPU/điện. Interrupt: phản ứng nhanh, CPU ngủ được (__WFI()), nhưng phức tạp. Trình tự: (1) ngoại vi gửi IRQ tới NVIC → (2) CPU tự đẩy R0–R3, R12, LR, PC, xPSR, nạp EXC_RETURN vào LR → (3) chạy ISR, xoá cờ ngắt → (4) khôi phục tự động (tail-chaining). NVIC: 82 nguồn + 16 ngoại lệ, 16 mức.", src: "(Tuần 3)" },
  { id: 61, cat: "Nhập xuất & GPIO", q: "Phân biệt push-pull và open-drain. Vì sao I²C bắt buộc dùng open-drain?", a: "Push-pull: chủ động cả 2 mức, không được nối chung output (ngắn mạch). Open-drain: chỉ kéo xuống 0, mức cao nhờ pull-up → wired-AND an toàn. I²C dùng open-drain + pull-up 4,7 kΩ để đa master không xung đột điện và phân xử được.", src: "(Tuần 4, 8)" },
  { id: 62, cat: "Nhập xuất & GPIO", q: "Nút K0 (PE4), K_UP (PA0) cần cấu hình pull gì? Vì sao phải debounce?", a: "K0 nối GND → pull-up, nhấn = 0. K_UP nối 3V3 → pull-down, nhấn = 1. LED D2/D3 (PA6/PA7) active-low (ghi 0 sáng). Tiếp điểm cơ khí dội 5–20 ms → debounce 10–20 ms (delay hoặc FSM).", src: "(Tuần 4, 9)" },
  { id: 63, cat: "Nhập xuất & GPIO", q: "Đọc ghi GPIO: ODR và BSRR khác nhau thế nào?", a: "ODR: đọc/ghi, cần đọc–sửa–ghi nên KHÔNG nguyên tử. BSRR: bit n = set, bit n+16 = reset; nguyên tử, an toàn khi cả ISR và main cùng điều khiển chân. Nhớ bật clock RCC->AHB1ENR trước.", src: "(Tuần 1, 4)" },
  { id: 64, cat: "Bộ nhớ & Cache", q: "So sánh SRAM, DRAM, NOR Flash, NAND Flash.", a: "SRAM: 6T/bit, nhanh nhất, đắt, không refresh. DRAM: 1T1C/bit, rẻ, mật độ cao, phải refresh (~64 ms) → khó WCET (khả biến hơn SRAM). NOR: đọc byte (XIP), < 10^6 lần ghi (Flash MCU). NAND: theo khối, rẻ nhất, < 10^7 lần (SD/USB). STM32F407 toàn bộ RAM là SRAM.", src: "(Tuần 4)" },
  { id: 65, cat: "Bộ nhớ & Cache", q: "Nêu các vùng nhớ chính của STM32F407 và địa chỉ bắt đầu.", a: "Code alias 0x0000 0000 · Flash 0x0800 0000 (512 KB) · CCM RAM 0x1000 0000 (64 KB, DMA không vào được) · System memory 0x1FFF 0000 · SRAM 0x2000 0000 (112+16 KB) · Peripheral 0x4000 0000 · FSMC 0x6000 0000 · Private 0xE000 0000.", src: "(Tuần 1, 4)" },
  { id: 66, cat: "Bộ nhớ & Cache", q: "Chương trình C được đặt vào Flash/SRAM như thế nào? Điều gì xảy ra sau RESET?", a: ".isr_vector, .text, .rodata ở Flash; .data có 2 bản (Flash + SRAM); .bss không chiếm Flash (xoá 0). Stack ở đỉnh SRAM mọc xuống, heap mọc lên. Sau reset: [0]=MSP, [1]=Reset_Handler → SystemInit → copy .data, xoá .bss → main(). Biên dịch: preprocessor → compiler → assembler → linker (.ld).", src: "(Tuần 1, 4)" },
  { id: 67, cat: "Bộ nhớ & Cache", q: "Cache hit, miss và nguyên lý cục bộ. Cho (32, 8, 1, 8), xác định s, b, t, C.", a: "Hiệu quả nhờ cục bộ thời gian và cục bộ không gian. C = S×E×B; s = log2 S; b = log2 B; t = m − s − b. Với (32, 8, 1, 8): s = 3, b = 3, t = 26, C = 64 B.", src: "(Tuần 3)" },
  { id: 68, cat: "Bộ nhớ & Cache", q: "So sánh direct-mapped, fully associative, set-associative.", a: "Direct (E=1): 1 comparator, xung đột nhiều nhất, rẻ nhất, không cần thay thế. Fully associative: comparator = số dòng, không xung đột, đắt nhất (TLB). Set-associative: E comparator, cân bằng, thay thế Random/LRU/FIFO. Dùng bit giữa làm set index.", src: "(Tuần 3)" },
  { id: 69, cat: "Bộ nhớ & Cache", q: "So sánh write-through và write-back. Dirty bit để làm gì?", a: "Write-through: ghi bộ nhớ chính mỗi lần ghi, luôn nhất quán nhưng CPU chờ (write buffer). Write-back: chỉ ghi khi block bẩn bị thay thế; dirty bit đánh dấu block đã sửa → tiết kiệm băng thông nhưng bộ nhớ chính có thể cũ (rủi ro DMA/đa lõi).", src: "(Tuần 3)" },
  { id: 70, cat: "Bộ nhớ & Cache", q: "Tính AMAT: 2 KB (15%, hit 2), 4 KB (6,5%, hit 3), 8 KB (5,565%, hit 4), miss cost = 20. Chọn cấu hình nào?", a: "2 KB: 0,85×2 + 0,15×20 = 4,700. 4 KB: 0,935×3 + 0,065×20 = 4,105. 8 KB: 0,94435×4 + 0,05565×20 = 4,890. Chọn 4 KB (tồn tại kích thước tối ưu).", src: "(Tuần 3)" },
  { id: 71, cat: "Bộ nhớ & Cache", q: "STM32F407 có data cache không? ART Accelerator là gì? Vì sao đặt Flash latency trước khi tăng clock?", a: "Không có data cache. ART = prefetch + cache lệnh 64×128 bit (+ cache hằng số nhỏ) che 5 WS của Flash ở 168 MHz. Phải đặt FLASH_LATENCY_5 trước khi tăng SYSCLK, nếu sai chip đọc sai lệnh và treo.", src: "(Tuần 3)" },
  { id: 72, cat: "Bộ nhớ & Cache", q: "DMA là gì? Lợi ích và hạn chế?", a: "Master độc lập trên AHB matrix, chuyển ngoại vi ↔ bộ nhớ không cần CPU (2 DMA × 8 stream × 8 channel). Lợi ích: CPU rảnh, Timer+ADC+DMA cho jitter ≈ 0. Hạn chế: tranh chấp bus với CPU → khó timing; không vào được CCM RAM.", src: "(Tuần 4, 7)" },
  { id: 73, cat: "Tín hiệu & Giao tiếp", q: "ADC 12-bit, Vref = 3,3 V: tính LSB; đọc 1234 → điện áp?; tín hiệu 1 kHz cần f_s tối thiểu?", a: "LSB = 3,3/4096 ≈ 0,806 mV. Vin = 1234×3,3/4096 ≈ 0,994 V. Nyquist: f_s ≥ 2 kHz. Sai số lượng tử max ±½ LSB.", src: "(Tuần 1)" },
  { id: 74, cat: "Tín hiệu & Giao tiếp", q: "Tại sao không nối động cơ/relay trực tiếp vào GPIO? Giải pháp?", a: "GPIO chỉ ~25 mA/chân (tổng ~120 mA), tải cảm sinh back-EMF phá MCU. Giải pháp: mạch công suất (MOSFET, L298/DRV8833, relay), cách ly (opto PC817), diode flyback, nguồn riêng + mass chung.", src: "(Tuần 1, 4)" },
  { id: 75, cat: "Tín hiệu & Giao tiếp", q: "UART 115200 8N1: thời gian 1 byte và thông lượng hữu ích? Nếu 9600 8E2?", a: "8N1 = 10 bit → 10/115200 ≈ 86,8 µs/byte → 11 520 B/s. 8E2 = 12 bit → 12/9600 = 1,25 ms/byte → 800 B/s. Sai baud < 2–3%.", src: "(Tuần 8)" },
  { id: 76, cat: "Tín hiệu & Giao tiếp", q: "So sánh UART, SPI, I²C, CAN.", a: "UART: 2 dây, không đồng bộ, điểm–điểm. SPI: 4 dây, tới 42 Mb/s, full-duplex, 1 master nhiều slave, CS=0. I²C: 2 dây open-drain, 100k/400k/1M, đa master, địa chỉ + ACK. CAN: 2 dây vi sai, tới 1 Mb/s, phân xử theo ID.", src: "(Tuần 8)" },
  { id: 77, cat: "Tín hiệu & Giao tiếp", q: "I²C: 0x2A vs 0x28 ai thắng? CAN: 0x120, 0x100, 0x1A0 thứ tự truyền?", a: "I²C: 0x2A (010 1010) vs 0x28 (010 1000) khác bit 6 → 0x28 thắng (địa chỉ nhỏ thắng). CAN: bit trội 0 thắng → thứ tự 0x100 → 0x120 → 0x1A0.", src: "(Tuần 8)" },
  { id: 78, cat: "Tín hiệu & Giao tiếp", q: "Nêu 7 lớp OSI, cho ví dụ nhúng. UART/SPI/I²C/CAN ở lớp nào?", a: "1 Vật lý (RS-232/485, PHY) · 2 Liên kết (MAC, CAN, I²C) · 3 Mạng (IP, 6LoWPAN) · 4 Giao vận (TCP/UDP) · 5 Phiên (MQTT keep-alive) · 6 Trình diễn (JSON, TLS) · 7 Ứng dụng (MQTT, CoAP, HTTP). UART/SPI/I²C/CAN ở lớp 1–2.", src: "(Tuần 8)" },
  { id: 79, cat: "Real-time & Thiết kế", q: "Phân biệt hard và soft real-time. Vì sao WCET quan trọng hơn average-case?", a: "Hard: trễ deadline = sai/hỏng (túi khí, ABS). Soft: giảm chất lượng (video, UI). Hard RT cần predictability → phải đảm bảo trường hợp xấu nhất (WCET), ưu tiên scratchpad hơn cache, VLIW hơn superscalar.", src: "(Tuần 1, 3, 4)" },
  { id: 80, cat: "Real-time & Thiết kế", q: "Tính tăng tốc Amdahl: P = 90%, N = 8 và N = 16; trần tăng tốc?", a: "N = 8: 1/(0,1 + 0,1125) ≈ 4,7×. N = 16: 1/(0,1 + 0,05625) = 6,4×. Trần (N→∞) = 1/0,1 = 10×.", src: "(Tuần 7)" },
  { id: 81, cat: "Real-time & Thiết kế", q: "Đồng thời khác song song thế nào? Spinlock LDREX/STREX hoạt động ra sao?", a: "Đồng thời = logic (đan xen 1 CPU); Song song = vật lý (nhiều phần cứng). Spinlock: lặp __LDREXW==0 → __STREXW(1,lock), lặp nếu trả 1 (0 = thành công); xong gọi __DMB(). MESI: M, E, S, I.", src: "(Tuần 7)" },
  { id: 82, cat: "Real-time & Thiết kế", q: "So sánh waterfall, spiral, successive refinement, V-model, agile. Chọn mô hình nào cho đồ án?", a: "Waterfall: 1 lần, sai yêu cầu hỏng hết. Spiral: nhiều vòng (req–build–test). Successive refinement: nguyên mẫu thô rồi tinh chỉnh (rất hợp đồ án). V-model: truy vết, ISO 26262/IEC 62304. Agile: sprint 2–4 tuần. Bảo trì chiếm 60–80% chi phí.", src: "(Tuần 9)" },
  { id: 83, cat: "Real-time & Thiết kế", q: "FSM là gì? Phân biệt Mealy/Moore. Chuyển FSM sang C thế nào?", a: "FSM = (States, Inputs, Outputs, update, initialState). Mealy: ra phụ thuộc trạng thái + vào; Moore: chỉ phụ thuộc trạng thái. Sang C: enum + switch-case, dùng HAL_GetTick() (không dùng HAL_Delay). Hysteresis 18/22 °C bảo vệ máy nén.", src: "(Tuần 9)" }
];

// 32 Flashcards ôn nhanh (active recall)
const FLASHCARDS = [
  { id: 1, cat: "STM32F407", front: "Giải mã mã chip STM32F407VET6", back: "V = 100 chân · E = 512 KB Flash · T = LQFP (0,5 mm) · 6 = −40…85 °C. Thuộc ULSI (>1M transistor). (Tuần 2)" },
  { id: 2, cat: "STM32F407", front: "Kiến trúc lõi Cortex-M4 trên STM32F407 là gì? Có mấy bus?", back: "Harvard sửa đổi: 3 bus lõi (I-bus, D-bus, S-bus) chung không gian địa chỉ 4 GB. Ma trận AHB 8 master × 7 slave. (Tuần 2)" },
  { id: 3, cat: "Clock & Timer", front: "Quy tắc vàng tính clock Timer trên STM32F407", back: "Nếu hệ số chia APB ≠ 1 thì clock timer = 2 × PCLK.\nAPB1 = 42 MHz → TIM APB1 = 84 MHz.\nAPB2 = 84 MHz → TIM APB2 = 168 MHz. (Tuần 2, 4)" },
  { id: 4, cat: "Clock & Timer", front: "Công thức SYSCLK, PSC và PWM trên STM32", back: "SYSCLK = HSE × N / (M × P) = 168 MHz.\nPSC = f_timer / f_mong_muốn − 1.\nf_PWM = TIMCLK / ((PSC+1)(ARR+1)); duty = CCR/(ARR+1). (Tuần 2, 4)" },
  { id: 5, cat: "Clock & Timer", front: "ADCCLK tối đa trên STM32F407 & cách chọn prescaler", back: "ADCCLK ≤ 36 MHz. Từ PCLK2 = 84 MHz, phải chọn chia ≥ 4 (84/4 = 21 MHz). (Tuần 1, 2)" },
  { id: 6, cat: "STM32F407", front: "Thứ tự bắt buộc với FLASH_LATENCY_5 khi tăng clock lên 168 MHz", back: "Tăng Flash latency TRƯỚC khi tăng SYSCLK (nếu sai chip treo ngay). Giảm latency SAU khi giảm clock. (Tuần 2, 3)" },
  { id: 7, cat: "STM32F407", front: "Xung đột chân quan trọng giữa I2C1 và NRF24L01 trên board Black", back: "PB6/PB7 vừa là I2C1 (SCL/SDA — MPU6050 @ 0x68) vừa là CE/CSN của NRF24L01! Không dùng đồng thời nếu không đổi chân. (Tuần 8)" },
  { id: 8, cat: "STM32F407", front: "Trạng thái LED D2/D3 và các nút K0, K1, K_UP trên board Black", back: "LED D2 (PA6), D3 (PA7): active-low (ghi 0 sáng).\nK0 (PE4), K1 (PE3): pull-up, nhấn = 0.\nK_UP (PA0): pull-down, nhấn = 1. (Tuần 4)" },
  { id: 9, cat: "STM32F407", front: "Vì sao không đặt buffer DMA trong CCM RAM (64 KB)?", back: "CCM RAM (0x1000 0000) chỉ nối vào D-bus của CPU → DMA không truy cập được! Buffer DMA phải đặt ở SRAM thường (0x2000 0000). (Tuần 2, 4, 7)" },
  { id: 10, cat: "Bộ nhớ & Cache", front: "Địa chỉ bắt đầu của Flash, CCM, SRAM, Peripheral, Private trên STM32F407", back: "Flash: 0x0800 0000 (512 KB)\nCCM: 0x1000 0000 (64 KB)\nSRAM: 0x2000 0000 (112+16 KB)\nPeripheral: 0x4000 0000 (GPIOA ODR: 0x4002 0014)\nPrivate (SysTick/NVIC): 0xE000 0000. (Tuần 4)" },
  { id: 11, cat: "Bộ nhớ & Cache", front: "Vị trí 2 word đầu bảng vector sau RESET", back: "[0] = MSP ban đầu (_estack)\n[1] = Reset_Handler.\nReset_Handler → SystemInit → copy .data Flash→SRAM, xoá .bss → __libc_init_array → main. (Tuần 1, 4)" },
  { id: 12, cat: "Bộ nhớ & Cache", front: "Công thức tách trường địa chỉ Cache (m, S, E, B)", back: "C = S × E × B\ns = log2(S)  |  b = log2(B)  |  t = m − s − b.\nDùng bit GIỮA làm set index để giảm xung đột. (Tuần 3)" },
  { id: 13, cat: "Bộ nhớ & Cache", front: "Công thức AMAT & kết luận ngược trực giác ở Tuần 3", back: "AMAT = (1 − miss) × hit_cost + miss × miss_cost.\nCache lớn hơn chưa chắc tốt hơn vì chi phí hit tăng nhanh hơn mức giảm miss → có kích thước tối ưu (vd 4 KB tốt hơn 8 KB). (Tuần 3)" },
  { id: 14, cat: "Bộ nhớ & Cache", front: "ART Accelerator trên STM32F407 gồm những gì?", back: "Prefetch + cache lệnh 64 dòng × 128 bit + cache dữ liệu hằng số nhỏ. Che 5 WS Flash ở 168 MHz. F407 KHÔNG có data cache như Cortex-A. (Tuần 3)" },
  { id: 15, cat: "Bộ nhớ & Cache", front: "SRAM vs DRAM vs NOR vs NAND", back: "SRAM: 6T/bit, nhanh nhất, không refresh.\nDRAM: 1T1C/bit, refresh ~64 ms, khó WCET.\nNOR: XIP theo byte, <10^6 (Flash MCU).\nNAND: theo khối, rẻ nhất, <10^7 (SD/USB). (Tuần 4)" },
  { id: 16, cat: "Bộ nhớ & Cache", front: "Khác biệt giữa Write-through và Write-back", back: "Write-through: ghi RAM mỗi lần ghi cache (nhất quán, cần write buffer).\nWrite-back: chỉ ghi khi block dirty bị thay (tiết kiệm băng thông nhưng rủi ro với DMA/đa lõi). (Tuần 3)" },
  { id: 17, cat: "CPU & Ngắt", front: "Cortex-M4 tự đẩy thanh ghi nào khi vào ngắt? Đọc PC bằng gì?", back: "Tự đẩy: R0–R3, R12, LR, PC, xPSR (có tail-chaining).\nĐọc PC = địa chỉ lệnh hiện tại + 4. NVIC: 82 nguồn + 16 ngoại lệ, 16 mức ưu tiên. (Tuần 3)" },
  { id: 18, cat: "CPU & Ngắt", front: "BSRR vs ODR khác nhau thế nào?", back: "ODR: đọc–sửa–ghi → KHÔNG nguyên tử.\nBSRR: bit n = set, bit n+16 = reset → NGUYÊN TỬ, an toàn khi dùng chung giữa ISR và main. (Tuần 1, 4)" },
  { id: 19, cat: "CPU & Ngắt", front: "Điều kiện gọi một bộ xử lý là DSP", back: "Thực hiện 1 tap FIR trong 1 chu kỳ lệnh (MAC + tăng 2 con trỏ / bộ đệm tròn). Cortex-M4F có lệnh DSP/SIMD: SMLAD, UADD8, QADD16. (Tuần 3)" },
  { id: 20, cat: "CPU & Ngắt", front: "Vì sao `volatile` bắt buộc cho thanh ghi I/O nhưng KHÔNG ĐỦ cho đa lõi?", back: "volatile ngăn compiler tối ưu bỏ lệnh đọc/ghi I/O. Trên đa lõi nó KHÔNG tạo tính nguyên tử và KHÔNG có memory barrier (cần LDREX/STREX + DMB). (Tuần 3, 7)" },
  { id: 21, cat: "Đa lõi & MESI", front: "Công thức định luật Amdahl & trần tăng tốc", back: "S(N) = 1 / [(1 − P) + P / N].\nTrần (N→∞): S_max = 1 / (1 − P). Phần tuần tự quyết định trần. (Tuần 7)" },
  { id: 22, cat: "Đa lõi & MESI", front: "Crossbar vs Omega về số lượng chuyển mạch", back: "Crossbar: n² điểm giao (non-blocking).\nOmega: (n / 2) × log2(n) chuyển mạch 2×2 (có thể blocking). (Tuần 7)" },
  { id: 23, cat: "Đa lõi & MESI", front: "4 trạng thái giao thức đồng nhất cache MESI", back: "M (Modified: bẩn, độc quyền) · E (Exclusive: sạch, độc quyền) · S (Shared: sạch, nhiều bản sao) · I (Invalid: không hợp lệ). (Tuần 7)" },
  { id: 24, cat: "Đa lõi & MESI", front: "Giá trị trả về của __STREXW trong spinlock ARM", back: "0 = THÀNH CÔNG, 1 = THẤT BẠI (phải lặp lại cả chu trình LDREX/STREX). Kèm __DMB() để bảo đảm thứ tự truy cập bộ nhớ. (Tuần 7)" },
  { id: 25, cat: "Đa lõi & MESI", front: "Bất thường Richard (Graham) là gì?", back: "Định thời đa xử lý KHÔNG đơn điệu: gốc 3 CPU = 12 → giảm mọi thời gian 1 đv = 13 → thêm CPU thứ 4 = 15 → bỏ ràng buộc = 16. (Tuần 7)" },
  { id: 26, cat: "Giao tiếp", front: "4 Mode SPI (đã sửa lỗi Mode 2 ở Studocu)", back: "Mode 0 (0,0): nghỉ thấp, cạnh LÊN.\nMode 1 (0,1): nghỉ thấp, cạnh XUỐNG.\nMode 2 (1,0): nghỉ cao, cạnh XUỐNG.\nMode 3 (1,1): nghỉ cao, cạnh LÊN. (Tuần 8, A8)" },
  { id: 27, cat: "Giao tiếp", front: "Quy tắc phân xử của I²C và CAN", back: "Cả hai đều dùng bit trội 0 thắng (wired-AND) → I²C: địa chỉ nhỏ thắng; CAN: ID nhỏ thắng. Phân xử không phá huỷ. (Tuần 8)" },
  { id: 28, cat: "Giao tiếp", front: "Mức điện áp RS-232 vs chân MCU STM32", back: "RS-232: +3…+15 V = mức 0, −3…−15 V = mức 1 (đảo, lưỡng cực). MCU: TTL 3,3 V → bắt buộc dùng MAX232. (Tuần 8, A7)" },
  { id: 29, cat: "Giao tiếp", front: "MQTT vs CoAP khác nhau thế nào?", back: "MQTT: publish/subscribe qua broker, chạy TCP, header 2 byte, QoS 0/1/2.\nCoAP: request/response REST, chạy UDP, gói rất nhỏ, hợp 6LoWPAN. (Tuần 8)" },
  { id: 30, cat: "Thiết kế & FSM", front: "So sánh Waterfall, Spiral, V-model", back: "Waterfall: xây 1 lần, sai yêu cầu hỏng hết.\nSpiral: nhiều vòng (req–build–test), giảm rủi ro sớm.\nV-model: truy vết thiết kế ↔ test, ISO 26262 / IEC 62304. (Tuần 9)" },
  { id: 31, cat: "Thiết kế & FSM", front: "Phân biệt Mealy và Moore FSM", back: "Mealy: đầu ra phụ thuộc trạng thái + đầu vào (trên cung).\nMoore: đầu ra chỉ phụ thuộc trạng thái (an toàn hơn cho HW). (Tuần 9)" },
  { id: 32, cat: "Ngoài slide*", front: "4 điều kiện Deadlock & cách khắc phục Priority Inversion [Ngoài slide]", back: "Deadlock: Mutual exclusion, Hold & wait, No preemption, Circular wait → tránh bằng thứ tự lấy khoá nhất quán.\nPriority inversion → Priority Inheritance / Priority Ceiling. [Ngoài slide]" }
];

// Bẫy trắc nghiệm (Section 7) & Điểm không nhất quán trong tài liệu (Section 10)
const TRAPS_DATA = [
  {
    group: "Kiến trúc & Clock",
    items: [
      "Cortex-M4 = Harvard sửa đổi (3 bus I/D/S, chung 1 không gian 4 GB); 8051 = Von Neumann; AVR/PIC/TMS320 = Harvard.",
      "CPU 8/16/32-bit nói về độ rộng bus DỮ LIỆU (không phải bus địa chỉ).",
      "Timer clock = 2 × PCLK khi hệ số chia APB ≠ 1 (TIM APB1 = 84 MHz, TIM APB2 = 168 MHz).",
      "Sau RESET, clock ngoại vi TẮT; ghi khi chưa bật clock bị bỏ qua mà không báo lỗi.",
      "Tăng Flash latency TRƯỚC khi tăng SYSCLK; giảm latency SAU khi giảm clock.",
      "CCM RAM: chỉ CPU (D-bus), 0 WS, DMA KHÔNG truy cập được.",
      "Đọc thanh ghi PC trên Cortex-M = lệnh hiện tại + 4.",
      "Ngắt: CPU tự đẩy R0–R3, R12, LR, PC, xPSR; LR nhận EXC_RETURN."
    ]
  },
  {
    group: "Bộ nhớ & Cache",
    items: [
      "DRAM 'khả biến hơn' SRAM vì mất dữ liệu ngay cả khi còn nguồn nếu không refresh (~64 ms).",
      "NOR = đọc theo byte, XIP, < 10^6 lần ghi (Flash MCU). NAND = theo khối, rẻ nhất, < 10^7 lần (SD/USB).",
      "Stack ở đỉnh SRAM mọc xuống; heap mọc lên; .data có 2 bản (Flash + SRAM); .bss không chiếm Flash.",
      "Cache lớn hơn chưa chắc nhanh hơn (hit cost tăng nhanh hơn giảm miss).",
      "Write-back + dirty bit có rủi ro dữ liệu cũ với DMA và đa lõi.",
      "STM32F407 KHÔNG có data cache; chỉ có ART Accelerator (lệnh 64×128 bit + prefetch)."
    ]
  },
  {
    group: "Giao tiếp & Điện – GPIO",
    items: [
      "SPI Mode 2 (CPOL=1, CPHA=0): lấy mẫu cạnh XUỐNG (Studocu cũ ghi 'lên' là SAI).",
      "UART trên chân MCU là TTL 3,3 V, KHÔNG phải RS-232 (nối thẳng COM hỏng chip).",
      "I²C bắt buộc open-drain + pull-up 4,7 kΩ; bit R/W: 1 = đọc, 0 = ghi; địa chỉ nhỏ thắng.",
      "CAN không có địa chỉ đích; bit trội 0 thắng → ID nhỏ thắng.",
      "MQTT = TCP (pub/sub, broker); CoAP = UDP (REST).",
      "LED D2/D3 active-low (ghi 0 sáng); K0/K1 pull-up (nhấn = 0); K_UP pull-down (nhấn = 1).",
      "BSRR nguyên tử, ODR không; volatile bắt buộc cho I/O nhưng không đủ cho đa lõi."
    ]
  },
  {
    group: "Real-time & Thiết kế",
    items: [
      "Hard RT: WCET > average-case; ưa VLIW > superscalar, scratchpad > cache, polling dễ phân tích hơn interrupt.",
      "Pipeline tăng throughput, KHÔNG làm 1 lệnh chạy nhanh hơn.",
      "DSP = thực hiện 1 tap FIR / 1 chu kỳ (MAC).",
      "Test (phát hiện sự tồn tại lỗi) ≠ Debug (tìm nguyên nhân/vị trí).",
      "Bảo trì chiếm 60–80% chi phí vòng đời phần mềm; OTA phải thiết kế bootloader từ đầu."
    ]
  }
];

const INCONSISTENCIES_DATA = [
  "Giữa kỳ: Tuần 0 nói không có bài thi giữa kỳ viết (15% = đồ án, báo cáo tuần 10), nhưng slide Tuần 7 nhắc 'bài kiểm tra giữa kỳ'. Cần hỏi giảng viên/lớp.",
  "SRAM: Tuần 0 ghi '128 KB + 64 KB CCM', Tuần 1/4 ghi '112 KB + 16 KB + 64 KB CCM' (128 = 112 + 16) — cùng một thông số.",
  "DMA1/DMA2: Tuần 4 ghi DMA1 phục vụ APB1/APB2, DMA2 thêm memory-to-memory & ADC/SPI1/USART1. Nên đối chiếu RM0090 nếu hỏi sâu.",
  "AMAT: ví dụ slide Tuần 3 dùng miss cost = 20 chu kỳ; bài tập Tuần 3 dùng miss cost = 25 — luôn đọc kỹ đề!",
  "Xung đột chân: PB6/PB7 vừa là I2C1 (SCL/SDA) vừa là CE/CSN của NRF24L01 — không dùng đồng thời nếu không đổi chân.",
  "Code mẫu trong slide (vòng for trễ, HAL_Delay) chỉ để minh hoạ; khi thiết kế FSM/thực tế ưu tiên HAL_GetTick() không chặn.",
  "Các đáp án số ở mục 6/8 agent.md do người tổng hợp tính lại từ công thức trong slide; ưu tiên đáp án giảng viên nếu có sai khác."
];
