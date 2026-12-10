/** Entry and waiting-room presentation. Permissions, server time and requests live in app.js. */
import {escapeHtml as esc} from './shell.js';

const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const eye = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const check = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';

function passwordField(id, label, register, confirmation = false) {
    const name = confirmation ? 'password_confirmation' : 'password';
    return `<div class="field"><label for="${id}">${label}</label><div class="password-control"><input id="${id}" name="${name}" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="12" maxlength="72"' : ''} required aria-describedby="${register && !confirmation ? 'password-hint ' : ''}${id}-error"><button type="button" class="password-toggle" data-action="toggle-password" data-target="${id}" aria-label="Hiện ${label.toLowerCase()}" aria-pressed="false">${eye}</button></div>${register && !confirmation ? '<small id="password-hint">Dùng cụm mật khẩu từ 12 đến 72 ký tự. Ký tự có dấu có thể làm giới hạn ngắn hơn.</small>' : ''}<small class="field-error" id="${id}-error"></small></div>`;
}

export function renderAuth({register = false, role = 'student', returning = false} = {}) {
    const chosen = role === 'teacher' ? 'teacher' : 'student';
    return `<div class="auth-layout entry-auth"><section class="auth-story" aria-labelledby="auth-title"><div class="auth-story-copy"><h1 id="auth-title">${register ? 'Mỗi hành trình. <br>Một khởi đầu mới.' : 'Sẵn sàng cho <br>điều tiếp theo.'}</h1><p>${register ? 'Một tài khoản để kết nối lớp học, bài thi và những tiến bộ mỗi ngày.' : 'Trở lại lớp học của bạn. Tiếp tục bài thi, theo dõi kết quả và biết mình đã tiến xa đến đâu.'}</p></div><div class="auth-journey" aria-label="Hành trình trên Vizo"><span>Lớp học</span>${arrow}<span>Bài thi</span>${arrow}<span>Kết quả</span></div><p class="auth-story-note">Học tập có kết nối.<br>Tiến trình có điểm tựa.</p></section>
    <section class="auth-form-region" aria-labelledby="auth-form-title"><div class="auth-form-heading"><h2 id="auth-form-title">${register ? 'Tạo tài khoản Vizo' : 'Đăng nhập'}</h2><p>${register ? 'Chọn vai trò phù hợp để bắt đầu.' : 'Nhập thông tin tài khoản để tiếp tục.'}</p></div>${returning ? '<p class="inline-note">Đăng nhập bằng tài khoản học sinh để trở lại phòng bạn vừa mở.</p>' : ''}<form id="auth-form" data-mode="${register ? 'register' : 'login'}" novalidate>
    ${register ? `<fieldset class="role-picker"><legend>Bạn tham gia với vai trò</legend>${[['student', 'Học sinh', 'Tham gia lớp & làm bài'], ['teacher', 'Giáo viên', 'Tạo lớp & giao bài']].map(([value, name, description]) => `<label><input type="radio" name="role" value="${value}" ${chosen === value ? 'checked' : ''}><span><strong>${name}</strong><small>${description}</small></span></label>`).join('')}</fieldset><div class="field"><label for="auth-name">Họ và tên</label><input id="auth-name" name="full_name" autocomplete="name" maxlength="100" placeholder="Tên đầy đủ của bạn" required aria-describedby="auth-name-error"><small class="field-error" id="auth-name-error"></small></div>` : ''}
    <div class="field"><label for="auth-email">Email</label><input id="auth-email" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="150" placeholder="ban@example.com" required aria-describedby="auth-email-error"><small class="field-error" id="auth-email-error"></small></div>
    ${passwordField('auth-password', 'Mật khẩu', register)}${register ? passwordField('auth-confirm', 'Nhập lại mật khẩu', true, true) : ''}
    <p id="caps-warning" class="small" role="status" hidden>Caps Lock đang bật.</p>
    ${register ? `<p id="role-hint" class="role-hint">${chosen === 'teacher' ? 'Gói Free dành cho giáo viên bắt đầu với 20 credit.' : 'Tham gia lớp bằng mã giáo viên chia sẻ sau khi đăng ký.'}</p>` : '<details class="auth-support"><summary>Bạn quên mật khẩu?</summary><p>Vizo chưa hỗ trợ đặt lại mật khẩu qua email. Liên hệ giáo viên hoặc quản trị viên để được hỗ trợ tài khoản.</p></details>'}
    <p class="form-error" id="auth-error" role="alert" tabindex="-1"></p><button class="btn primary auth-submit" type="submit">${register ? 'Tạo tài khoản' : 'Đăng nhập'} ${arrow}</button></form>
    <p class="auth-bottom">${register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'} <a href="#/${register ? 'login' : 'register'}/${chosen}">${register ? 'Đăng nhập' : 'Tạo tài khoản'}</a></p><p class="auth-privacy">${register ? 'Đăng ký xong, bạn sẽ vào sảnh của mình.' : 'Dùng tài khoản của bạn trên thiết bị này.'}</p></section></div>`;
}

