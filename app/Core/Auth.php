<?php
declare(strict_types=1);
namespace Vizo\Core;
use Vizo\Models\User;
final class Auth {
 public static function init():void {
  $local=(getenv('APP_ENV')?:'production')==='local';
  if(!$local&&($_SERVER['HTTPS']??'')!=='on')Http::fail(503,'HTTPS_REQUIRED','Cần cấu hình HTTPS trước khi sử dụng.');
  ini_set('session.use_strict_mode','1');ini_set('session.use_only_cookies','1');session_name('vizo_session');
  $sessionDir=(getenv('VIZO_STORAGE_DIR')?:ROOT.'/storage').'/sessions';
  if(!is_dir($sessionDir)&&!mkdir($sessionDir,0700,true))Http::fail(503,'SESSION_STORAGE','Cần cấu hình quyền ghi cho thư mục phiên đăng nhập.');
  session_save_path($sessionDir);
  session_set_cookie_params(['lifetime'=>0,'path'=>BASE_PATH.'/','secure'=>!$local,'httponly'=>true,'samesite'=>'Lax']);session_start();
  $_SESSION['csrf']??=bin2hex(random_bytes(32));
 }
 public static function csrf():void {if(!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??''))Http::fail(419,'CSRF','Phiên biểu mẫu đã thay đổi. Tải lại trang rồi thử lại.');}
 public static function user(?string $role=null):array {
  $u=isset($_SESSION['user_id'])?User::forSession((int)$_SESSION['user_id']):null;
  if(!$u||!hash_equals($u['active_session_id']??'',session_id()))Http::fail(401,'AUTH_REQUIRED','Phiên đăng nhập đã kết thúc. Hãy đăng nhập lại.');
  if($role&&$u['role']!==$role)Http::fail(403,'FORBIDDEN','Bạn không có quyền thực hiện thao tác này.');unset($u['active_session_id']);return $u;
 }
 public static function throttle(string $identity):void {
  $dir=(getenv('VIZO_STORAGE_DIR')?:ROOT.'/storage').'/cache';if(!is_dir($dir))mkdir($dir,0700,true);
  $path=$dir.'/auth-'.hash('sha256',($_SERVER['REMOTE_ADDR']??'local')."\0".strtolower($identity)).'.json';$f=fopen($path,'c+');if(!$f)Http::fail(503,'AUTH_BUSY','Chưa thể đăng nhập. Thử lại sau.');flock($f,LOCK_EX);
  $d=json_decode(stream_get_contents($f),true)?:['start'=>time(),'count'=>0];if(time()-$d['start']>900)$d=['start'=>time(),'count'=>0];$d['count']++;rewind($f);ftruncate($f,0);fwrite($f,json_encode($d));flock($f,LOCK_UN);fclose($f);
  if($d['count']>30)Http::fail(429,'RATE_LIMIT','Đã thử quá nhiều lần. Vui lòng thử lại sau 15 phút.');
 }
 public static function login(array $d):array {
  $email=strtolower(Http::text($d,'email',150));self::throttle($email);$password=(string)($d['password']??'');
  $u=User::byEmail($email);
  $valid=password_verify($password,$u['password']??'$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
  if(!$u||!$valid)Http::fail(422,'INVALID_CREDENTIALS','Email hoặc mật khẩu chưa đúng.');
  if(!in_array($u['role'],['teacher','student'],true))Http::fail(403,'ROLE_NOT_SUPPORTED','Vòng giao diện này dành cho giáo viên và học sinh.');
  session_regenerate_id(true);$_SESSION['user_id']=$u['user_id'];$_SESSION['csrf']=bin2hex(random_bytes(32));
  User::activateSession((int)$u['user_id'],session_id());return ['user'=>self::user(),'csrf'=>$_SESSION['csrf']];
 }
 public static function register(array $d):array {
  $name=Http::text($d,'full_name',100);$email=strtolower(Http::text($d,'email',150));self::throttle($email);$password=(string)($d['password']??'');$role=$d['role']??'student';
  if(!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($password)<12||strlen($password)>72)Http::fail(422,'VALIDATION','Nhập email hợp lệ và mật khẩu từ 12 đến 72 ký tự.');
  if(!in_array($role,['teacher','student'],true))Http::fail(422,'VALIDATION','Chỉ được đăng ký vai trò giáo viên hoặc học sinh.');
  try{User::create($name,$email,$password,$role);}catch(\PDOException $e){if($e->getCode()==='23000')Http::fail(422,'EMAIL_EXISTS','Email này đã được sử dụng. Hãy đăng nhập.');throw $e;}
  return self::login($d);
 }
 public static function logout():void {try{$u=self::user();User::clearSession((int)$u['id'],session_id());}catch(ApiError){}$_SESSION=[];session_destroy();}
}
