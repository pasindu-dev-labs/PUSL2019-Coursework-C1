<?php
declare(strict_types=1);

require __DIR__ . '/private/database.php';
require __DIR__ . '/private/marketplace.php';
require __DIR__ . '/private/staff.php';
require __DIR__ . '/private/workflow.php';

class RequestError extends RuntimeException {}

function reject(int $status, string $message): never
{
    throw new RequestError($message, $status);
}

function field(mixed $value, string $label, int $limit, bool $optional = false): string
{
    $value = is_string($value) ? trim($value) : '';
    if ((!$optional && $value === '') || mb_strlen($value) > $limit) {
        reject(400, "Check $label.");
    }
    return $value;
}

function keyId(mixed $value): string
{
    if ((!is_string($value) && !is_int($value)) || !preg_match('/^[1-9][0-9]{0,18}$/D', (string) $value)) {
        reject(400, 'Invalid ID.');
    }
    return (string) $value;
}

function moneyValue(mixed $value, bool $zero = false): string
{
    if ((!is_scalar($value) || is_bool($value)) || !preg_match('/^[0-9]{1,10}(\.[0-9]{1,2})?$/D', (string) $value)
        || (!$zero && (float) $value <= 0)) {
        reject(400, 'Enter a valid amount in LKR.');
    }
    return (string) $value;
}

function dateValue(mixed $value): string
{
    $parts = is_string($value) ? explode('-', $value) : [];
    if (count($parts) !== 3 || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)
        || !checkdate((int) $parts[1], (int) $parts[2], (int) $parts[0])) {
        reject(400, 'Enter a valid date.');
    }
    return $value;
}

