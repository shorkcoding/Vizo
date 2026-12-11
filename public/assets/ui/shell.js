/** Shared presentation only. Account, API and assessment state stay in app.js. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function renderHeader({user = null, page = ''} = {}) {
  const section = user?.role === 'teacher'
    ? ({'new-class':'classes', 'new-exam':'exams', assign:'dashboard', attempt:'results', student:'dashboard'}[page] || page)
    : ({wait:'student', attempt:'student'}[page] || page);
  const navigation = !user ? [] : user.role === 'teacher'
    ? [['dashboard', 'Tổng quan'], ['classes', 'Lớp học'], ['exams', 'Đề thi'], ['results', 'Kết quả']]
    : [['student', 'Sảnh học sinh'], ['history', 'Bài đã làm']];

  return `<header class="site-header${user ? '' : ' guest-header'}"><div class="shell header-inner">
    <a class="brand" href="#/"><span class="brand-mark" aria-hidden="true">V</span>VIZO</a>
    ${navigation.length ? `<nav class="nav" aria-label="Điều hướng chính">${navigation.map(([path, label]) =>
      `<a href="#/${path}" ${section === path ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>` : ''}
    <div class="header-actions">${user ? `<span class="user-name">${escapeHtml(user.full_name)}</span>` : ''}
      <button type="button" class="btn" data-action="settings">Giao diện</button>
      ${user ? '<button type="button" class="btn" data-action="logout">Đăng xuất</button>'
        : page === 'login' ? '<a class="btn" href="#/register">Tạo tài khoản</a>' : '<a class="btn" href="#/login">Đăng nhập</a>'}
    </div>
  </div></header>`;
}

export function renderFooter(year = new Date().getFullYear()) {
  return `<footer class="site-footer"><div class="shell footer-inner">
    <div><strong>Vizo · Không gian học tập</strong><p>© ${escapeHtml(year)} Vizo. Bảo lưu mọi quyền.</p></div>
    <div class="footer-links"><a href="#/">Trang chủ</a>
      <button type="button" class="link-button" data-action="help">Hướng dẫn &amp; dữ liệu</button>
    </div>
  </div></footer>`;
}

/** Use focus rather than a hash change: #main is not an application route. */
export function focusMain({preventScroll = false} = {}) {
  document.getElementById('main')?.focus({preventScroll});
}