export function roomState(room, serverMs) {
    const latest = [...room.attempts].sort((a,b) => b.id - a.id)[0];
    if (latest) return {kind: latest.status === 'in_progress' && Date.parse(latest.deadline_at) > serverMs ? 'resume' : latest.status === 'locked' ? 'locked' : 'completed', attempt: latest};
    if (room.closes_at && serverMs >= Date.parse(room.closes_at)) return {kind:'closed'};
    if (room.opens_at && serverMs < Date.parse(room.opens_at)) return {kind:'upcoming'};
    return {kind:'open'};
}

export function renderWaiting({room:c, user, serverMs, format}) {
    const state = roomState(c, serverMs);
    const copy = {
        open: ['Phòng đang mở', 'Bạn có thể bắt đầu khi đã sẵn sàng.', 'Bắt đầu làm bài'],
        upcoming: ['Chưa đến giờ mở', 'Bạn có thể ở lại đây. Vizo sẽ kiểm tra lại khi đến giờ mở phòng.', 'Chưa đến giờ làm bài'],
        closed: ['Phòng đã đóng', 'Thời gian tham gia lần giao này đã kết thúc.', 'Phòng đã đóng'],
        resume: ['Bạn có bài đang làm', 'Đồng hồ của lượt thi vẫn đang chạy. Hãy tiếp tục bài của bạn.', 'Tiếp tục làm bài'],
        completed: ['Bạn đã dùng lượt thi', 'Mỗi học sinh có một lượt trong lần giao này. Bạn có thể xem trạng thái và kết quả bài làm.', 'Xem bài làm'],
        locked: ['Lượt thi đã khóa', 'Bạn có thể xem trạng thái bài làm. Liên hệ giáo viên nếu cần hỗ trợ.', 'Xem bài làm'],
    }[state.kind];
    const availableMs = Math.max(0, Math.min(c.duration_minutes * 60000, c.closes_at ? Date.parse(c.closes_at) - serverMs : Infinity));
    const shortened = state.kind === 'open' && availableMs < c.duration_minutes * 60000;
    const hasAttempt = Boolean(state.attempt);
    return `<div class="waiting-room"><a class="back-link" href="#/student">Về sảnh học sinh</a><div class="page-head"><div><h1>Phòng chờ</h1><p>Kiểm tra thông tin, rồi bắt đầu khi bạn sẵn sàng.</p></div><span class="room-code">Mã phòng <strong>${esc(c.room_code)}</strong></span></div>
    <div class="waiting-grid"><div class="waiting-information"><section class="waiting-summary" aria-labelledby="waiting-title"><p class="waiting-class">${esc(c.class_name)} · Phiên bản ${c.version_number}</p><h2 id="waiting-title">${esc(c.title)}</h2><dl class="waiting-numbers"><div><dt>Thời lượng</dt><dd>${c.duration_minutes}<span>phút</span></dd></div><div><dt>Nội dung</dt><dd>${c.question_count}<span>câu hỏi</span></dd></div><div><dt>Lượt thi</dt><dd>1<span>mỗi học sinh</span></dd></div></dl><dl class="waiting-schedule"><div><dt>Mở phòng</dt><dd>${c.opens_at ? esc(format(c.opens_at)) : 'Mở ngay'}</dd></div><div><dt>Đóng phòng</dt><dd>${c.closes_at ? esc(format(c.closes_at)) : 'Không giới hạn lịch phòng'}</dd></div></dl><p class="small">Thời gian hiển thị theo giờ Việt Nam (GMT+7).</p></section>
    <section class="waiting-instructions" aria-labelledby="waiting-instructions"><h2 id="waiting-instructions">Trước khi bắt đầu</h2><ul><li><span>${check}</span><div><strong>Mỗi câu chọn một đáp án</strong><p>Bạn có thể đổi đáp án và chuyển câu trước khi nộp.</p></div></li><li><span>${check}</span><div><strong>Đồng hồ tính từ lúc bắt đầu</strong><p>Thời gian vẫn chạy khi rời trang. Bài kết thúc khi hết giờ làm hoặc phòng đóng, tùy mốc nào đến trước.</p></div></li><li><span>${check}</span><div><strong>Luôn kiểm tra trạng thái lưu</strong><p>Khi mất mạng, bài có thể lưu tạm trên thiết bị. Chỉ đáp án đến máy chủ trước hạn mới được tính. Dùng một tab cho mỗi lượt thi.</p></div></li></ul></section></div>
    <aside class="panel waiting-ready" aria-labelledby="ready-title"><span class="badge-state ${['open','resume'].includes(state.kind) ? 'success' : 'warning'}" id="room-state">${copy[0]}</span><h2 id="ready-title">${state.kind === 'resume' ? 'Tiếp tục hành trình.' : hasAttempt ? 'Bài làm của bạn.' : 'Sẵn sàng vào thi?'}</h2><p id="room-state-description">${copy[1]}</p><div class="waiting-account"><span class="account-avatar" aria-hidden="true">${esc(Array.from(user.full_name.trim())[0] || 'V')}</span><div><strong>${esc(user.full_name)}</strong><span>${esc(user.email)}</span></div></div>
    ${shortened ? `<p class="inline-note waiting-warning">Phòng sắp đóng. Nếu bắt đầu ngay, bạn còn tối đa ${Math.ceil(availableMs/60000)} phút, ít hơn thời lượng ${c.duration_minutes} phút của đề.</p>` : ''}
    ${state.kind === 'resume' ? `<p class="inline-note">Hạn lượt đang làm: <strong>${esc(format(state.attempt.deadline_at))}</strong>. Tiếp tục không dùng thêm credit.</p>` : ''}
    ${!hasAttempt && state.kind !== 'closed' ? '<label class="check waiting-check"><input id="ready-check" type="checkbox">Tôi đã đọc thời gian và cách lưu bài.</label>' : ''}<p class="form-error" id="wait-error" role="alert" tabindex="-1"></p>
    ${hasAttempt ? `<a class="btn primary waiting-start" href="#/attempt/${state.attempt.id}">${copy[2]} ${arrow}</a>` : `<button type="button" class="btn primary waiting-start" data-action="start" data-id="${c.id}" ${state.kind === 'open' ? '' : 'disabled'}>${copy[2]} ${arrow}</button>`}
    <p class="waiting-footnote">${hasAttempt ? 'Kết quả được hiển thị khi bài đã nộp và có điểm.' : 'Bắt đầu lượt thi sẽ dùng 1 credit của giáo viên. Đồng hồ chưa chạy khi bạn ở phòng chờ.'}</p><button type="button" class="link-button" data-action="refresh-room">Kiểm tra lại trạng thái phòng</button><p id="room-refresh-status" class="small" role="status"></p></aside></div></div>`;
}
