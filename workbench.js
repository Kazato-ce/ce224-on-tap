// Bàn ráp mạch CE224 — module tương tác 3D + kéo thả linh kiện + mô phỏng
// Được đồng bộ giao diện với web ôn tập CE224 (namespace riêng, không xung đột app.js)

(function () {
  let wbS = null;
  let wbJump = null;
  let wbTick = null;
  let wbRenderer = null;
  let wbCam = null;
  let wbWorld = null;
  let wbScene = null;
  let wbRot = 0.5;
  let wbPick = "";
  let wbActiveIdx = -1; // -1 = Quy chuẩn 6 bước, 0..5 = 6 bài ráp mạch
  let wbLoopStarted = false;

  const num = (id, d) => {
    const el = document.getElementById(id);
    return el ? +el.value : d;
  };
  const q = (sel, root = document) => root.querySelector(sel);

  function box(w, h, d, c, x, y, z, p = wbWorld) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color: c })
    );
    m.position.set(x, y, z);
    p.add(m);
    return m;
  }
  function cyl(r, h, c, x, y, z, p = wbWorld) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, h, 24),
      new THREE.MeshLambertMaterial({ color: c })
    );
    m.position.set(x, y, z);
    p.add(m);
    return m;
  }
  function grp(x, y, z, p = wbWorld) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  }

  const SCENES = [
    // 0. Bãi xe
    () => {
      box(9, 0.1, 3, 0x667788, 0, 0, 0);
      const led = [-0.5, 0.5].map((x) => {
        box(0.15, 0.5, 0.15, 0x223344, x, 0.3, -1.3);
        return box(0.22, 0.22, 0.22, 0x446655, x, 0.65, -1.3);
      });
      box(0.3, 1, 0.3, 0xc2410c, 2, 0.5, -1.3);
      const arm = grp(2, 1, -1.3);
      box(0.12, 0.12, 2.6, 0xffcc33, 0, 0, 1.3, arm);
      const car = grp(-4, 0, 0);
      box(1.7, 0.4, 0.9, 0x2f6fb0, 0, 0.4, 0, car);
      box(0.9, 0.35, 0.85, 0x9ec5e8, -0.1, 0.75, 0, car);
      for (const x of [-0.55, 0.55]) {
        for (const z of [-0.45, 0.45]) {
          cyl(0.2, 0.15, 0x111111, x, 0.2, z, car).rotation.x = 1.57;
        }
      }
      return () => {
        if (wbJump !== null) { car.position.x = wbJump; wbJump = null; }
        let t = car.position.x;
        if (wbS) {
          const [a, b, k] = wbS;
          t = a && b ? 0 : a ? -1.5 : b ? 1.5 : k === "in" ? 4 : -4;
        }
        car.position.x += (t - car.position.x) * 0.08;
        led.forEach((l, i) => l.material.color.set(wbS && wbS[i] ? 0xff3322 : 0x446655));
        const open = wbS && wbS[2] !== "back" && (wbS[0] || wbS[1]);
        arm.rotation.x += ((open ? -1.45 : 0) - arm.rotation.x) * 0.1;
      };
    },
    // 1. Mực nước
    () => {
      const t = cyl(1.1, 3, 0x9db0c3, 0, 1.5, 0);
      t.material.transparent = true;
      t.material.opacity = 0.25;
      const w = cyl(1.05, 1, 0x2b8fd6, 0, 0, 0);
      box(0.5, 0.25, 0.5, 0x08776b, 0, 3.15, 0);
      const beam = cyl(0.04, 1, 0xffcc33, 0, 0, 0);
      return () => {
        const h = Math.max(0.01, (num("wb_h", 250) / 500) * 2.8);
        w.scale.y = h;
        w.position.y = h / 2;
        beam.scale.y = 3 - h;
        beam.position.y = h + (3 - h) / 2;
      };
    },
    // 2. Băng tải
    () => {
      box(5, 0.15, 1.4, 0x334455, 0, 0.7, 0);
      const roll = [-2.5, 2.5].map((x) => {
        const g = grp(x, 0.6, 0);
        cyl(0.25, 1.6, 0x9db0c3, 0, 0, 0, g).rotation.x = 1.57;
        box(0.55, 0.08, 0.05, 0xc2410c, 0, 0, 0.83, g);
        return g;
      });
      const b = [0, 1, 2, 3].map((i) => box(0.5, 0.5, 0.5, 0xc98b4a, i * 1.25 - 2.4, 1.03, 0));
      box(0.8, 0.7, 0.6, 0x08776b, 2.5, 0.6, -1.1);
      return () => {
        const v = num("wb_r", 600) / 1500;
        roll.forEach((r) => (r.rotation.z -= v * 0.2));
        b.forEach((o) => {
          o.position.x += v * 0.05;
          if (o.position.x > 2.5) o.position.x = -2.5;
        });
      };
    },
    // 3. Khóa thẻ
    () => {
      box(2, 3.2, 0.2, 0x8a5a3a, -0.6, 1.6, 0);
      box(0.5, 3.2, 0.3, 0x667788, 1, 1.6, 0);
      const bolt = box(0.8, 0.18, 0.18, 0xdddddd, 0.5, 1.5, 0.2);
      box(0.5, 0.7, 0.15, 0x223344, 1.8, 1.6, 0.2);
      const led = box(0.15, 0.15, 0.05, 0xff3322, 1.8, 1.8, 0.3);
      const card = box(0.5, 0.32, 0.04, 0xffcc33, 1.8, 1.3, 1);
      return (t) => {
        const p = t % 3;
        const open = p > 1 && p < 2.4 && num("wb_u", 12) >= 9;
        card.position.z = 0.35 + Math.min(1, Math.abs(p - 1) * 1.5);
        bolt.position.x += ((open ? 0.05 : 0.75) - bolt.position.x) * 0.2;
        led.material.color.set(open ? 0x22cc66 : 0xff3322);
      };
    },
    // 4. Rung động
    () => {
      box(4, 0.2, 2, 0x667788, 0, 0, 0);
      const n = grp(0, 0.6, 0);
      box(1.4, 0.8, 1, 0x08776b, 0, 0, 0, n);
      box(0.08, 1, 0.08, 0xffcc33, 0.4, 0.8, 0, n);
      box(1.4, 0.06, 0.06, 0xff3322, 1.2, 0, 0, n);
      box(0.06, 1.4, 0.06, 0x22cc66, 0, 1, 0, n);
      box(0.06, 0.06, 1.4, 0x2b8fd6, 0, 0, 1, n);
      return (t) => {
        n.position.set(
          Math.sin(t * 31) * 0.06,
          0.6 + Math.sin(t * 43) * 0.05,
          Math.sin(t * 37) * 0.06
        );
      };
    },
    // 5. Đếm sản phẩm V5
    () => {
      box(6, 0.15, 1.2, 0x334455, 0, 0.4, 0);
      box(0.15, 1.4, 0.15, 0x9db0c3, 0, 1, -0.8);
      const led = box(0.35, 0.25, 0.5, 0x446655, 0, 1.6, -0.6);
      const b = [0, 1, 2, 3, 4].map((i) => cyl(0.22, 0.5, 0xc98b4a, i * 1.2 - 3, 0.75, 0));
      return () => {
        let hit = false;
        b.forEach((o) => {
          o.position.x += 0.025;
          if (o.position.x > 3) o.position.x -= 6;
          if (Math.abs(o.position.x) < 0.15) hit = true;
        });
        led.material.color.set(hit ? 0xff3322 : 0x446655);
      };
    }
  ];

  function mountScene(i) {
    const h = document.getElementById("wb_d3");
    if (!h) return;
    wbS = null;
    wbTick = null;
    if (!window.THREE) {
      h.textContent = "Chưa tải được thư viện 3D (Three.js — kiểm tra kết nối mạng). Bạn vẫn ráp mạch và chạy mô phỏng bình thường.";
      return;
    }
    try {
      if (!wbRenderer) {
        wbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        let x = null;
        const c = wbRenderer.domElement;
        c.onpointerdown = (e) => { x = e.clientX; c.setPointerCapture(e.pointerId); };
        c.onpointermove = (e) => { if (x !== null) { wbRot += (e.clientX - x) * 0.01; x = e.clientX; } };
        c.onpointerup = c.onpointercancel = () => { x = null; };
      }
      if (!wbLoopStarted) {
        wbLoopStarted = true;
        const loop = (ms) => {
          requestAnimationFrame(loop);
          if (wbTick && wbRenderer && wbScene && wbCam) {
            wbTick(ms / 1000);
            wbWorld.rotation.y = wbRot;
            wbRenderer.render(wbScene, wbCam);
          }
        };
        requestAnimationFrame(loop);
      }
    } catch (e) {
      h.textContent = "Thiết bị không hỗ trợ WebGL 3D.";
      return;
    }
    wbScene = new THREE.Scene();
    wbWorld = new THREE.Group();
    wbScene.add(wbWorld, new THREE.AmbientLight(0xffffff, 0.7));
    const dl = new THREE.DirectionalLight(0xffffff, 0.6);
    dl.position.set(3, 6, 4);
    wbScene.add(dl);
    const w = Math.max(280, h.clientWidth || 640);
    const ht = Math.min(300, Math.round(w * 0.56));
    wbCam = new THREE.PerspectiveCamera(42, w / ht, 0.1, 100);
    const f = Math.max(1, (1.5 * ht) / w);
    wbCam.position.set(0, 4.2 * f, 7 * f);
    wbCam.lookAt(0, 1, 0);
    wbRenderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    wbRenderer.setSize(w, ht);
    h.innerHTML = "";
    h.append(wbRenderer.domElement);
    wbTick = SCENES[i]();
  }

  const rangeHtml = (id, label, min, max, v, step = 1) =>
    `<label>${label}: <strong id="${id}v">${v}</strong><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" /></label>`;
  const msgHtml = (ok, text) => `<div class="callout ${ok ? "callout-success" : "callout-danger"}" style="margin:8px 0;">${text}</div>`;

  function runLiveSim(html, fn) {
    const sim = document.getElementById("wb_sim");
    if (!sim) return;
    sim.innerHTML = html + `<div id="wb_sim_out"></div>`;
    const run = () => {
      sim.querySelectorAll('input[type="range"]').forEach((inp) => {
        const lbl = document.getElementById(inp.id + "v");
        if (lbl) lbl.textContent = inp.value;
      });
      const out = document.getElementById("wb_sim_out");
      if (out) out.innerHTML = fn();
    };
    sim.oninput = run;
    run();
  }

  const CIRCUITS = [
    {
      t: "1. Bãi xe",
      q: "S1, S2 ra 0/24 V; động cơ 24 V 1 A hai chiều; MCU 3,3 V, 8 mA/chân.",
      rows: [
        ["S1, S2 (24 V)", 0, "MCU 3,3 V"],
        ["Công tắc hành trình 3,3 V", 1, "MCU"],
        ["MCU", 2, "Động cơ thanh chắn"],
        ["MCU", 3, "Bảng LED"]
      ],
      s: [
        ["Opto cách ly 24 → 3,3 V", ["Nối thẳng cảm biến 24 V", "24 V vượt xa 3,3 V, hỏng chân MCU."]],
        ["Nối thẳng GPIO vào", ["Chia áp 24 → 3,3 V", "Tín hiệu đã là 3,3 V, chia thêm sẽ mất mức logic."]],
        ["Cầu H trên 24 V, trên 1 A", ["Một MOSFET đơn", "Chỉ đóng cắt một chiều, không đảo chiều được."]],
        ["IC lái LED", ["LED nối thẳng GPIO", "Tổng dòng LED vượt 8 mA/chân."]]
      ],
      sim() {
        let n = 40;
        const seq = {
          in: [[1, 0], [1, 1], [0, 1], [0, 0]],
          out: [[0, 1], [1, 1], [1, 0], [0, 0]],
          back: [[1, 0], [0, 0]]
        };
        const sim = document.getElementById("wb_sim");
        sim.innerHTML = `
          <div class="btn-group" style="margin-bottom:8px;">
            <button class="btn btn-sm btn-primary" data-k="in">🚗 Xe vào</button>
            <button class="btn btn-sm btn-primary" data-k="out">🚙 Xe ra</button>
            <button class="btn btn-sm" data-k="back">↩ Che S1 rồi lùi</button>
          </div>
          <div id="wb_sim_out" class="wb-big">Chỗ trống: 40</div>
        `;
        let busy = 0;
        sim.onclick = async (e) => {
          const k = e.target.dataset.k;
          if (!k || busy) return;
          busy = 1;
          wbS = null;
          wbJump = k === "out" ? 4 : -4;
          const me = document.getElementById("wb_sim_out");
          let log = "";
          for (const [a, b] of seq[k]) {
            wbS = [a, b, k];
            log += `(S1=${a}, S2=${b}) `;
            me.innerHTML = `Chỗ trống: ${n}<div style="font-size:0.88rem;font-weight:500;color:var(--text-muted);">${log}</div>`;
            await new Promise((r) => setTimeout(r, 500));
          }
          if (k === "in" && n > 0) n--;
          if (k === "out" && n < 40) n++;
          me.innerHTML = `Chỗ trống: ${n}<div style="font-size:0.88rem;font-weight:500;color:var(--text-muted);">${log}<br>${k === "back" ? "Chuỗi chưa đủ → không đếm." : "Đủ chuỗi → đã cập nhật!"}</div>`;
          busy = 0;
        };
      }
    },
    {
      t: "2. Mực nước",
      q: "Bồn 5 m, tổng sai số ≤ 2 cm, bước lượng tử ≤ 0,5 cm, Vref 3,3 V.",
      rows: [["Bồn 5 m", 0, 1, 2, "MCU"]],
      s: [
        ["L2: 0–6 m, ±1 cm, 4–20 mA", ["L1: 0–4 m, ±0,5 cm", "Dải 4 m không phủ 5 m."], ["L3: 0,2–8 m, ±5 cm", "Sai số 5 cm lớn hơn 2 cm."]],
        ["Điện trở 150 Ω", ["Điện trở 250 Ω", "20 mA × 250 = 5 V, quá 3,3 V."]],
        ["ADC 12 bit", ["ADC 10 bit", "Bước khoảng 0,8 cm, lớn hơn 0,5 cm."], ["ADC 8 bit", "Bước khoảng 3,2 cm."]]
      ],
      sim() {
        runLiveSim(rangeHtml("wb_h", "Mực nước (cm)", 0, 500, 250), () => {
          const h = +document.getElementById("wb_h").value;
          const i = 4 + (16 * h) / 600;
          const u = i * 0.15;
          const c = Math.round((u / 3.3) * 4095);
          const cm = ((c * 3.3) / 4095 - 0.6) / 0.004;
          return `<p style="margin:4px 0 0;">I = <strong>${i.toFixed(2)} mA</strong> · U = <strong>${u.toFixed(3)} V</strong> · Mã ADC = <strong>${c}</strong> · Đọc lại ≈ <strong>${cm.toFixed(1)} cm</strong></p>`;
        });
      }
    },
    {
      t: "3. Băng tải",
      q: "Động cơ 24 V 1,5 A, 1500 vòng/phút; encoder 500 xung/vòng, ra 0/5 V; chân MCU tối đa 3,6 V. Sửa 4 lỗi.",
      rows: [["Encoder 5 V", 0, 1, "MCU"], ["MCU", 2, 3, "Động cơ"]],
      s: [
        ["Chuyển mức 5 → 3,3 V", ["Nối thẳng", "5 V lớn hơn 3,6 V."]],
        ["Timer chế độ encoder", ["Đọc GPIO mỗi 1 ms", "12,5 xung/ms, đếm thiếu."]],
        ["PWM + DIR từ GPIO", ["PWM, DIR nối mức cao", "Chỉ quay một chiều."]],
        ["Cầu H 36 V, 3 A", ["Cầu H 18 V, 3 A", "18 V nhỏ hơn 24 V, hỏng cầu H."]]
      ],
      sim() {
        runLiveSim(rangeHtml("wb_r", "Tốc độ (vòng/phút)", 0, 1500, 600, 50), () => {
          const r = +document.getElementById("wb_r").value;
          const f = (r / 60) * 500;
          return `<p style="margin:4px 0;"><strong>${f.toFixed(0)} xung/s</strong> = <strong>${(f / 1000).toFixed(2)} xung / 1 ms</strong></p>` +
            msgHtml(f <= 500, f <= 500 ? "Polling 1 ms còn theo kịp (xung 50% duty)." : "Polling 1 ms bị mất xung! Timer phần cứng vẫn đếm đủ.");
        });
      }
    },
    {
      t: "4. Khóa thẻ",
      q: "250 hồ sơ × 32 byte, giữ khi mất điện; cuộn khóa 12 V, 15 Ω; MCU 3,3 V.",
      rows: [["Đầu đọc thẻ (SPI)", "MCU", 0], ["MCU", 1, "Cuộn khóa 12 V"], ["Song song cuộn khóa", 2]],
      s: [
        ["Flash 16 KB", ["Flash 4 KB", "4096 B nhỏ hơn 8000 B."], ["RAM 20 KB", "Mất dữ liệu khi mất điện."]],
        ["M3: 2,5 V, 30 V, 3 A", ["M1: 10 V, 30 V, 10 A", "3,3 V không đủ mở tốt."], ["M2: 2,5 V, 20 V, 0,5 A", "0,5 A nhỏ hơn 0,8 A."]],
        ["Diode flyback (ngược cực)", ["Diode thuận cực", "Ngắn mạch nguồn khi MOSFET dẫn."]]
      ],
      sim() {
        runLiveSim(
          rangeHtml("wb_u", "Điện áp cuộn (V)", 5, 12, 12) + rangeHtml("wb_n", "Số người", 50, 600, 250, 10),
          () => {
            const u = +document.getElementById("wb_u").value;
            const n = +document.getElementById("wb_n").value;
            const b = n * 32;
            return `<p style="margin:4px 0;">Dòng cuộn = <strong>${(u / 15).toFixed(2)} A</strong> · Dung lượng cần = <strong>${b} byte</strong></p>` +
              msgHtml(b <= 16384, b <= 16384 ? "Flash 16 KB (16 384 B) đủ lưu." : "Flash 16 KB không đủ!");
          }
        );
      }
    },
    {
      t: "5. Rung động",
      q: "Tín hiệu dưới 400 Hz, 3 trục × 2 byte, link 20 kbit/s, phần mềm khác 3 KB RAM, xử lý khối 1 s.",
      rows: [["Cảm biến 3 trục", 0, 1, 2, "Vô tuyến"]],
      s: [
        ["f_s = 1000 mẫu/s", ["f_s = 500", "Nhỏ hơn 800, bị aliasing."], ["f_s = 2000", "Đạt nhưng tốn gấp đôi, không phải nhỏ nhất."]],
        ["RAM 16 KB", ["RAM 8 KB", "9072 B lớn hơn 8192 B."]],
        ["Y: phân tích tại nút, 16 byte/s", ["X: gửi mẫu thô", "48 kbit/s lớn hơn 20 kbit/s."]]
      ],
      sim() {
        runLiveSim(rangeHtml("wb_f", "f_s (mẫu/s)", 500, 2000, 1000, 100), () => {
          const f = +document.getElementById("wb_f").value;
          const B = f * 6;
          const k = (B * 8) / 1000;
          const m = B + 3072;
          return msgHtml(f > 800, f > 800 ? "Thỏa điều kiện Nyquist (> 800 mẫu/s)." : "Bị aliasing (chồng phổ)!") +
            `<p style="margin:4px 0 0;">Gửi thô (X): <strong>${k} kbit/s</strong> (link tối đa 20 kbit/s)<br>RAM cho Y: <strong>${m} B</strong> · Đệm kép (double-buffer): <strong>${m + B} B</strong></p>`;
        });
      }
    },
    {
      t: "V5. Đếm sản phẩm",
      q: "Xung 0,8 ms, tối đa 60 sp/s; gửi 12 byte mỗi 0,5 s, UART 8N1 9600.",
      rows: [["Đầu dò", 0, 1, 2, "UART 9600"]],
      s: [
        ["Counter phần cứng đếm cạnh", ["Đọc GPIO mỗi 2 ms", "Xung 0,8 ms có thể lọt giữa hai lần đọc."]],
        ["Chốt số đếm, lấy hiệu (counter chạy liên tục)", ["Đọc rồi xóa counter", "Xung đến giữa lúc đọc và xóa bị mất."]],
        ["Trường đếm ≥ 5 bit", ["Trường đếm 4 bit", "Tối đa 15, nhỏ hơn 30."]]
      ],
      sim() {
        runLiveSim(rangeHtml("wb_T", "Chu kỳ đọc GPIO (ms)", 0.2, 3, 2, 0.2), () => {
          const T = +document.getElementById("wb_T").value;
          const p = Math.min(1, 0.8 / T) * 100;
          return msgHtml(p === 100, `Xác suất bắt được một xung: <strong>${p.toFixed(0)}%</strong>`) +
            `<p style="margin:4px 0 0;font-size:0.88rem;">UART: 12 × 10 bit / 9600 = <strong>12,5 ms</strong>, bận <strong>2,5%</strong> mỗi 0,5 s.<br>Ca 1: phát đúng 600 xung trong 10 s → tổng các bản tin phải bằng 600.<br>Ca 2: đặt xung ngay trước, trùng và ngay sau mốc 0,5 s → mỗi xung đếm đúng 1 lần, đúng khoảng.</p>`;
        });
      }
    }
  ];

  const GUIDE_HTML = `
    <div class="grid grid-2">
      <div class="card" style="margin-bottom:0;">
        <h3>6 bước làm mọi bài thiết kế CE224</h3>
        <ol class="clean-list">
          <li>Gạch số liệu; lập bảng tín hiệu: tên, vào/ra, số / analog / PWM / bus.</li>
          <li><strong>Điện:</strong> điện áp vào ≤ mức chịu của chân; linh kiện công suất có V và I lớn hơn tải (nên dư ≥ 30%); tải cảm có diode dập.</li>
          <li><strong>Thời gian:</strong> chu kỳ đọc &lt; độ rộng xung ngắn nhất; f_s &gt; 2 × f_max; xung nhanh dùng timer.</li>
          <li><strong>Số liệu:</strong> bước ADC = Vref / 2ⁿ rồi đổi ra đơn vị đo; RAM = dữ liệu + phần mềm; băng thông = byte/s × 8.</li>
          <li><strong>Logic:</strong> vẽ máy trạng thái, xét cả trường hợp đi lùi, nhiễu, ranh giới.</li>
          <li>Vẽ sơ đồ khối, viết ca kiểm thử có kết quả mong đợi.</li>
        </ol>
      </div>
      <div class="card" style="margin-bottom:0;">
        <h3>5 dạng bài thiết kế trọng tâm</h3>
        <ul class="clean-list">
          <li><strong>Ghép nối I/O:</strong> Bài 1 (Bãi xe), Bài 4 (Khóa thẻ).</li>
          <li><strong>Cảm biến &amp; ADC:</strong> Bài 2 (Mực nước).</li>
          <li><strong>Tìm lỗi thiết kế:</strong> Bài 3 (Băng tải).</li>
          <li><strong>Bộ nhớ, băng thông:</strong> Bài 4 (Khóa thẻ), Bài 5 (Rung động).</li>
          <li><strong>Định thời, đếm xung:</strong> Bài 3 (Băng tải), V5 (Đếm sản phẩm).</li>
        </ul>
        <div class="callout" style="margin-bottom:0;">
          <strong>Mẫu viết đáp án:</strong> yêu cầu → phép tính → so sánh → chọn/loại → hậu quả &amp; cách sửa.
        </div>
      </div>
    </div>
  `;

  window.renderWorkbench = function (containerId) {
    const host = document.getElementById(containerId);
    if (!host) return;
    const navItems = ["Quy chuẩn 6 bước", ...CIRCUITS.map((c) => c.t)];

    host.innerHTML = `
      <div class="pill-bar" id="wb_nav">
        ${navItems.map((label, i) => `
          <button class="pill ${wbActiveIdx === i - 1 ? "active" : ""}" data-wb="${i - 1}">${label}</button>
        `).join("")}
      </div>
      <div id="wb_body"></div>
    `;

    host.querySelectorAll("#wb_nav .pill").forEach((btn) => {
      btn.onclick = () => {
        wbActiveIdx = +btn.dataset.wb;
        window.renderWorkbench(containerId);
      };
    });

    const body = document.getElementById("wb_body");
    wbPick = "";
    wbTick = null;

    if (wbActiveIdx < 0) {
      body.innerHTML = GUIDE_HTML;
      return;
    }

    const x = CIRCUITS[wbActiveIdx];
    const parts = x.s
      .flatMap((s) => s.map((p) => (Array.isArray(p) ? p[0] : p)))
      .sort((a, b) => a.localeCompare(b, "vi"));

    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;">${x.t}</h2>
          <span class="badge badge-info">Kéo thả hoặc chạm chọn linh kiện</span>
        </div>
        <p style="margin:6px 0 12px;color:var(--text-muted);">${x.q}</p>

        ${x.rows.map((r) => `
          <div class="wb-row">
            ${r.map((c) =>
              typeof c === "number"
                ? `<button type="button" class="wb-slot" data-i="${c}">?</button>`
                : `<span class="wb-fix">${c}</span>`
            ).join(`<span class="wb-arrow">→</span>`)}
          </div>
        `).join("")}

        <div class="wb-chips">
          ${parts.map((p) => `<button type="button" class="wb-chip" aria-pressed="false">${p}</button>`).join("")}
        </div>

        <div class="btn-group">
          <button type="button" id="wb_chk" class="btn btn-primary">✓ Kiểm tra mạch</button>
          <button type="button" id="wb_clr" class="btn btn-ghost">↺ Xoá các ô</button>
        </div>

        <div id="wb_why" aria-live="polite" style="margin-top:8px;"></div>

        <h3 style="margin-top:16px;">Mô hình 3D (kéo ngang để xoay)</h3>
        <div id="wb_d3" class="wb-3d-wrap"></div>

        <div id="wb_sim" class="wb-sim">Ráp đúng tất cả các ô ở trên rồi bấm <strong>Kiểm tra mạch</strong> để mở mô phỏng tương tác.</div>
      </div>
    `;

    const put = (slot, text) => {
      slot.textContent = text;
      slot.className = "wb-slot filled";
    };

    body.querySelectorAll(".wb-chip").forEach((chip) => {
      chip.onclick = () => {
        wbPick = chip.textContent;
        body.querySelectorAll(".wb-chip").forEach((o) => o.setAttribute("aria-pressed", String(o === chip)));
      };
      chip.onpointerdown = (e) => chip.setPointerCapture(e.pointerId);
      chip.onpointerup = (e) => {
        const slot = document.elementFromPoint(e.clientX, e.clientY)?.closest(".wb-slot");
        if (slot) put(slot, chip.textContent);
      };
    });

    body.querySelectorAll(".wb-slot").forEach((slot) => {
      slot.onclick = () => {
        if (wbPick) put(slot, wbPick);
      };
    });

    q("#wb_clr", body).onclick = () => {
      body.querySelectorAll(".wb-slot").forEach((s) => {
        s.textContent = "?";
        s.className = "wb-slot";
      });
      q("#wb_why", body).innerHTML = "";
    };

    q("#wb_chk", body).onclick = () => {
      let ok = true;
      let msgs = "";
      body.querySelectorAll(".wb-slot").forEach((slot) => {
        const [good, ...bad] = x.s[slot.dataset.i];
        const t = slot.textContent;
        const isOk = t === good;
        slot.className = "wb-slot " + (isOk ? "y" : "n");
        if (!isOk) {
          ok = false;
          const found = bad.find((b) => b[0] === t);
          msgs += msgHtml(false, t === "?" ? "Còn ô trống." : `<strong>${t}:</strong> ${found ? found[1] : "đặt sai vị trí."}`);
        }
      });
      q("#wb_why", body).innerHTML = ok ? msgHtml(true, "✓ Mạch đúng hoàn toàn! Thử kéo/chạy mô phỏng bên dưới.") : msgs;
      if (ok) x.sim();
    };

    mountScene(wbActiveIdx);
  };
})();
