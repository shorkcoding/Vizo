<?php
declare(strict_types=1);
namespace Vizo\Models;

use Vizo\Core\Database as DB;

/** Account persistence. Session/cookie/CSRF policy remains in Core\Auth. */
final class User {
    public static function forSession(int $id):?array {
        return DB::one('SELECT user_id AS id,full_name,email,role,plan_type,credits,active_session_id FROM users WHERE user_id=?',[$id]);
    }

    public static function byEmail(string $email):?array {
        return DB::one('SELECT * FROM users WHERE email=?',[$email]);
    }

    public static function create(string $name,string $email,string $password,string $role):void {
        DB::insert('INSERT INTO users(full_name,email,password,role) VALUES(?,?,?,?)',[$name,$email,password_hash($password,PASSWORD_BCRYPT),$role]);
    }

    public static function activateSession(int $id,string $sessionId):void {
        DB::run('UPDATE users SET active_session_id=? WHERE user_id=?',[$sessionId,$id]);
    }

    public static function clearSession(int $id,string $sessionId):void {
        DB::run('UPDATE users SET active_session_id=NULL WHERE user_id=? AND active_session_id=?',[$id,$sessionId]);
    }
}
