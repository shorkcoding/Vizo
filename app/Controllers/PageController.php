<?php
declare(strict_types=1);
namespace Vizo\Controllers;

/** Website document controller. Domain state and permissions belong to the API/models. */
final class PageController {
    public static function show():never {
        header('Content-Type: text/html; charset=utf-8');
        $ancestors=getenv('APP_ENV')==='local'?"'self'":"'none'";
        header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors $ancestors; base-uri 'self'; form-action 'self'");
        require ROOT.'/app/Views/layouts/app.php';
        exit;
    }
}