function account(?string $key = null): ?array
{
    if ($key === null && !isset($_SESSION['account_id'])) {
        return null;
    }
    $lookup = $key === null ? 'a.account_id' : (str_contains($key, '@') ? 'a.email' : 'a.username');
    return one("SELECT a.account_id,a.display_name,a.email,a.username,a.password_hash,
        a.profile_photo IS NOT NULL AS has_photo,
        EXISTS(SELECT 1 FROM client WHERE account_id=a.account_id) AS client,
        EXISTS(SELECT 1 FROM freelancer WHERE account_id=a.account_id) AS freelancer,
        EXISTS(SELECT 1 FROM admin WHERE account_id=a.account_id) AS admin,
        EXISTS(SELECT 1 FROM manager WHERE account_id=a.account_id) AS manager
        FROM account a WHERE a.account_status='active' AND $lookup=?", [$key ?? $_SESSION['account_id']]);
}

function publicAccount(?array $account): ?array
{
    if (!$account) {
        return null;
    }
    unset($account['password_hash']);
    foreach (['admin', 'manager', 'client', 'freelancer', 'has_photo'] as $flag) {
        $account[$flag] = (bool) $account[$flag];
    }
    if ($account['admin'] || $account['manager']) {
        $account['client'] = $account['freelancer'] = false;
    }
    return $account;
}

function signIn(string $id): void
{
    session_regenerate_id(true);
    $_SESSION = ['account_id' => $id];
    renewSessionCookie();
}

const SESSION_LIFETIME = 400 * 24 * 60 * 60;

function renewSessionCookie(): void
{
    $_SESSION['cookie_refreshed_at'] = time();
    writeSessionCookie($_SESSION['cookie_refreshed_at'] + SESSION_LIFETIME, session_id());
}

function writeSessionCookie(int $expires, string $value): void
{
    $params = session_get_cookie_params();
    unset($params['lifetime']);
    setcookie(session_name(), $value, ['expires' => $expires] + $params);
}

function dispatch(string $route, ?array $body): mixed
{
    if ($route === 'health' && $body === null) {
        rows('SELECT username FROM account LIMIT 0');
        rows('SELECT project_id FROM project LIMIT 0');
        rows('SELECT account_id FROM freelancer LIMIT 0');
        return ['connected' => true];
    }
    if ($route === 'signup' && $body !== null) {
        $role = $body['role'] ?? null;
        $rawUsername = $body['username'] ?? null;
        if (is_string($rawUsername) && preg_match('/\s/u', $rawUsername)) {
            reject(400, 'Spaces are not allowed in the username.');
        }
        $username = strtolower(field($rawUsername, 'username', 32));
        $email = strtolower(field($body['email'] ?? null, 'email', 254));
        $password = $body['password'] ?? null;
        if (!preg_match('/^[a-z0-9_]{3,32}$/D', $username) || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || !is_string($password) || strlen($password) < 8 || strlen($password) > 128 || str_contains($password, "\0")
            || !in_array($role, ['client', 'freelancer'], true)) {
            reject(400, 'Check your email, username, password (8 to 128 bytes), and account role.');
        }
        $id = atomic(function () use ($body, $role, $username, $email, $password) {
            run('INSERT INTO account (email,username,password_hash,display_name,role) VALUES (?,?,?,?,?)',
                [$email, $username, password_hash($password, PASSWORD_ARGON2ID), field($body['name'] ?? null, 'display name', 100), $role]);
            $id = db()->lastInsertId();
            if ($role === 'client') {
                run("INSERT INTO client (account_id,billing_address,client_type) VALUES (?,?,'individual')",
                    [$id, field($body['billing'] ?? null, 'billing address', 255)]);
                run('INSERT INTO individual_client (account_id,given_name,family_name) VALUES (?,?,?)',
                    [$id, field($body['givenName'] ?? null, 'given name', 80), field($body['familyName'] ?? null, 'family name', 80)]);
            } else {
                run('INSERT INTO freelancer (account_id,headline,hourly_rate) VALUES (?,?,?)',
                    [$id, field($body['headline'] ?? null, 'headline', 120), moneyValue($body['rate'] ?? null, true)]);
            }
            return $id;
        });
        signIn($id);
        return ['role' => $role];
    }
    if ($route === 'login' && $body !== null) {
        $user = account(strtolower(field($body['login'] ?? $body['email'] ?? null, 'username or email', 254)));
        $password = $body['password'] ?? null;
        if (!$user || !is_string($password) || strlen($password) > 128 || !password_verify($password, $user['password_hash'])) {
            reject(401, 'Username, email, or password is incorrect.');
        }
        signIn((string) $user['account_id']);
        return publicAccount($user);
    }
    if ($route === 'logout' && $body !== null) {
        $_SESSION = [];
        session_destroy();
        writeSessionCookie(1, '');
        return ['ok' => true];
    }

    $user = publicAccount(account());
    if ($route === 'session' && $body === null) {
        return $user;
    }
    if ($body === null && in_array($route, ['catalogue', 'projects', 'project', 'talent'], true)) {
        return catalogue($route, $user);
    }
    if ($body === null && ($route === 'talent/photo' || ($route === 'profile/photo' && $user))) {
        $photo = $route === 'talent/photo'
            ? one("SELECT a.profile_photo,a.profile_photo_type FROM freelancer f JOIN account a USING(account_id)
                WHERE a.account_id=? AND a.account_status='active'", [keyId($_GET['id'] ?? null)])
            : one('SELECT profile_photo,profile_photo_type FROM account WHERE account_id=?', [$user['account_id']]);
        if (!$photo || !in_array($photo['profile_photo_type'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
            reject(404, 'No profile photo.');
        }
        header('Content-Type: ' . $photo['profile_photo_type']);
        echo $photo['profile_photo'];
        exit;
    }
    if (!$user) {
        reject(401, 'Log in to continue.');
    }
    if ($route === 'profile') {
        return profile($user, $body);
    }
    if (str_starts_with($route, 'admin/') || $route === 'reports' || str_starts_with($route, 'reports/')) {
        return staff($route, $user, $body);
    }
    if ($user['admin'] || $user['manager']) {
        reject(403, 'Use the staff workspace.');
    }
    if ($route === 'assignment/receipt' && $body === null) {
        $receipt = paymentReceipt($user['account_id'],keyId($_GET['id'] ?? null));
        if (!$receipt || !in_array($receipt['receipt_type'], ['application/pdf','image/jpeg','image/png'], true)) {
            reject(404, 'Receipt not found.');
        }
        header('Content-Type: ' . $receipt['receipt_type']);
        header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($receipt['receipt_name']));
        echo $receipt['receipt_file'];
        exit;
    }
    return marketplace($route, $user, $body);
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
ini_set('display_errors', '0');

try {
    $route = $_GET['route'] ?? '';
    if (!is_string($route)) {
        reject(400, 'Invalid route.');
    }
    $method = $_SERVER['REQUEST_METHOD'];
    $body = null;
    if ($method === 'POST') {
        if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
            reject(415, 'Expected JSON.');
        }
        $limit = match ($route) {
            'profile' => 1422100,
            'assignment/payment' => 2800000,
            default => 32768,
        };
        $raw = file_get_contents('php://input', false, null, 0, $limit + 1);
        if ($raw === false || strlen($raw) > $limit) {
            reject(413, 'Request is too large.');
        }
        $body = json_decode($raw, true);
        if (!is_array($body) || !str_starts_with(ltrim($raw), '{')) {
            reject(400, 'Invalid request body.');
        }
    } elseif ($method !== 'GET') {
        reject(405, 'Method not allowed.');
    }

    session_name('freelancehub_php');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', (string) SESSION_LIFETIME);
    session_set_cookie_params([
        'path' => rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\') . '/',
        'httponly' => true, 'samesite' => 'Strict',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    if (!session_start()) {
        throw new RuntimeException('Could not start the session.');
    }
    if (isset($_SESSION['account_id']) && $route !== 'logout'
        && time() - ($_SESSION['cookie_refreshed_at'] ?? 0) >= 86400) {
        renewSessionCookie();
    }
    echo json_encode(dispatch($route, $body), JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
} catch (RequestError $error) {
    http_response_code($error->getCode());
    echo json_encode(['error' => $error->getMessage()]);
} catch (PDOException $error) {
    $sqlState = $error->errorInfo[0] ?? (string) $error->getCode();
    $driverCode = (int) ($error->errorInfo[1] ?? 0);
    if ($sqlState === '45000' || $sqlState === '23000') {
        http_response_code(409);
        echo json_encode(['error' => $sqlState === '45000' ? ($error->errorInfo[2] ?? 'Action unavailable.') : 'This record already exists or the selected item is unavailable.']);
    } else {
        error_log($error->getMessage());
        http_response_code(503);
        $message = in_array($driverCode, [1044, 1045, 1049, 2002, 2003], true)
            ? 'MySQL is unavailable. Check that it is running and verify the website database settings.'
            : 'MySQL could not complete this request. Check the imported modules and the PHP server log.';
        echo json_encode(['error' => $message]);
    }
} catch (Throwable $error) {
    error_log($error->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'The website could not complete this request.']);
}
