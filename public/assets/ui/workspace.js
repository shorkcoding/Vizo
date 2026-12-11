/** Views only: escaped view models in, HTML out; no requests, database or grading. */
import { escapeHtml as esc, formatDate as fmt, button as btn, link as href, pageHeading as title, emptyState as empty, stateBadge as badge } from "./components.js";
import { scoreLabels } from "./reporting.js";
function renderHome(user) {
  return `<div class="home-title"><h1>Một không gian.<br>Nhiều hành trình học tập.</h1><p>Bắt đầu từ vai trò của bạn. Lớp học, bài tập và kết quả luôn được kết nối trong Vizo.</p></div><div class="role-grid"><section class="role-block"><h2>Học sinh</h2><p>Tham gia lớp, làm bài và xem lại điều mình đã học.</p>${href(user?.role === "student" ? "Vào sảnh học sinh" : "Vào học tập", user?.role === "student" ? "student" : "login/student", "primary")}</section><section class="role-block"><h2>Giáo viên</h2><p>Tạo lớp, giao bài và theo dõi tiến trình của học sinh.</p>${href(user?.role === "teacher" ? "Vào sảnh giáo viên" : "Vào dạy học", user?.role === "teacher" ? "dashboard" : "login/teacher", "primary")}</section></div>`;
}
function renderClassList(data, user) {
  return data.classes.length ? `<ul class="class-list">${data.classes.map((c) => `<li><div><h3>${esc(c.name)}</h3><span class="small">${c.member_count} học sinh · ${c.is_active ? "Đang hoạt động" : "Đã lưu trữ"}</span><div class="small">Mã lớp: <strong>${esc(c.code)}</strong></div></div>${user.role === "teacher" && c.is_active ? btn("Giao bài", "assign", `data-class="${c.id}"`, "small-btn") : ""}</li>`).join("")}</ul>` : empty("Chưa có lớp học", user.role === "teacher" ? "Tạo lớp để mời học sinh và giao bài." : "Nhập mã lớp do giáo viên chia sẻ để bắt đầu.");
}
function assignmentState(ce, serverMs) {
  const t = serverMs;
  if (ce.opens_at && t < Date.parse(ce.opens_at)) return ["Chưa mở", ""];
  if (ce.closes_at && t >= Date.parse(ce.closes_at)) return ["Đã đóng", ""];
  return ["Đang mở", "success"];
}
function renderAssignments(data, user, serverMs) {
  if (user.role === "teacher") return renderTeacherAssignments(data, serverMs);
  return data.assignments.length ? data.assignments.map((ce) => {
    const [label, type] = assignmentState(ce, serverMs), own = data.attempts.filter((a) => a.class_exam_id === ce.id), latest = [...own].sort((a, b) => b.id - a.id)[0], active = latest?.status === "in_progress" && Date.parse(latest.deadline_at) > serverMs;
    return `<article class="assignment"><div>${badge(label, type)}<h3>${esc(ce.title)}</h3><p>${esc(ce.class_name)} · ${ce.question_count} câu · ${ce.duration_minutes} phút</p><p>Hạn kết thúc: ${ce.closes_at ? fmt(ce.closes_at) : "Không giới hạn lịch phòng"}</p><p>${latest ? active ? "Bạn có bài đang làm." : latest.status === "locked" ? "Lượt thi của bạn đã khóa." : "Bạn đã dùng lượt thi trong lần giao này." : "Bạn chưa bắt đầu bài thi."}</p></div>${href(latest ? active ? "Tiếp tục làm bài" : latest.status === "in_progress" ? "Kiểm tra bài làm" : "Xem bài làm" : "Xem phòng chờ", latest ? `attempt/${latest.id}` : `wait/${ce.id}`, active ? "primary" : "")}</article>`;
  }).join("") : empty("Chưa có bài được giao", "Bài tập sẽ xuất hiện khi giáo viên giao cho lớp của bạn.");
}
function renderTeacherAssignments(data, serverMs) {
  if (!data.assignments.length) return empty("Chưa có bài được giao", "Chọn một đề đã xuất bản và giao cho lớp.");
  const rows = data.assignments.map((ce) => {
    const completed = Number(ce.completed_count), total = Number(ce.member_count);
    const [state, type] = assignmentState(ce, serverMs);
    return { ce, completed, total, state, type };
  });
  return `<div class="teacher-assignments-table table-wrap" role="region" aria-label="Bài đã giao và tiến trình từng lớp" tabindex="0"><table><caption>Đã nộp: số học sinh hiện tại đã nộp bài / sĩ số lớp. Mỗi lần giao được theo dõi riêng.</caption><thead><tr><th>Bài thi</th><th>Lớp</th><th>Đã nộp</th><th>Hạn kết thúc</th><th>Kết quả</th></tr></thead><tbody>${rows.map(({ ce, completed, total, state, type }) => `<tr><td><strong>${esc(ce.title)}</strong><small>${ce.question_count} câu · ${ce.duration_minutes} phút</small><button class="copy-room" type="button" data-action="copy-room" data-code="${esc(ce.room_code)}" aria-label="Sao chép mã phòng ${esc(ce.room_code)}">${esc(ce.room_code)} · Sao chép</button></td><td>${esc(ce.class_name)}<div>${badge(state, type)}</div></td><td><span class="completion-value">${completed}/${total}</span>${total ? `<progress class="completion-bar" max="${total}" value="${completed}" aria-label="${completed} trong ${total} học sinh đã nộp"></progress>` : ""}</td><td>${ce.closes_at ? fmt(ce.closes_at) : "Không giới hạn"}</td><td>${href("Xem kết quả", `results/${ce.id}`, "small-btn")}</td></tr>`).join("")}</tbody></table></div><div class="teacher-assignments-mobile">${rows.map(({ ce, completed, total, state, type }) => `<article class="assignment"><div>${badge(state, type)}<h3>${esc(ce.title)}</h3><p>${esc(ce.class_name)} · ${completed}/${total} thành viên đã nộp lần giao này</p><p>Hạn kết thúc: ${ce.closes_at ? fmt(ce.closes_at) : "Không giới hạn"}</p><button class="copy-room" type="button" data-action="copy-room" data-code="${esc(ce.room_code)}">${esc(ce.room_code)} · Sao chép mã phòng</button></div>${href("Xem kết quả", `results/${ce.id}`)}</article>`).join("")}</div>`;
}
function renderDashboard(data, user, selectedAssignment, serverMs) {
  return title("Sảnh giáo viên", "Theo dõi lớp học, giao bài và hỗ trợ đúng lúc.", btn("Cập nhật", "reload") + btn("Tạo lớp học", "new-class") + href("Tạo đề thi", "new-exam", "primary")) + `<div class="workspace-grid"><div><section class="panel"><div class="section-head"><h2>Bài đã giao</h2>${btn("Giao bài cho lớp", "assign", "", "small-btn")}</div>${renderAssignments(data, user, serverMs)}</section><section class="section"><div class="section-head"><h2>Lớp học của bạn</h2><a href="#/classes">Xem tất cả</a></div><div class="panel">${renderClassList(data, user)}</div></section></div><aside><section class="panel" aria-labelledby="histogram-title"><h2 id="histogram-title">Phổ điểm</h2><label class="field dashboard-filter" for="histogram-assignment">Phạm vi thống kê<select id="histogram-assignment"><option value="">Tất cả lần giao & lịch sử</option>${data.assignments.map((a) => `<option value="${a.id}" ${a.id === selectedAssignment ? "selected" : ""}>${esc(a.title)} · ${esc(a.class_name)} · ${esc(a.room_code)}</option>`).join("")}</select></label><div id="dashboard-chart-content"></div></section><p class="small dashboard-credit">Credit còn lại: <strong>${user.credits}</strong>. Mỗi lượt thi mới dùng 1 credit; tiếp tục cùng lượt không trừ thêm.</p></aside></div>`;
}
function renderChartContent(stats, selectedAssignment) {
  return `<p class="small" role="status">${stats.submitted_count} lượt đã nộp · thang điểm 10.<br>Mỗi lượt thi được tính một lần.</p>${stats.legacy_submitted_count ? `<p class="small">Bao gồm ${stats.legacy_submitted_count} lượt lịch sử chưa xác định lớp.</p>` : ""}${stats.unscored_submitted_count ? `<p class="small">${stats.unscored_submitted_count} lượt chưa có điểm, chưa đưa vào phổ điểm.</p>` : ""}${stats.scored_submitted_count ? '<div class="chart-box"><canvas id="histogram" role="img" aria-label="Biểu đồ phổ điểm; mở bảng số liệu ngay bên dưới để đọc chi tiết"></canvas></div><details class="chart-data-table"><summary>Xem bảng số liệu phổ điểm</summary><table><caption>Số lượt đã nộp có điểm theo từng khoảng điểm</caption><thead><tr><th scope="col">Khoảng điểm</th><th scope="col">Số lượt</th></tr></thead><tbody>' + scoreLabels.map((label, i) => `<tr><th scope="row">${label}</th><td>${stats.histogram[i]}</td></tr>`).join("") + "</tbody></table></details>" : empty("Chưa có điểm", "Biểu đồ xuất hiện khi học sinh nộp bài và có điểm.")}<div class="metric-line"><div><strong>${stats.submitted_count}</strong><span>Lượt đã nộp</span></div><div><strong>${stats.active_count}</strong><span>Đang làm</span></div></div><p class="dashboard-stat-caption">${selectedAssignment ? "Chỉ tính lượt thuộc lần giao đã chọn." : "Bao gồm lịch sử. Không tự gán lượt cũ vào lớp."}</p>`;
}
function renderStudent(data, user, serverMs) {
  return title("Sảnh học sinh", `Chào ${esc(user.full_name)}, bạn muốn bắt đầu từ đâu?`, btn("Tham gia lớp", "join-class")) + `<div class="student-grid"><section class="panel entry-panel"><h2>Vào phòng thi</h2><p>Nhập mã phòng giáo viên cung cấp.<br>Kiểm tra thông tin bài thi trước khi bắt đầu.</p><form id="room-form"><label class="field">Mã phòng thi<div class="entry-form"><input class="form-control" name="code" placeholder="Ví dụ: VIZO-PHP01" maxlength="20" required><button class="btn primary" type="submit">Vào phòng</button></div></label><p class="form-error" role="alert"></p></form></section><section class="panel"><h2>Lớp học của bạn</h2>${renderClassList(data, user)}</section></div><section class="section"><div class="section-head"><h2>Bài tập được giao</h2><a href="#/history">Xem bài đã làm</a></div>${renderAssignments(data, user, serverMs)}</section>`;
}
function renderExamList(data) {
  return title("Đề thi", "Tạo đề trắc nghiệm rồi giao cho lớp.", href("Tạo đề thi", "new-exam", "primary")) + `<section class="panel">${data.exams.length ? data.exams.map((e) => `<article class="assignment"><div>${badge(e.is_published ? "Đã xuất bản" : "Bản nháp", e.is_published ? "success" : "")}<h3>${esc(e.title)}</h3><p>${e.question_count} câu · ${e.duration_minutes} phút · Mã đề ${esc(e.exam_code)} · Phiên bản ${e.version_number}</p></div>${e.is_published ? btn("Giao cho lớp", "assign", `data-exam="${e.id}"`) : '<span class="small">Đề này chưa mở cho học sinh.</span>'}</article>`).join("") : empty("Chưa có đề thi", "Tạo đề đầu tiên với bốn phương án cho mỗi câu.")}</section>`;
}
function renderClassPage(data, user) {
  return title(user.role === "teacher" ? "Lớp học" : "Lớp của bạn", "Mã lớp dùng để tham gia lớp; mã phòng dùng để mở một bài thi.", btn(user.role === "teacher" ? "Tạo lớp học" : "Tham gia lớp", user.role === "teacher" ? "new-class" : "join-class", "", "primary")) + `<section class="panel">${renderClassList(data, user)}</section>`;
}
function renderNewClass() {
  return `<div class="editor">${title("Tạo lớp học", "Tạo lớp rồi chia sẻ mã tham gia với học sinh.")}<form class="panel" id="class-form" novalidate><label class="field">Tên lớp<input name="name" placeholder="Ví dụ: Lập trình Web K24" maxlength="150" required></label><label class="field">Mô tả lớp<textarea name="description" rows="3" placeholder="Nội dung, môn học và ghi chú cho lớp."></textarea></label><p class="form-error" role="alert"></p><div class="actions">${href("Quay lại", "classes")}<button type="submit" class="btn primary">Tạo lớp học</button></div></form></div>`;
}
function renderNewExam() {
  return `<div class="editor">${title("Tạo đề thi", "Mỗi câu gồm bốn phương án và một đáp án đúng.")}<form id="exam-form" novalidate class="panel"><label class="field">Tên đề thi<input name="title" maxlength="255" required></label><label class="field">Thời gian (phút)<input name="duration_minutes" type="number" min="1" max="180" value="20" required></label><div id="questions-editor">${questionEditor(0)}</div>${btn("Thêm câu hỏi", "add-question")}<p class="form-error" role="alert"></p><p class="small" style="margin-top:24px">Mỗi câu trong đề mới có trọng số 1. Lưu và xuất bản đề rồi giao cho một lớp để học sinh nhận bài.</p><div class="editor-actions">${href("Quay lại", "exams")}<button class="btn primary" type="submit">Lưu và xuất bản đề</button></div></form></div>`;
}
function renderResults(data, user, filter = null) {
  const teacher = user.role === "teacher", rows = data.attempts.filter((a) => !filter || String(a.class_exam_id) === filter);
  return title(teacher ? "Kết quả học tập" : "Bài đã làm", teacher ? filter ? "Các lượt thuộc lần giao đã chọn. Lịch sử chưa xác định lần giao nằm ở mục Kết quả chung." : "Mỗi dòng là một lượt thi. Lịch sử chưa xác định lớp vẫn được giữ nguyên điểm." : "Điểm xuất hiện sau khi bài được nộp hoặc kết thúc theo giờ máy chủ.") + `<section class="panel"><div class="table-wrap" role="region" aria-label="Bảng kết quả có thể cuộn ngang" tabindex="0"><table id="results-table"><caption>Dữ liệu lấy từ lượt thi đã lưu trên máy chủ. Thời gian hiển thị theo giờ Việt Nam.</caption><thead><tr>${teacher ? "<th>Học sinh</th>" : ""}<th>Bài thi / Lớp</th><th>Lượt</th><th>Trạng thái</th><th>Điểm</th><th>Thao tác</th></tr></thead><tbody>${rows.map((a) => `<tr>${teacher ? `<td><strong>${esc(a.full_name)}</strong></td>` : ""}<td><strong>${esc(a.title)}</strong><small>${esc(a.class_name)}</small></td><td>${a.attempt_number}</td><td>${badge(a.status === "in_progress" ? "Đang làm" : a.status === "locked" ? "Đã khóa" : "Đã nộp", a.status === "in_progress" ? "warning" : "success")}<small>${a.submitted_at ? fmt(a.submitted_at) : "Hạn: " + fmt(a.deadline_at)}</small></td><td class="score-cell">${a.score === null ? "Chưa có điểm" : Number(a.score).toLocaleString("vi-VN") + "/10"}</td><td>${href(a.status === "in_progress" && !teacher ? "Tiếp tục" : "Xem bài", `attempt/${a.id}`)}</td></tr>`).join("")}</tbody></table></div></section>`;
}
function renderAttemptResult(a, user, renderReview, renderRich) {
  return title(a.status === "in_progress" ? "Bài đang làm" : "Bài làm đã được lưu", esc(a.exam.title), href(user.role === "teacher" ? "Về kết quả" : "Bài đã làm", user.role === "teacher" ? "results" : "history")) + `<section class="panel">${a.history_notice ? `<p class="inline-note">${esc(a.history_notice)}</p>` : ""}<div class="result-head"><div><h2>${a.status === "locked" ? "Lượt thi đã bị khóa" : a.status === "in_progress" ? "Học sinh chưa nộp bài" : a.attribution_status === "legacy_unattributed" ? "Kết quả lịch sử" : "Đã nộp bài thành công"}</h2><p class="muted">Lượt ${a.attempt_number}${a.submitted_at ? " · " + fmt(a.submitted_at) : ""}</p></div><div class="result-score">${a.score === null ? "—" : Number(a.score).toLocaleString("vi-VN")}<small> / 10</small></div></div><p class="inline-note">${a.status === "locked" ? "Liên hệ giáo viên để kiểm tra trạng thái bài thi." : a.status === "in_progress" ? "Điểm chưa có vì lượt thi đang diễn ra." : a.attribution_status === "legacy_unattributed" ? "Điểm được giữ từ dữ liệu trước nâng cấp. Chưa đủ thông tin để xác minh lại cách chấm của lượt lịch sử." : "Điểm được tính từ trọng số câu hỏi và các đáp án máy chủ đã nhận trước hạn."}</p></section>${renderReview(a, renderRich)}`;
}
function renderAssignmentForm(data, parts, now) {
  const classes = data.classes.filter((c) => c.is_active), exams = data.exams.filter((e) => e.is_published);
  if (!classes.length || !exams.length) {
    return title("Giao bài cho lớp", "Chuẩn bị lớp và đề đã xuất bản trước khi giao.") + `<div class="actions">${href("Tạo lớp học", "new-class", "primary")}${href("Tạo đề thi", "new-exam")}</div>`;
  }
  return `<div class="editor">${title("Giao bài cho lớp", "Kiểm tra lớp nhận, nội dung và khoảng thời gian được làm bài.")}<form class="panel" id="assign-form" novalidate><label class="field">Lớp nhận<select name="class_id">${classes.map((c) => `<option value="${c.id}" ${String(c.id) === parts[1] ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label><label class="field">Đề thi<select name="exam_id">${exams.map((e) => `<option value="${e.id}" ${String(e.id) === parts[2] ? "selected" : ""}>${esc(e.title)}</option>`).join("")}</select></label><div class="field-grid"><label class="field">Mở vào lúc<input type="datetime-local" name="opens_at" value="${vnLocal(now)}" required><small>Giờ Việt Nam (GMT+7).</small></label><label class="field">Đóng vào lúc<input type="datetime-local" name="closes_at" value="${vnLocal(now + 7 * 864e5)}" required><small>Lượt đang làm cũng kết thúc khi phòng đóng.</small></label></div><p class="form-error" role="alert"></p><div class="actions">${href("Quay lại", "dashboard")}<button class="btn primary" type="submit">Xem lại và giao bài</button></div></form></div>`;
}
function vnLocal(time) {
  return new Date(time + 7 * 36e5).toISOString().slice(0, 16);
}
function questionEditor(i) {
  return `<section class="question-editor" data-question-editor><h2>Câu ${i + 1}</h2><label class="field">Nội dung câu hỏi<textarea name="content" rows="2" required></textarea></label><div class="field-grid">${[0, 1, 2, 3].map((j) => `<label class="field">Phương án ${"ABCD"[j]}<input name="option${j}" required></label>`).join("")}</div><label class="field">Đáp án đúng<select name="correct">${[0, 1, 2, 3].map((j) => `<option value="${j}">${"ABCD"[j]}</option>`).join("")}</select></label>${i > 0 ? btn("Xóa câu này", "remove-question", "", "small-btn danger") : ""}</section>`;
}
export {
  questionEditor,
  renderAssignmentForm,
  renderAssignments,
  renderAttemptResult,
  renderChartContent,
  renderClassList,
  renderClassPage,
  renderDashboard,
  renderExamList,
  renderHome,
  renderNewClass,
  renderNewExam,
  renderResults,
  renderStudent
};
