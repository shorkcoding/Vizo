<?php
/** Shared document; role-specific pages are mounted by the hash-router client. */
$uiHash = hash_init('sha256');
foreach (['app.js', 'ui/shell.js', 'ui/entry.js', 'ui/reporting.js', 'ui/exam.js', 'ui/rich-content.js', 'exam.css', 'entry.css', 'app.css', 'preferences.js'] as $file) {
    hash_update_file($uiHash, ROOT.'/public/assets/'.$file);
}
hash_update_file($uiHash, ROOT.'/package-lock.json');
$uiRevision = substr(hash_final($uiHash), 0, 12);
$asset = static fn(string $file): string => htmlspecialchars(BASE_PATH.'/assets/'.$file.'?v='.$uiRevision, ENT_QUOTES);
$homeUrl = htmlspecialchars(BASE_PATH.'/#/', ENT_QUOTES);
?>
<!doctype html>
<html lang="vi" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="vizo-base" content="<?=htmlspecialchars(BASE_PATH, ENT_QUOTES)?>">
    <meta name="vizo-ui-revision" content="<?=$uiRevision?>">
    <meta name="theme-color" content="#f5f7f8">
    <title>Vizo · Không gian học tập</title>
    <!-- Vendor foundation precedes the approved Vizo overrides. -->
    <link rel="stylesheet" href="<?=$asset('vendor/bootstrap.min.css')?>">
    <link rel="stylesheet" href="<?=$asset('vendor/datatables.min.css')?>">
    <link rel="stylesheet" href="<?=$asset('fonts.css')?>">
    <link rel="stylesheet" href="<?=$asset('app.css')?>">
    <link rel="stylesheet" href="<?=$asset('entry.css')?>">
    <!-- Restore reading preferences before the first painted page. -->
    <script src="<?=$asset('preferences.js')?>"></script>
    <script src="<?=$asset('vendor/sweetalert2.min.js')?>" defer></script>
    <script src="<?=$asset('vendor/chart.min.js')?>" defer></script>
    <script src="<?=$asset('vendor/jquery.min.js')?>" defer></script>
    <script src="<?=$asset('vendor/datatables.min.js')?>" defer></script>
    <script src="<?=$asset('autosave.js')?>" defer></script>
    <script type="module" src="<?=$asset('app.js')?>"></script>
</head>
<body>
    <a class="skip" href="#main" data-skip-main>Đến nội dung chính</a>
    <div id="app" class="app-shell">
        <header class="site-header">
            <div class="shell header-inner">
                <a class="brand" href="<?=$homeUrl?>"><span class="brand-mark" aria-hidden="true">V</span>VIZO</a>
            </div>
        </header>
        <main class="shell page-main" id="main" tabindex="-1" data-boot>
            <h1>Đang mở Vizo…</h1>
            <p>Trang đang tải. Nếu nội dung chưa xuất hiện, hãy kiểm tra kết nối và tải lại trang.</p>
            <noscript><p class="inline-note">Vizo cần JavaScript để đăng nhập, làm bài và lưu đáp án. Bật JavaScript rồi tải lại trang.</p></noscript>
        </main>
        <footer class="site-footer">
            <div class="shell footer-inner">
                <div><strong>Vizo · Không gian học tập</strong><p>© <?=gmdate('Y')?> Vizo. Bảo lưu mọi quyền.</p></div>
                <div class="footer-links"><a href="<?=$homeUrl?>">Trang chủ</a></div>
            </div>
        </footer>
    </div>
    <dialog id="settings" aria-labelledby="settings-title">
        <div class="dialog-inner">
            <div class="dialog-head">
                <h2 id="settings-title">Giao diện và khả năng đọc</h2>
                <button type="button" class="btn secondary" data-action="close-settings">Đóng</button>
            </div>
            <p>Áp dụng trên mọi trang Vizo của trình duyệt này.</p>
            <label class="field">Màu giao diện
                <select id="theme-choice" aria-label="Màu giao diện">
                    <option value="light">Sáng</option><option value="dark">Tối</option><option value="system">Theo thiết bị</option>
                </select>
            </label>
            <label class="check"><input id="large-choice" type="checkbox">Tăng cỡ chữ</label>
            <label class="check"><input id="motion-choice" type="checkbox">Giảm chuyển động</label>
            <p class="small">Lần truy cập đầu dùng nền sáng. Vizo cũng tôn trọng cài đặt giảm chuyển động của thiết bị.</p>
        </div>
    </dialog>
    <div id="toast" role="status" aria-live="polite"></div>
</body>
</html>
