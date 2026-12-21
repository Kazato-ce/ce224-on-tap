// CE224 Interactive Study App Logic (Vanilla JS, 100% offline, localStorage persistence)

const STORAGE_KEY = "ce224_study_state_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    theme: "light",
    quizAnswers: {},        // { [mcqId]: chosenOptionIndex }
    quizBookmarks: {},      // { [mcqId]: true }
    suppChecked: {},        // { [suppId]: true }
    fcMastered: {},         // { [fcId]: true/false }
    examHistory: []         // [{ date, mcqScore, essayScore, total, details }]
  };
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

let currentView = "dashboard";
let selectedWeekId = "w1";
let quizFilterWeek = "all";
let quizFilterCat = "all";
let quizFilterMode = "all"; // all | wrong | bookmark | unanswered
let suppTab = "B"; // A | B
let suppCat = "all";
let suppQuery = "";
let fcCat = "all";
let fcOnlyNeedReview = false;
let fcIndex = 0;
let fcFlipped = false;

// Exam session state
let examSession = null;
let examTimerInterval = null;

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function renderSourceBadge(src) {
  if (!src) return "";
  const isOutside = src.includes("Ngoài slide");
  if (isOutside && src.includes("Tuần")) {
    return `<span class="badge badge-week">${esc(src.replace("[Ngoài slide]", "").trim())}</span> <span class="badge badge-outside">[Ngoài slide]</span>`;
  }
  if (isOutside) {
    return `<span class="badge badge-outside">[Ngoài slide]</span>`;
  }
  return `<span class="badge badge-week">${esc(src)}</span>`;
}

// Theme
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  state.theme = theme;
  saveState();
  const btn = document.getElementById("themeToggle");
  const btnM = document.getElementById("themeToggleMobile");
  if (btn) btn.textContent = theme === "dark" ? "☀️ Giao diện sáng" : "🌙 Giao diện tối";
  if (btnM) btnM.textContent = theme === "dark" ? "☀️" : "🌙";
}

// Navigation
function switchView(viewName) {
  currentView = viewName;
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");

  document.querySelectorAll("#mainNav .nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  // close mobile sidebar
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarBackdrop").classList.remove("open");

  if (viewName === "dashboard") renderDashboard();
  if (viewName === "weeks") renderWeeks();
  if (viewName === "quiz") renderQuiz();
  if (viewName === "exam") renderExam();
  if (viewName === "supplement") renderSupplement();
  if (viewName === "flashcards") renderFlashcards();
  if (viewName === "calculators") renderCalculators();
  if (viewName === "traps") renderTraps();
  if (viewName === "cheatsheet") renderCheatSheet();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== VIEW: DASHBOARD ====================
function renderDashboard() {
  const el = document.getElementById("view-dashboard");
  const totalMcq = MCQ_BANK.length;
  const answeredIds = Object.keys(state.quizAnswers);
  const answeredCount = answeredIds.length;
  let correctCount = 0;
  answeredIds.forEach(id => {
    const q = MCQ_BANK.find(x => String(x.id) === String(id));
    if (q && state.quizAnswers[id] === q.ans) correctCount++;
  });
  const acc = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;

  const fcTotal = FLASHCARDS.length;
  const fcDone = FLASHCARDS.filter(f => state.fcMastered[f.id] === true).length;

  const suppTotal = SUPPLEMENT_B.length;
  const suppDone = SUPPLEMENT_B.filter(s => state.suppChecked[s.id]).length;

  const bestExam = state.examHistory.length
    ? Math.max(...state.examHistory.map(e => e.total)).toFixed(2)
    : "—";

  // Weak categories
  const catStats = {};
  MCQ_BANK.forEach(q => {
    if (!catStats[q.cat]) catStats[q.cat] = { total: 0, ans: 0, wrong: 0 };
    catStats[q.cat].total++;
    if (state.quizAnswers[q.id] !== undefined) {
      catStats[q.cat].ans++;
      if (state.quizAnswers[q.id] !== q.ans) catStats[q.cat].wrong++;
    }
  });

  const catRows = Object.entries(catStats).map(([cat, s]) => {
    const pct = s.total ? Math.round(((s.ans - s.wrong) / s.total) * 100) : 0;
    return `
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:0.88rem;">
          <strong>${esc(cat)}</strong>
          <span style="color:var(--text-muted)">${s.ans}/${s.total} làm · ${s.wrong} sai</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>`;
  }).join("");

  const historyHtml = state.examHistory.length
    ? `<div class="table-wrap"><table><thead><tr><th>Thời gian</th><th>Trắc nghiệm (/6)</th><th>Tự luận (/4)</th><th>Tổng (/10)</th></tr></thead><tbody>
        ${state.examHistory.slice(0, 6).map(h => `<tr><td>${esc(h.date)}</td><td>${h.mcqScore.toFixed(2)}</td><td>${h.essayScore.toFixed(2)}</td><td><strong>${h.total.toFixed(2)}</strong></td></tr>`).join("")}
      </tbody></table></div>`
    : `<p style="color:var(--text-muted);font-size:0.9rem;">Chưa có lần thi thử nào. Bấm <strong>Thi thử Cuối kỳ</strong> để bắt đầu đề chuẩn 12 TN + 2 TL.</p>`;

  el.innerHTML = `
    <div class="hero">
      <h1>Ôn tập cuối kỳ CE224 — Thiết kế hệ thống nhúng</h1>
      <p>Tổng hợp bám sát slide Tuần 0–4, 7–9 (<code>agent.md</code>) và bộ câu hỏi bổ sung A1–A11, 53–83. Board: <strong>STM32F407VET6 "Black"</strong>.</p>
      <div class="btn-group">
        <button class="btn btn-light" onclick="switchView('exam')">📝 Bắt đầu Thi thử (12 TN + 2 TL)</button>
        <button class="btn btn-outline-light" onclick="switchView('quiz')">✅ Luyện trắc nghiệm</button>
        <button class="btn btn-outline-light" onclick="switchView('calculators')">🧮 Công cụ tính toán</button>
        <button class="btn btn-outline-light" onclick="switchView('cheatsheet')">🖨️ Cheat-sheet in giấy</button>
      </div>
    </div>

    <div class="grid grid-4" style="margin-bottom:16px;">
      <div class="stat-card">
        <div class="stat-label">Trắc nghiệm đã làm</div>
        <div class="stat-value">${answeredCount}/${totalMcq}</div>
        <div class="stat-sub">Đúng ${correctCount} câu (${acc}%)</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(answeredCount / totalMcq * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Flashcards đã nhớ</div>
        <div class="stat-value">${fcDone}/${fcTotal}</div>
        <div class="stat-sub">Chế độ ôn lặp chủ động</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(fcDone / fcTotal * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Câu bổ sung 53–83</div>
        <div class="stat-value">${suppDone}/${suppTotal}</div>
        <div class="stat-sub">Đánh dấu đã thuộc</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(suppDone / suppTotal * 100)}%"></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Điểm thi thử cao nhất</div>
        <div class="stat-value">${bestExam}</div>
        <div class="stat-sub">${state.examHistory.length} lượt đã lưu</div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h2>Cấu trúc đề thi cuối kỳ (Tuần 0)</h2>
        <ul class="clean-list">
          <li><strong>${esc(COURSE_INFO.examRule)}</strong></li>
          <li>${esc(COURSE_INFO.examPart1)}</li>
          <li>${esc(COURSE_INFO.examPart2)}</li>
          <li><strong>Dạng rất hay ra thi:</strong> tính lại tần số clock <strong>APB/Timer (Tuần 2)</strong>, <strong>AMAT & kích thước cache tối ưu (Tuần 3)</strong>, tách trường địa chỉ cache, phân xử I²C/CAN, FSM.</li>
        </ul>
        <div class="callout callout-warn" style="margin-bottom:0;">
          <strong>Lưu ý phạm vi:</strong> Không có slide <strong>Tuần 5, 6, 10</strong>. Các nội dung ngoài slide (RTOS, deadlock, priority inversion, chuỗi biên dịch sâu…) đều được gắn nhãn <span class="badge badge-outside">[Ngoài slide]</span>.
        </div>
      </div>

      <div class="card">
        <h2>Tiến độ theo chủ đề trắc nghiệm</h2>
        ${catRows}
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h2>Trọng tâm ôn nếu ít thời gian (Mục 9.9)</h2>
        <ol class="clean-list">
          <li>Cây clock STM32F407 & quy tắc ×2 cho Timer APB, PSC/ARR PWM.</li>
          <li>Cache: tách trường <code>(m,S,E,B)</code>, AMAT, ánh xạ, write-through/back.</li>
          <li>Von Neumann / Harvard / Harvard sửa đổi & ma trận bus AHB 8×7.</li>
          <li>Công nghệ bộ nhớ (SRAM/DRAM/NOR/NAND) & Memory map / Linker script.</li>
          <li>So sánh UART / SPI (lưu ý Mode 2!) / I²C / CAN + phân xử bit trội 0.</li>
          <li>Design flow (Waterfall/Spiral/V-model) + yêu cầu đo được + FSM.</li>
          <li>Hard/soft real-time, pipeline 3 tầng, ILP (VLIW vs Superscalar).</li>
          <li>Định luật Amdahl, giao thức MESI, bất thường Richard.</li>
        </ol>
      </div>

      <div class="card">
        <h2>Lịch sử thi thử gần đây</h2>
        ${historyHtml}
      </div>
    </div>
  `;
}

// ==================== VIEW: WEEKS ====================
function renderWeeks() {
  const el = document.getElementById("view-weeks");
  const w = WEEKS_DATA.find(x => x.id === selectedWeekId) || WEEKS_DATA[0];

  const pills = WEEKS_DATA.map(item => `
    <button class="pill ${item.id === w.id ? "active" : ""} ${item.status === "missing" ? "pill-missing" : ""}"
      onclick="selectedWeekId='${item.id}';renderWeeks();">
      ${esc(item.label)}
    </button>
  `).join("");

  const tablesHtml = (w.tables || []).map(t => `
    <h3>${esc(t.title)}</h3>
    <div class="table-wrap">
      <table>
        <thead><tr>${t.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>
  `).join("");

  const formulasHtml = w.formulas && w.formulas.length ? `
    <div class="callout">
      <strong>Công thức & thông số cốt lõi:</strong>
      <ul class="clean-list" style="margin-bottom:0;">
        ${w.formulas.map(f => `<li><code>${esc(f)}</code></li>`).join("")}
      </ul>
    </div>
  ` : "";

  const mcqBtn = w.status === "ok"
    ? `<button class="btn btn-primary btn-sm" onclick="quizFilterWeek='${w.id}';quizFilterCat='all';quizFilterMode='all';switchView('quiz');">Luyện trắc nghiệm ${esc(w.label)}</button>`
    : "";

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Tóm tắt theo Tuần</h1>
        <p class="page-subtitle">Nội dung trích từ <code>agent.md</code> (slide Tuần 1–4, 7–9) và hướng dẫn xử lý Tuần 5, 6, 10.</p>
      </div>
      ${mcqBtn}
    </div>

    <div class="pill-bar">${pills}</div>

    <div class="card">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h2 style="margin:0;">${esc(w.label)}: ${esc(w.title)}</h2>
        <span class="badge ${w.status === "missing" ? "badge-outside" : "badge-info"}">${esc(w.chapter)}</span>
      </div>
      ${w.status === "missing" ? `<div class="callout callout-warn"><strong>Chưa có slide:</strong> Tuần 5, 6, 10 không có slide gốc. Dưới đây là hướng dẫn kết hợp phần liên quan trong các tuần khác và nguồn phụ (Studocu / bổ sung).</div>` : ""}
      <h3>Ý chính cần nắm</h3>
      <ul class="clean-list">
        ${w.summary.map(s => `<li>${esc(s)}</li>`).join("")}
      </ul>
      ${formulasHtml}
      ${tablesHtml}
    </div>

    <div class="card">
      <h2>Bài tập cuối ${esc(w.label)} (gốc trong slide)</h2>
      <ol class="clean-list">
        ${w.exercises.map(ex => `<li>${esc(ex)}</li>`).join("")}
      </ol>
      <div class="btn-group" style="margin-top:12px;">
        <button class="btn btn-sm" onclick="switchView('calculators')">🧮 Mở công cụ tính để kiểm tra</button>
        <button class="btn btn-sm" onclick="switchView('supplement')">📌 Xem câu hỏi bổ sung 53–83</button>
      </div>
    </div>
  `;
}

// ==================== VIEW: QUIZ ====================
function getFilteredMcqs() {
  return MCQ_BANK.filter(q => {
    if (quizFilterWeek !== "all" && q.week !== quizFilterWeek) return false;
    if (quizFilterCat !== "all" && q.cat !== quizFilterCat) return false;
    if (quizFilterMode === "wrong") {
      if (state.quizAnswers[q.id] === undefined || state.quizAnswers[q.id] === q.ans) return false;
    } else if (quizFilterMode === "bookmark") {
      if (!state.quizBookmarks[q.id]) return false;
    } else if (quizFilterMode === "unanswered") {
      if (state.quizAnswers[q.id] !== undefined) return false;
    }
    return true;
  });
}

function answerQuizMcq(mcqId, optIdx) {
  state.quizAnswers[mcqId] = optIdx;
  saveState();
  renderQuiz();
}

function toggleBookmark(mcqId) {
  if (state.quizBookmarks[mcqId]) delete state.quizBookmarks[mcqId];
  else state.quizBookmarks[mcqId] = true;
  saveState();
  renderQuiz();
}

function resetFilteredQuiz() {
  const list = getFilteredMcqs();
  list.forEach(q => delete state.quizAnswers[q.id]);
  saveState();
  renderQuiz();
  showToast(`Đã xoá đáp án của ${list.length} câu đang lọc`);
}

function renderQuiz() {
  const el = document.getElementById("view-quiz");
  const cats = [...new Set(MCQ_BANK.map(q => q.cat))];
  const weeks = WEEKS_DATA.filter(w => w.status === "ok");
  const list = getFilteredMcqs();
  const keys = ["A", "B", "C", "D"];

  let done = 0, correct = 0;
  list.forEach(q => {
    if (state.quizAnswers[q.id] !== undefined) {
      done++;
      if (state.quizAnswers[q.id] === q.ans) correct++;
    }
  });

  const cardsHtml = list.length ? list.map(q => {
    const chosen = state.quizAnswers[q.id];
    const hasAns = chosen !== undefined;
    const isCorrect = chosen === q.ans;
    const bookmarked = !!state.quizBookmarks[q.id];

    const optsHtml = q.options.map((opt, idx) => {
      let cls = "";
      if (hasAns) {
        if (idx === q.ans) cls = "correct";
        else if (idx === chosen && chosen !== q.ans) cls = "wrong";
      }
      return `
        <button class="option-btn ${cls}" onclick="answerQuizMcq(${q.id}, ${idx})">
          <span class="opt-key">${keys[idx]}</span>
          <span>${esc(opt)}</span>
        </button>`;
    }).join("");

    const expHtml = hasAns ? `
      <div class="quiz-explain ${isCorrect ? "is-correct" : "is-wrong"}">
        <strong>${isCorrect ? "✓ Chính xác!" : "✗ Chưa đúng."}</strong>
        Đáp án: <strong>${keys[q.ans]}</strong>. ${esc(q.exp)}
      </div>` : "";

    return `
      <div class="quiz-card">
        <div class="quiz-meta">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="badge badge-muted">Câu ${q.id}</span>
            <span class="badge badge-info">${esc(q.cat)}</span>
            ${renderSourceBadge(q.src)}
          </div>
          <button class="btn btn-sm ${bookmarked ? "btn-primary" : "btn-ghost"}" onclick="toggleBookmark(${q.id})">
            ${bookmarked ? "★ Đã lưu" : "☆ Đánh dấu"}
          </button>
        </div>
        <div class="quiz-q">${esc(q.q)}</div>
        <div class="options-list">${optsHtml}</div>
        ${expHtml}
      </div>`;
  }).join("") : `<div class="card"><p style="color:var(--text-muted);">Không có câu hỏi nào khớp bộ lọc hiện tại.</p></div>`;

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Ngân hàng Trắc nghiệm (${MCQ_BANK.length} câu)</h1>
        <p class="page-subtitle">Hiển thị <strong>${list.length}</strong> câu · Đã làm <strong>${done}/${list.length}</strong> · Đúng <strong>${correct}</strong></p>
      </div>
      <div class="btn-group">
        <button class="btn btn-sm btn-danger" onclick="resetFilteredQuiz()">Làm lại các câu đang lọc</button>
      </div>
    </div>

    <div class="filter-bar">
      <select onchange="quizFilterWeek=this.value;renderQuiz();">
        <option value="all" ${quizFilterWeek === "all" ? "selected" : ""}>Tất cả tuần</option>
        ${weeks.map(w => `<option value="${w.id}" ${quizFilterWeek === w.id ? "selected" : ""}>${esc(w.label)}</option>`).join("")}
      </select>
      <select onchange="quizFilterCat=this.value;renderQuiz();">
        <option value="all" ${quizFilterCat === "all" ? "selected" : ""}>Tất cả chủ đề</option>
        ${cats.map(c => `<option value="${esc(c)}" ${quizFilterCat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
      </select>
      <select onchange="quizFilterMode=this.value;renderQuiz();">
        <option value="all" ${quizFilterMode === "all" ? "selected" : ""}>Tất cả trạng thái</option>
        <option value="unanswered" ${quizFilterMode === "unanswered" ? "selected" : ""}>Chưa làm</option>
        <option value="wrong" ${quizFilterMode === "wrong" ? "selected" : ""}>Chỉ câu làm sai</option>
        <option value="bookmark" ${quizFilterMode === "bookmark" ? "selected" : ""}>Chỉ câu đã đánh dấu</option>
      </select>
    </div>

    ${cardsHtml}
  `;
}

// ==================== VIEW: EXAM SIMULATOR ====================
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startNewExam(durationMinutes = 75) {
  clearInterval(examTimerInterval);
  const mcqs = shuffle(MCQ_BANK).slice(0, 12);
  // Prioritize classic calculation essays (e1 Clock, e2 AMAT, etc.) by picking 2 random from ESSAY_BANK
  const essays = shuffle(ESSAY_BANK).slice(0, 2);
  examSession = {
    mcqs,
    essays,
    answers: {},
    rubricChecked: {}, // { `${essayId}_${idx}`: true }
    submitted: false,
    secondsLeft: durationMinutes * 60,
    durationMinutes
  };

  if (durationMinutes > 0) {
    examTimerInterval = setInterval(() => {
      if (!examSession || examSession.submitted) {
        clearInterval(examTimerInterval);
        return;
      }
      examSession.secondsLeft--;
      const badge = document.getElementById("examTimerBadge");
      if (badge) {
        badge.textContent = formatTime(examSession.secondsLeft);
        badge.classList.toggle("urgent", examSession.secondsLeft <= 300);
      }
      if (examSession.secondsLeft <= 0) {
        clearInterval(examTimerInterval);
        submitExam();
        showToast("Hết giờ! Hệ thống đã tự động nộp bài.");
      }
    }, 1000);
  }
  renderExam();
}

function formatTime(sec) {
  if (sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function selectExamOption(mcqId, idx) {
  if (!examSession || examSession.submitted) return;
  examSession.answers[mcqId] = idx;
  renderExam();
}

function toggleExamRubric(essayId, idx) {
  if (!examSession) return;
  const key = `${essayId}_${idx}`;
  if (examSession.rubricChecked[key]) delete examSession.rubricChecked[key];
  else examSession.rubricChecked[key] = true;
  renderExam();
}

function calcExamScores() {
  let mcqCorrect = 0;
  examSession.mcqs.forEach(q => {
    if (examSession.answers[q.id] === q.ans) mcqCorrect++;
  });
  const mcqScore = mcqCorrect * 0.5;
  let essayScore = 0;
  examSession.essays.forEach(e => {
    e.rubric.forEach((r, idx) => {
      if (examSession.rubricChecked[`${e.id}_${idx}`]) essayScore += r.pts;
    });
  });
  return { mcqCorrect, mcqScore, essayScore, total: mcqScore + essayScore };
}

function submitExam() {
  if (!examSession) return;
  examSession.submitted = true;
  clearInterval(examTimerInterval);
  renderExam();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function saveExamToHistory() {
  if (!examSession) return;
  const sc = calcExamScores();
  const now = new Date();
  const dateStr = now.toLocaleString("vi-VN");
  state.examHistory.unshift({
    date: dateStr,
    mcqScore: sc.mcqScore,
    essayScore: sc.essayScore,
    total: sc.total
  });
  state.examHistory = state.examHistory.slice(0, 20);
  saveState();
  showToast(`Đã lưu điểm thi thử: ${sc.total.toFixed(2)}/10`);
}

function renderExam() {
  const el = document.getElementById("view-exam");
  if (!examSession) {
    el.innerHTML = `
      <div class="page-header">
        <div>
          <h1>Thi thử cuối kỳ CE224</h1>
          <p class="page-subtitle">Đúng cấu trúc đề của TS. Đoàn Duy: <strong>12 câu Trắc nghiệm (6 đ) + 2 câu Tự luận (4 đ)</strong>.</p>
        </div>
      </div>

      <div class="card">
        <h2>Chọn chế độ thi thử</h2>
        <p style="color:var(--text-muted);">Hệ thống bốc ngẫu nhiên 12 câu từ ngân hàng 40 câu trắc nghiệm và 2 bài tự luận từ 8 bài có barem chi tiết.</p>
        <div class="btn-group" style="margin-top:12px;">
          <button class="btn btn-primary" onclick="startNewExam(75)">⏱️ Bắt đầu (75 phút)</button>
          <button class="btn" onclick="startNewExam(90)">⏱️ Bắt đầu (90 phút)</button>
          <button class="btn" onclick="startNewExam(0)">∞ Không giới hạn thời gian</button>
        </div>
      </div>

      <div class="card">
        <h2>Lịch sử thi thử (${state.examHistory.length} lượt)</h2>
        ${state.examHistory.length
          ? `<div class="table-wrap"><table><thead><tr><th>Thời gian</th><th>TN (/6)</th><th>TL (/4)</th><th>Tổng (/10)</th></tr></thead><tbody>
              ${state.examHistory.map(h => `<tr><td>${esc(h.date)}</td><td>${h.mcqScore.toFixed(2)}</td><td>${h.essayScore.toFixed(2)}</td><td><strong>${h.total.toFixed(2)}</strong></td></tr>`).join("")}
            </tbody></table></div>`
          : `<p style="color:var(--text-muted);">Chưa có lượt thi nào.</p>`
        }
      </div>
    `;
    return;
  }

  const keys = ["A", "B", "C", "D"];
  const answeredCount = Object.keys(examSession.answers).length;
  const sc = calcExamScores();

  const stickyBar = `
    <div class="exam-sticky-bar">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        ${examSession.durationMinutes > 0 && !examSession.submitted
          ? `<span id="examTimerBadge" class="timer-badge ${examSession.secondsLeft <= 300 ? "urgent" : ""}">${formatTime(examSession.secondsLeft)}</span>`
          : `<span class="badge badge-info">${examSession.submitted ? "ĐÃ NỘP BÀI" : "Không giới hạn giờ"}</span>`}
        <span style="font-size:0.9rem;">Đã chọn: <strong>${answeredCount}/12</strong> câu TN</span>
        ${examSession.submitted ? `<span class="badge badge-success">Điểm: ${sc.total.toFixed(2)}/10 (TN ${sc.mcqScore.toFixed(2)} + TL ${sc.essayScore.toFixed(2)})</span>` : ""}
      </div>
      <div class="btn-group">
        ${!examSession.submitted
          ? `<button class="btn btn-primary btn-sm" onclick="submitExam()">✓ Nộp bài & Xem barem</button>`
          : `<button class="btn btn-success btn-sm" onclick="saveExamToHistory()">💾 Lưu điểm vào lịch sử</button>`}
        <button class="btn btn-sm" onclick="startNewExam(${examSession.durationMinutes})">🔀 Tạo đề mới</button>
      </div>
    </div>`;

  const mcqHtml = examSession.mcqs.map((q, i) => {
    const chosen = examSession.answers[q.id];
    const submitted = examSession.submitted;
    return `
      <div class="quiz-card">
        <div class="quiz-meta">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <span class="badge badge-muted">Câu ${i + 1}/12 (0,5 đ)</span>
            ${renderSourceBadge(q.src)}
          </div>
        </div>
        <div class="quiz-q">${esc(q.q)}</div>
        <div class="options-list">
          ${q.options.map((opt, idx) => {
            let cls = "";
            if (!submitted && chosen === idx) cls = "selected";
            if (submitted) {
              if (idx === q.ans) cls = "correct";
              else if (idx === chosen && chosen !== q.ans) cls = "wrong";
            }
            return `<button class="option-btn ${cls}" ${submitted ? "disabled" : ""} onclick="selectExamOption(${q.id}, ${idx})">
              <span class="opt-key">${keys[idx]}</span><span>${esc(opt)}</span>
            </button>`;
          }).join("")}
        </div>
        ${submitted ? `<div class="quiz-explain ${chosen === q.ans ? "is-correct" : "is-wrong"}">
          <strong>${chosen === q.ans ? "✓ Đúng (+0,5đ)" : "✗ Sai (0đ)"}</strong> — Đáp án <strong>${keys[q.ans]}</strong>. ${esc(q.exp)}
        </div>` : ""}
      </div>`;
  }).join("");

  const essayHtml = examSession.essays.map((e, i) => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <h3 style="margin:0;">Tự luận ${i + 1}/2 (2,0 đ): ${esc(e.title)}</h3>
        <span class="badge badge-week">${esc(WEEKS_DATA.find(w => w.id === e.week)?.label || e.week)}</span>
      </div>
      <p style="white-space:pre-line;margin:8px 0 12px;">${esc(e.prompt)}</p>
      ${examSession.submitted ? `
        <div class="callout callout-success">
          <strong>Hướng dẫn giải từng bước:</strong>
          ${e.solution.map(s => `<pre style="white-space:pre-wrap;">${esc(s)}</pre>`).join("")}
        </div>
        <h3>Tự chấm theo barem (tick vào ý bạn làm đúng):</h3>
        <div>
          ${e.rubric.map((r, rIdx) => {
            const key = `${e.id}_${rIdx}`;
            return `<label class="rubric-row" style="cursor:pointer;">
              <input type="checkbox" ${examSession.rubricChecked[key] ? "checked" : ""} onchange="toggleExamRubric('${e.id}', ${rIdx})" />
              <span><strong>+${r.pts.toFixed(1)} đ</strong> — ${esc(r.text)}</span>
            </label>`;
          }).join("")}
        </div>
      ` : `<textarea class="form-control" style="width:100%;min-height:110px;font-family:var(--mono);" placeholder="Ghi nháp công thức, thay số và kết quả tại đây... (Sau khi nộp bài sẽ hiện lời giải + barem để tự chấm)"></textarea>`}
    </div>
  `).join("");

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Đề thi thử CE224</h1>
        <p class="page-subtitle">Phần 1: 12 Trắc nghiệm (6,0 đ) · Phần 2: 2 Tự luận (4,0 đ)</p>
      </div>
    </div>
    ${stickyBar}
    <h2>Phần 1 — Trắc nghiệm (6,0 điểm)</h2>
    ${mcqHtml}
    <h2>Phần 2 — Tự luận (4,0 điểm)</h2>
    ${essayHtml}
  `;
}

// ==================== VIEW: SUPPLEMENT (A1-A11 & 53-83) ====================
function toggleSuppCheck(id) {
  if (state.suppChecked[id]) delete state.suppChecked[id];
  else state.suppChecked[id] = true;
  saveState();
  renderSupplement();
}

function renderSupplement() {
  const el = document.getElementById("view-supplement");
  const cats = [...new Set(SUPPLEMENT_B.map(q => q.cat))];
  const qLower = suppQuery.trim().toLowerCase();

  let bodyHtml = "";
  if (suppTab === "A") {
    const filteredA = SUPPLEMENT_A.filter(item =>
      !qLower || (item.id + " " + item.ref + " " + item.issue + " " + item.fix).toLowerCase().includes(qLower)
    );
    bodyHtml = `
      <div class="callout callout-warn">
        <strong>Phần A (A1–A11):</strong> Hiệu chỉnh những chỗ thiếu, chưa khớp hoặc <strong>ghi sai</strong> trong bộ 52 câu Studocu cũ (đặc biệt lưu ý <strong>A8: SPI Mode 2</strong>, <strong>A5: Câu 17</strong>, <strong>A6: Câu 24</strong>, <strong>A7: RS-232</strong>).
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Mục</th><th>Câu cũ</th><th>Vấn đề</th><th>Bổ sung / Sửa đúng</th><th>Nguồn</th></tr></thead>
          <tbody>
            ${filteredA.map(item => `
              <tr>
                <td><strong>${esc(item.id)}</strong></td>
                <td>${esc(item.ref)}</td>
                <td>${esc(item.issue)}</td>
                <td>${esc(item.fix)}</td>
                <td>${renderSourceBadge(item.src)}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  } else {
    const filteredB = SUPPLEMENT_B.filter(item => {
      if (suppCat !== "all" && item.cat !== suppCat) return false;
      if (qLower && !(item.id + " " + item.q + " " + item.a).toLowerCase().includes(qLower)) return false;
      return true;
    });
    const doneCount = SUPPLEMENT_B.filter(s => state.suppChecked[s.id]).length;
    bodyHtml = `
      <div style="margin-bottom:10px;font-size:0.9rem;color:var(--text-muted);">
        Đã thuộc <strong>${doneCount}/${SUPPLEMENT_B.length}</strong> câu. Bấm vào từng câu để mở đáp án (active recall).
      </div>
      ${filteredB.map(item => `
        <details class="accordion">
          <summary>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;text-align:left;">
              <input type="checkbox" ${state.suppChecked[item.id] ? "checked" : ""}
                onclick="event.stopPropagation();toggleSuppCheck(${item.id});" title="Đánh dấu đã thuộc" />
              <span class="badge badge-muted">Câu ${item.id}</span>
              <span>${esc(item.q)}</span>
            </div>
          </summary>
          <div class="accordion-body">
            <div style="padding-top:10px;">
              <div style="margin-bottom:6px;">
                <span class="badge badge-info">${esc(item.cat)}</span>
                ${renderSourceBadge(item.src)}
              </div>
              <p style="margin:6px 0 0;">${esc(item.a)}</p>
            </div>
          </div>
        </details>
      `).join("")}
    `;
  }

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Câu hỏi bổ sung CE224 (A1–A11 & 53–83)</h1>
        <p class="page-subtitle">Toàn bộ nội dung từ <code>cau_hoi_on_tap_bo_sung_CE224.md</code>.</p>
      </div>
    </div>

    <div class="pill-bar">
      <button class="pill ${suppTab === "B" ? "active" : ""}" onclick="suppTab='B';renderSupplement();">Phần B: Câu mới 53–83</button>
      <button class="pill ${suppTab === "A" ? "active" : ""}" onclick="suppTab='A';renderSupplement();">Phần A: Hiệu chỉnh A1–A11</button>
    </div>

    <div class="filter-bar">
      <input type="search" placeholder="Tìm trong phần này..." value="${esc(suppQuery)}"
        oninput="suppQuery=this.value;renderSupplement();" style="flex:1;min-width:180px;" />
      ${suppTab === "B" ? `
        <select onchange="suppCat=this.value;renderSupplement();">
          <option value="all" ${suppCat === "all" ? "selected" : ""}>Tất cả nhóm</option>
          ${cats.map(c => `<option value="${esc(c)}" ${suppCat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
        </select>` : ""}
    </div>

    ${bodyHtml}
  `;
}

// ==================== VIEW: FLASHCARDS ====================
function getFilteredFlashcards() {
  return FLASHCARDS.filter(f => {
    if (fcCat !== "all" && f.cat !== fcCat) return false;
    if (fcOnlyNeedReview && state.fcMastered[f.id] === true) return false;
    return true;
  });
}

function flipFlashcard() {
  fcFlipped = !fcFlipped;
  const card = document.getElementById("activeFlashcard");
  if (card) card.classList.toggle("flipped", fcFlipped);
}

function moveFlashcard(delta) {
  const list = getFilteredFlashcards();
  if (!list.length) return;
  fcIndex = (fcIndex + delta + list.length) % list.length;
  fcFlipped = false;
  renderFlashcards();
}

function markFlashcard(status) {
  const list = getFilteredFlashcards();
  if (!list.length) return;
  const cur = list[fcIndex];
  state.fcMastered[cur.id] = status;
  saveState();
  showToast(status ? "Đã đánh dấu: Đã nhớ ✓" : "Đã đánh dấu: Cần ôn lại");
  if (fcOnlyNeedReview && status) {
    fcIndex = Math.max(0, Math.min(fcIndex, getFilteredFlashcards().length - 1));
  } else {
    fcIndex = (fcIndex + 1) % list.length;
  }
  fcFlipped = false;
  renderFlashcards();
}

function renderFlashcards() {
  const el = document.getElementById("view-flashcards");
  const cats = [...new Set(FLASHCARDS.map(f => f.cat))];
  const list = getFilteredFlashcards();
  if (fcIndex >= list.length) fcIndex = 0;

  const masteredCount = FLASHCARDS.filter(f => state.fcMastered[f.id] === true).length;

  let stageHtml = `<div class="card"><p style="color:var(--text-muted);">Không còn thẻ nào trong bộ lọc hiện tại. Tuyệt vời!</p></div>`;
  if (list.length) {
    const f = list[fcIndex];
    const st = state.fcMastered[f.id];
    const stBadge = st === true
      ? `<span class="badge badge-success">Đã nhớ</span>`
      : st === false
        ? `<span class="badge badge-danger">Cần ôn lại</span>`
        : `<span class="badge badge-muted">Chưa đánh giá</span>`;

    stageHtml = `
      <div class="flashcard-stage">
        <div id="activeFlashcard" class="flashcard ${fcFlipped ? "flipped" : ""}" onclick="flipFlashcard()">
          <div class="flashcard-face">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-info">${esc(f.cat)}</span>
              ${stBadge}
            </div>
            <div class="flashcard-body">${esc(f.front)}</div>
            <div class="flashcard-hint">Bấm vào thẻ hoặc nhấn <code>Space</code> để xem đáp án · (${fcIndex + 1}/${list.length})</div>
          </div>
          <div class="flashcard-face flashcard-back">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-week">Đáp án</span>
              <span class="badge badge-muted">${fcIndex + 1}/${list.length}</span>
            </div>
            <div class="flashcard-body" style="white-space:pre-line;">${esc(f.back)}</div>
            <div class="flashcard-hint">Phím tắt: <code>←</code>/<code>→</code> chuyển thẻ · <code>1</code> cần ôn · <code>2</code> đã nhớ</div>
          </div>
        </div>
      </div>

      <div class="fc-controls">
        <button class="btn" onclick="moveFlashcard(-1)">← Trước</button>
        <button class="btn btn-danger" onclick="markFlashcard(false)">1 · Cần ôn lại</button>
        <button class="btn btn-primary" onclick="flipFlashcard()">🔄 Lật thẻ</button>
        <button class="btn btn-success" onclick="markFlashcard(true)">2 · Đã nhớ</button>
        <button class="btn" onclick="moveFlashcard(1)">Sau →</button>
      </div>
    `;
  }

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Flashcards (${FLASHCARDS.length} thẻ)</h1>
        <p class="page-subtitle">Đã nhớ <strong>${masteredCount}/${FLASHCARDS.length}</strong> thẻ.</p>
      </div>
    </div>

    <div class="filter-bar">
      <select onchange="fcCat=this.value;fcIndex=0;fcFlipped=false;renderFlashcards();">
        <option value="all" ${fcCat === "all" ? "selected" : ""}>Tất cả chủ đề</option>
        ${cats.map(c => `<option value="${esc(c)}" ${fcCat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
      </select>
      <label style="display:flex;align-items:center;gap:6px;font-size:0.88rem;cursor:pointer;">
        <input type="checkbox" ${fcOnlyNeedReview ? "checked" : ""} onchange="fcOnlyNeedReview=this.checked;fcIndex=0;fcFlipped=false;renderFlashcards();" />
        Chỉ xem thẻ chưa nhớ
      </label>
    </div>

    ${stageHtml}
  `;
}

// ==================== VIEW: CALCULATORS ====================
function renderCalculators() {
  const el = document.getElementById("view-calculators");
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Công cụ tính toán tương tác (trình bày từng bước)</h1>
        <p class="page-subtitle">Tự động sinh lời giải theo mẫu tự luận: <strong>Công thức → Thay số → Kết quả + đơn vị → Nhận xét</strong>.</p>
      </div>
    </div>

    <!-- 1. CLOCK & PWM -->
    <div class="card">
      <h2>1. Cây Clock STM32F407, Timer & PWM (Tuần 2, 4)</h2>
      <div class="form-grid">
        <div class="form-field"><label>HSE (MHz)</label><input id="c_hse" type="number" class="form-control" value="8" oninput="calcClock()" /></div>
        <div class="form-field"><label>PLLM</label><input id="c_m" type="number" class="form-control" value="8" oninput="calcClock()" /></div>
        <div class="form-field"><label>PLLN</label><input id="c_n" type="number" class="form-control" value="336" oninput="calcClock()" /></div>
        <div class="form-field"><label>PLLP</label><select id="c_p" class="form-control" onchange="calcClock()"><option value="2" selected>2</option><option value="4">4</option><option value="6">6</option><option value="8">8</option></select></div>
        <div class="form-field"><label>AHB chia</label><select id="c_ahb" class="form-control" onchange="calcClock()"><option value="1" selected>/1</option><option value="2">/2</option><option value="4">/4</option></select></div>
        <div class="form-field"><label>APB1 chia</label><select id="c_apb1" class="form-control" onchange="calcClock()"><option value="1">/1</option><option value="2">/2</option><option value="4" selected>/4</option><option value="8">/8</option></select></div>
        <div class="form-field"><label>APB2 chia</label><select id="c_apb2" class="form-control" onchange="calcClock()"><option value="1">/1</option><option value="2" selected>/2</option><option value="4">/4</option><option value="8">/8</option></select></div>
        <div class="form-field"><label>f_PWM đích (kHz)</label><input id="c_pwmf" type="number" class="form-control" value="20" oninput="calcClock()" /></div>
      </div>
      <div id="clockResult" class="result-box"></div>
    </div>

    <!-- 2. CACHE & AMAT -->
    <div class="card">
      <h2>2. Tách trường địa chỉ Cache & So sánh AMAT (Tuần 3)</h2>
      <div class="form-grid">
        <div class="form-field"><label>m (bit địa chỉ)</label><input id="ca_m" type="number" class="form-control" value="32" oninput="calcCache()" /></div>
        <div class="form-field"><label>S (số tập)</label><input id="ca_s" type="number" class="form-control" value="8" oninput="calcCache()" /></div>
        <div class="form-field"><label>E (dòng/tập)</label><input id="ca_e" type="number" class="form-control" value="1" oninput="calcCache()" /></div>
        <div class="form-field"><label>B (byte/khối)</label><input id="ca_b" type="number" class="form-control" value="8" oninput="calcCache()" /></div>
      </div>
      <div id="cacheFieldResult" class="result-box" style="margin-bottom:14px;"></div>

      <h3>So sánh AMAT (3 cấu hình)</h3>
      <div class="form-grid">
        <div class="form-field"><label>Miss cost (chu kỳ)</label><input id="am_mc" type="number" class="form-control" value="20" oninput="calcCache()" /></div>
        <div class="form-field"><label>Cấu hình 1 (KB / miss% / hit)</label><input id="am_1" type="text" class="form-control" value="2, 15, 2" oninput="calcCache()" /></div>
        <div class="form-field"><label>Cấu hình 2 (KB / miss% / hit)</label><input id="am_2" type="text" class="form-control" value="4, 6.5, 3" oninput="calcCache()" /></div>
        <div class="form-field"><label>Cấu hình 3 (KB / miss% / hit)</label><input id="am_3" type="text" class="form-control" value="8, 5.565, 4" oninput="calcCache()" /></div>
      </div>
      <div id="amatResult" class="result-box"></div>
    </div>

    <!-- 3. ADC & LED RESISTOR -->
    <div class="card">
      <h2>3. ADC, Nyquist & Điện trở LED (Tuần 1, 4)</h2>
      <div class="form-grid">
        <div class="form-field"><label>Số bit ADC (n)</label><input id="ad_n" type="number" class="form-control" value="12" oninput="calcAdc()" /></div>
        <div class="form-field"><label>Vref (V)</label><input id="ad_vref" type="number" step="0.1" class="form-control" value="3.3" oninput="calcAdc()" /></div>
        <div class="form-field"><label>Giá trị raw</label><input id="ad_raw" type="number" class="form-control" value="1234" oninput="calcAdc()" /></div>
        <div class="form-field"><label>f tín hiệu (Hz)</label><input id="ad_f" type="number" class="form-control" value="1000" oninput="calcAdc()" /></div>
      </div>
      <div id="adcResult" class="result-box"></div>
    </div>

    <!-- 4. AMDAHL & INTERCONNECT -->
    <div class="card">
      <h2>4. Định luật Amdahl & Crossbar vs Omega (Tuần 7)</h2>
      <div class="form-grid">
        <div class="form-field"><label>P song song (%)</label><input id="amd_p" type="number" step="1" min="0" max="99.9" class="form-control" value="90" oninput="calcAmdahl()" /></div>
        <div class="form-field"><label>Số lõi (N)</label><input id="amd_n" type="number" min="1" class="form-control" value="8" oninput="calcAmdahl()" /></div>
        <div class="form-field"><label>n (Crossbar vs Omega)</label><input id="net_n" type="number" min="2" class="form-control" value="64" oninput="calcAmdahl()" /></div>
      </div>
      <div id="amdahlResult" class="result-box"></div>
    </div>

    <!-- 5. UART & I2C/CAN ARBITRATION -->
    <div class="card">
      <h2>5. UART Frame & Phân xử I²C / CAN theo từng bit (Tuần 8)</h2>
      <div class="form-grid">
        <div class="form-field"><label>Baud rate</label><input id="u_baud" type="number" class="form-control" value="115200" oninput="calcComm()" /></div>
        <div class="form-field"><label>Data bits</label><select id="u_data" class="form-control" onchange="calcComm()"><option>7</option><option selected>8</option><option>9</option></select></div>
        <div class="form-field"><label>Parity</label><select id="u_par" class="form-control" onchange="calcComm()"><option value="0" selected>None (0)</option><option value="1">Even/Odd (1)</option></select></div>
        <div class="form-field"><label>Stop bits</label><select id="u_stop" class="form-control" onchange="calcComm()"><option value="1" selected>1</option><option value="2">2</option></select></div>
      </div>
      <div id="uartResult" class="result-box" style="margin-bottom:14px;"></div>

      <h3>Mô phỏng phân xử bit trội 0 (I²C 7-bit hoặc CAN 11-bit)</h3>
      <div class="form-grid">
        <div class="form-field"><label>Địa chỉ / ID 1 (hex)</label><input id="arb_1" type="text" class="form-control mono" value="0x2A" oninput="calcComm()" /></div>
        <div class="form-field"><label>Địa chỉ / ID 2 (hex)</label><input id="arb_2" type="text" class="form-control mono" value="0x28" oninput="calcComm()" /></div>
        <div class="form-field"><label>Số bit hiển thị</label><select id="arb_bits" class="form-control" onchange="calcComm()"><option value="7" selected>7-bit (I²C)</option><option value="11">11-bit (CAN)</option></select></div>
      </div>
      <div id="arbResult" class="result-box"></div>
    </div>
  `;

  calcClock();
  calcCache();
  calcAdc();
  calcAmdahl();
  calcComm();
}

function calcClock() {
  const hse = +document.getElementById("c_hse").value || 8;
  const m = +document.getElementById("c_m").value || 8;
  const n = +document.getElementById("c_n").value || 336;
  const p = +document.getElementById("c_p").value || 2;
  const ahb = +document.getElementById("c_ahb").value || 1;
  const apb1 = +document.getElementById("c_apb1").value || 4;
  const apb2 = +document.getElementById("c_apb2").value || 2;
  const pwmf = +document.getElementById("c_pwmf").value || 20;

  const sysclk = (hse * n) / (m * p);
  const hclk = sysclk / ahb;
  const pclk1 = hclk / apb1;
  const pclk2 = hclk / apb2;
  const tim1 = apb2 === 1 ? pclk2 : 2 * pclk2;
  const tim2 = apb1 === 1 ? pclk1 : 2 * pclk1;
  const psc1us = tim2 - 1;
  const prod = Math.round((tim2 * 1000) / pwmf);
  const adcMinDiv = [2, 4, 6, 8].find(d => pclk2 / d <= 36) || 8;

  // find up to 3 nice pairs (PSC, ARR) with ARR+1 >= 100
  const pairs = [];
  for (const div of [1, 2, 4, 10, 21, 42]) {
    if (prod % div === 0) {
      const arr1 = prod / div;
      if (arr1 >= 100 && arr1 <= 65536) {
        pairs.push(`PSC=${div - 1}, ARR=${arr1 - 1} (${arr1} mức)`);
      }
    }
    if (pairs.length >= 3) break;
  }

  document.getElementById("clockResult").innerHTML = `
    <div class="result-step"><strong>SYSCLK</strong> = ${hse} × ${n} / (${m} × ${p}) = <span class="result-highlight">${sysclk.toFixed(2)} MHz</span> → <strong>HCLK</strong> = ${hclk.toFixed(2)} MHz</div>
    <div class="result-step"><strong>PCLK1 (APB1)</strong> = ${pclk1.toFixed(2)} MHz → <strong>TIM2/TIM3 (APB1)</strong> = <span class="result-highlight">${tim2.toFixed(2)} MHz</span> ${apb1 !== 1 ? "(nhân 2 vì chia ≠ 1)" : ""}</div>
    <div class="result-step"><strong>PCLK2 (APB2)</strong> = ${pclk2.toFixed(2)} MHz → <strong>TIM1/TIM8 (APB2)</strong> = <span class="result-highlight">${tim1.toFixed(2)} MHz</span> ${apb2 !== 1 ? "(nhân 2 vì chia ≠ 1)" : ""}</div>
    <div class="result-step"><strong>PSC cho TIM2 = 1 tick/µs:</strong> <code>${tim2} − 1 = ${Math.round(psc1us)}</code> · <strong>ADCCLK ≤ 36 MHz:</strong> chia ≥ <code>/${adcMinDiv}</code> (${(pclk2 / adcMinDiv).toFixed(1)} MHz)</div>
    <div class="result-step"><strong>PWM ${pwmf} kHz trên TIM3 (APB1):</strong> <code>(PSC+1)(ARR+1) = ${prod}</code> → Gợi ý: ${pairs.length ? pairs.join(" · ") : "tự phân tích ước số của " + prod}</div>
  `;
}

function calcCache() {
  const m = +document.getElementById("ca_m").value || 32;
  const S = +document.getElementById("ca_s").value || 8;
  const E = +document.getElementById("ca_e").value || 1;
  const B = +document.getElementById("ca_b").value || 8;

  const s = Math.log2(S);
  const b = Math.log2(B);
  const t = m - s - b;
  const C = S * E * B;

  document.getElementById("cacheFieldResult").innerHTML = `
    <div class="result-step"><strong>Công thức:</strong> s = log₂(S), b = log₂(B), t = m − s − b, C = S × E × B</div>
    <div class="result-step"><strong>Kết quả:</strong> <code>s = ${s.toFixed(2).replace(/\.00$/, "")} bit</code> · <code>b = ${b.toFixed(2).replace(/\.00$/, "")} bit</code> · <code>t = ${t.toFixed(2).replace(/\.00$/, "")} bit</code> · <span class="result-highlight">C = ${C} B (${(C / 1024).toFixed(3).replace(/\.?0+$/, "")} KB)</span></div>
  `;

  const mc = +document.getElementById("am_mc").value || 20;
  const cfgs = ["am_1", "am_2", "am_3"].map(id => {
    const parts = (document.getElementById(id).value || "").split(",").map(x => parseFloat(x.trim()));
    if (parts.length < 3 || parts.some(isNaN)) return null;
    const [kb, missPct, hit] = parts;
    const miss = missPct / 100;
    const amat = (1 - miss) * hit + miss * mc;
    return { kb, missPct, hit, amat };
  }).filter(Boolean);

  if (!cfgs.length) {
    document.getElementById("amatResult").innerHTML = "Nhập theo định dạng: <code>KB, miss%, hit_cost</code>";
    return;
  }
  const best = cfgs.reduce((a, b) => a.amat <= b.amat ? a : b);
  document.getElementById("amatResult").innerHTML = `
    <div class="result-step"><strong>Công thức:</strong> <code>AMAT = (1 − miss) × hit_cost + miss × miss_cost</code> (miss_cost = ${mc} chu kỳ)</div>
    ${cfgs.map(c => `<div class="result-step">${c.kb} KB: (1 − ${(c.missPct / 100).toFixed(5).replace(/0+$/, "")})×${c.hit} + ${(c.missPct / 100).toFixed(5).replace(/0+$/, "")}×${mc} = <strong class="${c === best ? "result-highlight" : ""}">${c.amat.toFixed(3)} chu kỳ ${c === best ? "← TỐI ƯU" : ""}</strong></div>`).join("")}
  `;
}

function calcAdc() {
  const n = +document.getElementById("ad_n").value || 12;
  const vref = +document.getElementById("ad_vref").value || 3.3;
  const raw = +document.getElementById("ad_raw").value || 0;
  const f = +document.getElementById("ad_f").value || 1000;
  const steps = Math.pow(2, n);
  const lsb = vref / steps;
  const vin = raw * lsb;
  document.getElementById("adcResult").innerHTML = `
    <div class="result-step"><strong>LSB</strong> = ${vref} / 2<sup>${n}</sup> = ${vref} / ${steps} = <span class="result-highlight">${(lsb * 1000).toFixed(3)} mV</span> (sai số lượng tử tối đa: ±${(lsb * 500).toFixed(3)} mV)</div>
    <div class="result-step"><strong>Vin</strong> = raw × LSB = ${raw} × ${(lsb * 1000).toFixed(3)} mV = <span class="result-highlight">${vin.toFixed(3)} V</span></div>
    <div class="result-step"><strong>Nyquist (tín hiệu ${f} Hz):</strong> f<sub>s</sub> ≥ 2 × ${f} = <span class="result-highlight">${2 * f} Hz</span></div>
  `;
}

function calcAmdahl() {
  const pPct = Math.min(99.99, Math.max(0, +document.getElementById("amd_p").value || 90));
  const P = pPct / 100;
  const N = Math.max(1, +document.getElementById("amd_n").value || 8);
  const S = 1 / ((1 - P) + P / N);
  const Smax = 1 / (1 - P);
  const netN = Math.max(2, +document.getElementById("net_n").value || 64);
  const cross = netN * netN;
  const omega = (netN / 2) * Math.log2(netN);

  document.getElementById("amdahlResult").innerHTML = `
    <div class="result-step"><strong>Amdahl:</strong> S(${N}) = 1 / [(1 − ${P.toFixed(2)}) + ${P.toFixed(2)}/${N}] = <span class="result-highlight">${S.toFixed(3)}×</span> · <strong>Trần (N → ∞):</strong> 1 / (1 − ${P.toFixed(2)}) = <span class="result-highlight">${Smax.toFixed(3)}×</span></div>
    <div class="result-step"><strong>Crossbar vs Omega (n = ${netN}):</strong> Crossbar = n² = <strong>${cross.toLocaleString("vi-VN")}</strong> điểm giao · Omega = (n/2)·log₂n = <strong>${Math.round(omega).toLocaleString("vi-VN")}</strong> chuyển mạch 2×2</div>
  `;
}

function calcComm() {
  const baud = +document.getElementById("u_baud").value || 115200;
  const data = +document.getElementById("u_data").value || 8;
  const par = +document.getElementById("u_par").value || 0;
  const stop = +document.getElementById("u_stop").value || 1;
  const bitsPerByte = 1 + data + par + stop;
  const tByteSec = bitsPerByte / baud;
  const throughput = baud / bitsPerByte;

  document.getElementById("uartResult").innerHTML = `
    <div class="result-step"><strong>Số bit/khung:</strong> 1 (start) + ${data} (data) + ${par} (parity) + ${stop} (stop) = <strong>${bitsPerByte} bit/byte</strong></div>
    <div class="result-step"><strong>Thời gian truyền 1 byte:</strong> ${bitsPerByte} / ${baud} = <span class="result-highlight">${tByteSec < 0.001 ? (tByteSec * 1e6).toFixed(1) + " µs" : (tByteSec * 1000).toFixed(3) + " ms"}</span> · <strong>Thông lượng hữu ích:</strong> <span class="result-highlight">${Math.round(throughput).toLocaleString("vi-VN")} byte/s</span></div>
  `;

  const v1 = parseInt((document.getElementById("arb_1").value || "0").trim(), 16);
  const v2 = parseInt((document.getElementById("arb_2").value || "0").trim(), 16);
  const nBits = +document.getElementById("arb_bits").value || 7;
  if (isNaN(v1) || isNaN(v2)) {
    document.getElementById("arbResult").innerHTML = "Nhập địa chỉ hex hợp lệ (vd: <code>0x2A</code>).";
    return;
  }
  const b1 = v1.toString(2).padStart(nBits, "0").slice(-nBits);
  const b2 = v2.toString(2).padStart(nBits, "0").slice(-nBits);
  let diffIdx = -1;
  for (let i = 0; i < nBits; i++) {
    if (b1[i] !== b2[i]) { diffIdx = i; break; }
  }
  const row = (label, bin, winSide) => `
    <div class="bit-row">
      <span style="min-width:86px;font-weight:700;">${esc(label)}</span>
      ${bin.split("").map((bit, i) => {
        let cls = "";
        if (i === diffIdx) cls = winSide ? "bit-win" : "bit-lose";
        return `<span class="bit-cell ${cls}">${bit}</span>`;
      }).join("")}
    </div>`;

  let verdict = "Hai địa chỉ/ID giống hệt nhau.";
  if (diffIdx !== -1) {
    const m1Wins = b1[diffIdx] === "0";
    verdict = `Khác nhau ở <strong>bit thứ ${diffIdx + 1} (từ MSB)</strong>. Bus hoạt động như phép AND (bit trội 0 thắng) → <strong>${m1Wins ? "M1 (" + document.getElementById("arb_1").value + ")" : "M2 (" + document.getElementById("arb_2").value + ")"} THẮNG</strong> và truyền trọn vẹn.`;
  }
  document.getElementById("arbResult").innerHTML = `
    ${row("M1 (" + document.getElementById("arb_1").value + ")", b1, diffIdx !== -1 && b1[diffIdx] === "0")}
    ${row("M2 (" + document.getElementById("arb_2").value + ")", b2, diffIdx !== -1 && b2[diffIdx] === "0")}
    <div class="result-step" style="margin-top:8px;">${verdict}</div>
  `;
}

// ==================== VIEW: TRAPS ====================
function renderTraps() {
  const el = document.getElementById("view-traps");
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Bẫy trắc nghiệm & Điểm không nhất quán</h1>
        <p class="page-subtitle">Tổng hợp mục 7 và mục 10 của <code>agent.md</code>.</p>
      </div>
    </div>

    <div class="grid grid-2">
      ${TRAPS_DATA.map(g => `
        <div class="card">
          <h2>⚠️ ${esc(g.group)}</h2>
          <ul class="clean-list">
            ${g.items.map(it => `<li>${esc(it)}</li>`).join("")}
          </ul>
        </div>
      `).join("")}
    </div>

    <div class="card">
      <h2>📌 Điểm cần lưu ý / không nhất quán trong tài liệu (Mục 10)</h2>
      <ul class="clean-list">
        ${INCONSISTENCIES_DATA.map(it => `<li>${esc(it)}</li>`).join("")}
      </ul>
    </div>
  `;
}

// ==================== VIEW: CHEAT-SHEET (PRINTABLE) ====================
function renderCheatSheet() {
  const el = document.getElementById("view-cheatsheet");
  el.innerHTML = `
    <div class="page-header no-print">
      <div>
        <h1>Cheat-sheet CE224 (Chuẩn in mang vào phòng thi)</h1>
        <p class="page-subtitle">Thi cuối kỳ <strong>được dùng tài liệu giấy</strong>, KHÔNG được dùng thiết bị điện tử. Bấm nút In để xuất PDF / in 1–2 trang A4.</p>
      </div>
      <button class="btn btn-primary" onclick="window.print()">🖨️ In tài liệu giấy / Lưu PDF</button>
    </div>

    <div class="cheatsheet-grid">
      <div class="cs-box">
        <h3>1. STM32F407VET6 "Black" & Cây Clock</h3>
        <div>Cortex-M4F 168 MHz (Harvard sửa đổi: I/D/S-bus, AHB 8×7, ULSI, LQFP-100). V=100 chân, E=512 KB Flash, T=LQFP, 6=−40…85°C. Flash 512 KB · SRAM 112+16 KB · CCM 64 KB (chỉ CPU, DMA cấm).</div>
        <div><code>SYSCLK = HSE×N/(M×P) = 8×336/(8×2) = 168 MHz</code></div>
        <div><code>HCLK = 168 · PCLK1 = 42 (TIM 84) · PCLK2 = 84 (TIM 168)</code></div>
        <div><strong>Nhớ:</strong> APB ≠ /1 ⇒ TIMCLK = 2×PCLK! Đặt <code>FLASH_LATENCY_5</code> TRƯỚC khi tăng clock. ADCCLK ≤ 36 MHz (chia ≥ 4 từ 84). PLL48CK = 48 MHz.</div>
      </div>

      <div class="cs-box">
        <h3>2. Memory Map & Linker Script</h3>
        <table>
          <tr><td><code>0x0000 0000</code></td><td>Code alias (BOOT0-1) · [0]=MSP, [1]=Reset_Handler</td></tr>
          <tr><td><code>0x0800 0000</code></td><td>Flash 512 KB: .isr_vector, .text, .rodata, gốc .data</td></tr>
          <tr><td><code>0x1000 0000</code></td><td>CCM RAM 64 KB (chỉ CPU D-bus, 0 WS, DMA ❌)</td></tr>
          <tr><td><code>0x1FFF 0000</code></td><td>System memory (bootloader ST)</td></tr>
          <tr><td><code>0x2000 0000</code></td><td>SRAM 112+16 KB: .data, .bss, heap↑, stack↓</td></tr>
          <tr><td><code>0x4000 0000</code></td><td>APB1 · <code>0x4001</code> APB2 · <code>0x4002</code> AHB1 (ODR <code>0x4002 0014</code>)</td></tr>
          <tr><td><code>0xE000 0000</code></td><td>SysTick <code>0xE000 E010</code>, NVIC <code>0xE000 E100</code></td></tr>
        </table>
      </div>

      <div class="cs-box">
        <h3>3. Công thức tự luận hay gặp</h3>
        <div>• <strong>PSC:</strong> <code>f_timer / f_mong_muốn − 1</code></div>
        <div>• <strong>PWM:</strong> <code>f = TIMCLK / ((PSC+1)(ARR+1))</code> · <code>duty = CCR/(ARR+1)</code></div>
        <div>• <strong>ADC:</strong> <code>LSB = Vref/2^n</code> (12b, 3,3V ≈ 0,806 mV) · <code>f_s ≥ 2f_max</code></div>
        <div>• <strong>LED:</strong> <code>R_min = (VDD − V_LED)/I_max</code> (vd 3V,2V,18mA → ≥56 Ω)</div>
        <div>• <strong>Cache (m,S,E,B):</strong> <code>s=log2 S, b=log2 B, t=m−s−b, C=S·E·B</code></div>
        <div>• <strong>AMAT:</strong> <code>(1−miss)·hit + miss·miss_cost</code> (có C tối ưu!)</div>
        <div>• <strong>Amdahl:</strong> <code>S(N) = 1/[(1−P)+P/N]</code> · trần <code>1/(1−P)</code></div>
        <div>• <strong>Crossbar vs Omega:</strong> <code>n²</code> vs <code>(n/2)·log₂n</code></div>
        <div>• <strong>UART:</strong> 8N1=10b (115200 → 86,8 µs/B) · 8E2=12b (9600 → 1,25 ms/B)</div>
      </div>

      <div class="cs-box">
        <h3>4. Bảng chân STM32F407 Black cần nhớ</h3>
        <table>
          <tr><td>LED D2 / D3</td><td>PA6 / PA7 (<strong>active-low</strong>: ghi 0 sáng)</td></tr>
          <tr><td>K0 / K1</td><td>PE4 / PE3 (pull-up, nhấn = 0)</td></tr>
          <tr><td>K_UP</td><td>PA0 (pull-down, nhấn = 1, WKUP)</td></tr>
          <tr><td>USART1</td><td>PA9 TX, PA10 RX (AF7, APB2)</td></tr>
          <tr><td>I2C1 (MPU6050)</td><td>PB6 SCL, PB7 SDA (AF4, @0x68) ⚠️</td></tr>
          <tr><td>NRF24L01</td><td>SPI2 PB13-15; CE PB6, CSN PB7 ⚠️</td></tr>
          <tr><td>W25Q16 (2 MB)</td><td>SPI1 PB3-5, CS PB0 (ID: EF 40 15)</td></tr>
          <tr><td>CAN1 / DAC / SWD</td><td>PB8-9 / PA4-5 / PA13-14</td></tr>
        </table>
      </div>

      <div class="cs-box">
        <h3>5. Bộ nhớ & Cache</h3>
        <div>• <strong>SRAM:</strong> 6T/bit, nhanh nhất, không refresh.</div>
        <div>• <strong>DRAM:</strong> 1T1C/bit, refresh ~64 ms (khả biến hơn SRAM, khó WCET).</div>
        <div>• <strong>NOR:</strong> byte, XIP, &lt;10^6 (MCU Flash). <strong>NAND:</strong> khối, rẻ, &lt;10^7 (SD/USB).</div>
        <div>• <strong>ART Accelerator:</strong> prefetch + cache lệnh 64×128b; KHÔNG có data cache.</div>
        <div>• <strong>Write-back + dirty bit:</strong> rủi ro dữ liệu cũ với DMA & đa lõi.</div>
      </div>

      <div class="cs-box">
        <h3>6. Giao tiếp & SPI Mode (Bản ĐÚNG)</h3>
        <div>• <strong>UART:</strong> bất đồng bộ, TTL 3,3V (RS-232 cần MAX232, +3..15V=0, −3..−15V=1).</div>
        <div>• <strong>SPI:</strong> 4 dây, full-duplex, không địa chỉ/ACK. <strong>Mode 0 (0,0)</strong> nghỉ thấp cạnh LÊN · <strong>Mode 1 (0,1)</strong> nghỉ thấp cạnh XUỐNG · <strong>Mode 2 (1,0)</strong> nghỉ cao cạnh <strong>XUỐNG</strong> · <strong>Mode 3 (1,1)</strong> nghỉ cao cạnh LÊN.</div>
        <div>• <strong>I²C:</strong> open-drain + pull-up 4,7 kΩ, ACK xung 9, R=1/W=0, địa chỉ nhỏ thắng.</div>
        <div>• <strong>CAN:</strong> vi sai, bit trội 0 thắng → ID nhỏ thắng. <strong>Ethernet:</strong> CSMA/CD.</div>
        <div>• <strong>IoT:</strong> MQTT (TCP, pub/sub, broker) · CoAP (UDP, REST).</div>
      </div>

      <div class="cs-box">
        <h3>7. Đa lõi, MESI, Spinlock & Real-time</h3>
        <div>• <strong>MESI:</strong> M (Modified), E (Exclusive), S (Shared), I (Invalid). False sharing = 2 biến chung 1 dòng cache.</div>
        <div>• <strong>Spinlock:</strong> <code>LDREX/STREX</code> (STREX trả 0 = OK, 1 = lặp) + <code>__DMB()</code>. <code>volatile</code> KHÔNG đủ cho đa lõi!</div>
        <div>• <strong>Richard anomaly:</strong> định thời đa lõi không đơn điệu (12→13→15→16).</div>
        <div>• <strong>Pipeline M4:</strong> 3 tầng F-D-E, PC = lệnh+4; ngắt tự đẩy R0–R3, R12, LR, PC, xPSR.</div>
      </div>

      <div class="cs-box">
        <h3>8. Design Flow, FSM & Ghi chú [Ngoài slide]</h3>
        <div>• <strong>Waterfall</strong> (1 lần) · <strong>Spiral</strong> (nhiều vòng) · <strong>Successive ref.</strong> (nguyên mẫu) · <strong>V-model</strong> (truy vết, ISO 26262/IEC 62304) · <strong>Agile</strong>. Bảo trì 60–80% chi phí.</div>
        <div>• <strong>FSM:</strong> Mealy (ra theo trạng thái+vào) vs Moore (chỉ trạng thái). Sang C: enum+switch-case, dùng <code>HAL_GetTick()</code>.</div>
        <div>• <strong>[Ngoài slide]</strong> Trạng thái task RTOS: Running/Ready/Blocked. Deadlock: 4 ĐK (Mutual exclusion, Hold&amp;wait, No preemption, Circular wait). Priority inversion → Priority Inheritance/Ceiling.</div>
      </div>
    </div>
  `;
}

// ==================== GLOBAL SEARCH ====================
function handleGlobalSearch(query) {
  const panel = document.getElementById("searchResultsBanner");
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) {
    panel.classList.add("hidden");
    panel.innerHTML = "";
    return;
  }

  const hits = [];
  MCQ_BANK.forEach(m => {
    if ((m.q + " " + m.exp + " " + m.cat).toLowerCase().includes(q)) {
      hits.push({ type: "TN #" + m.id, text: m.q, action: () => { quizFilterWeek = "all"; quizFilterCat = "all"; quizFilterMode = "all"; switchView("quiz"); } });
    }
  });
  SUPPLEMENT_B.forEach(s => {
    if ((s.q + " " + s.a).toLowerCase().includes(q)) {
      hits.push({ type: "Câu " + s.id, text: s.q, action: () => { suppTab = "B"; suppQuery = query; switchView("supplement"); } });
    }
  });
  SUPPLEMENT_A.forEach(a => {
    if ((a.id + " " + a.ref + " " + a.fix + " " + a.issue).toLowerCase().includes(q)) {
      hits.push({ type: a.id, text: `${a.ref}: ${a.issue}`, action: () => { suppTab = "A"; suppQuery = query; switchView("supplement"); } });
    }
  });
  FLASHCARDS.forEach(f => {
    if ((f.front + " " + f.back).toLowerCase().includes(q)) {
      hits.push({ type: "Thẻ #" + f.id, text: f.front, action: () => { fcCat = "all"; fcOnlyNeedReview = false; fcIndex = FLASHCARDS.indexOf(f); switchView("flashcards"); } });
    }
  });

  window._searchHits = hits.slice(0, 10);
  panel.classList.remove("hidden");
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong>Kết quả tìm nhanh cho "${esc(query)}" (${hits.length} khớp)</strong>
      <button class="btn btn-sm btn-ghost" onclick="document.getElementById('globalSearchInput').value='';handleGlobalSearch('');">Đóng</button>
    </div>
    ${window._searchHits.length
      ? window._searchHits.map((h, i) => `
          <div class="search-item" onclick="window._searchHits[${i}].action();document.getElementById('searchResultsBanner').classList.add('hidden');">
            <span class="badge badge-info" style="margin-right:6px;">${esc(h.type)}</span>
            <span>${esc(h.text)}</span>
          </div>`).join("")
      : `<div style="color:var(--text-muted);font-size:0.88rem;">Không tìm thấy nội dung phù hợp.</div>`
    }
  `;
}

// ==================== INIT & EVENTS ====================
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(state.theme || "light");

  // Nav buttons
  document.querySelectorAll("#mainNav .nav-item").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // Theme toggles
  const toggleTheme = () => applyTheme(state.theme === "dark" ? "light" : "dark");
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("themeToggleMobile").addEventListener("click", toggleTheme);

  // Mobile sidebar
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
    backdrop.classList.toggle("open");
  });
  backdrop.addEventListener("click", () => {
    sidebar.classList.remove("open");
    backdrop.classList.remove("open");
  });

  // Global search
  document.getElementById("globalSearchInput").addEventListener("input", e => handleGlobalSearch(e.target.value));

  // Reset progress
  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    if (confirm("Xoá toàn bộ tiến độ trắc nghiệm, flashcard, câu bổ sung và lịch sử thi thử?")) {
      const t = state.theme;
      state = { theme: t, quizAnswers: {}, quizBookmarks: {}, suppChecked: {}, fcMastered: {}, examHistory: [] };
      saveState();
      switchView(currentView);
      showToast("Đã reset toàn bộ tiến độ!");
    }
  });

  // Keyboard shortcuts for flashcards
  document.addEventListener("keydown", e => {
    if (currentView !== "flashcards") return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (e.code === "Space") { e.preventDefault(); flipFlashcard(); }
    else if (e.code === "ArrowRight") moveFlashcard(1);
    else if (e.code === "ArrowLeft") moveFlashcard(-1);
    else if (e.key === "1") markFlashcard(false);
    else if (e.key === "2") markFlashcard(true);
  });

  renderDashboard();
});
