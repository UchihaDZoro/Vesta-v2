<?php
/**
 * VESTA contact form mailer for Hostinger (Apache + PHP mail()).
 * Hardened: same-origin CORS, header-injection safe, length limits, honeypot and per-IP rate limit.
 */

const RECIPIENTS = "pathangulam203@gmail.com, edhas6514@gmail.com";
const CATEGORIES = ["Investor", "Partnership", "Pilot programme", "Press", "General"];
const RATE_LIMIT = 5;          // messages
const RATE_WINDOW = 3600;      // per hour, per IP

header("Content-Type: application/json; charset=UTF-8");
header("X-Content-Type-Options: nosniff");

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body);
    exit();
}

// Only allow the site's own origin
$host = $_SERVER['HTTP_HOST'] ?? '';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST);
    if ($originHost !== preg_replace('/:\d+$/', '', $host)) {
        respond(403, ["error" => "Requests from this origin are not allowed."]);
    }
    header("Access-Control-Allow-Origin: " . $origin);
    header("Vary: Origin");
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");
    respond(204, []);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ["error" => "Only POST is supported."]);
}

$raw = file_get_contents("php://input", false, null, 0, 20000);
$data = json_decode($raw, true);
if (!is_array($data)) {
    respond(400, ["error" => "Invalid request."]);
}

// Honeypot: real visitors never fill this field. Pretend success for bots.
if (!empty($data['website'])) {
    respond(200, ["success" => true]);
}

/** Single-line value: strip control characters (blocks header injection) and limit length. */
function clean_line($v, int $max): string {
    $v = is_string($v) ? $v : '';
    $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v);
    return mb_substr(trim($v), 0, $max);
}

$name = clean_line($data['name'] ?? '', 120);
$email = clean_line($data['email'] ?? '', 200);
$organization = clean_line($data['organization'] ?? '', 160);
$category = clean_line($data['category'] ?? '', 40);
$message = is_string($data['message'] ?? null) ? mb_substr(trim(str_replace("\0", '', $data['message'])), 0, 4000) : '';

if ($name === '' || $email === '' || $message === '') {
    respond(400, ["error" => "Please fill in your name, email and message."]);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, ["error" => "Please enter a valid email address."]);
}
if (!in_array($category, CATEGORIES, true)) {
    $category = "General";
}

// Simple file-based rate limit per IP
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$store = sys_get_temp_dir() . '/vesta_contact_' . hash('sha256', $ip);
$now = time();
$hits = [];
if (is_file($store)) {
    $hits = array_filter(array_map('intval', explode(',', (string) file_get_contents($store))), fn($t) => $t > $now - RATE_WINDOW);
}
if (count($hits) >= RATE_LIMIT) {
    respond(429, ["error" => "Too many messages. Please try again later."]);
}
$hits[] = $now;
@file_put_contents($store, implode(',', $hits), LOCK_EX);

$e = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$subject = "=?UTF-8?B?" . base64_encode("[VESTA website] {$category} enquiry from {$name}") . "?=";
$domain = preg_replace('/[^a-z0-9.\-]/i', '', preg_replace('/^www\./', '', $host)) ?: 'localhost';

$headers = implode("\r\n", [
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "From: VESTA Website <noreply@{$domain}>",
    "Reply-To: {$email}",
]);

$row = fn($k, $v) => "<tr><td style=\"padding:10px 12px;border-bottom:1px solid #e6dcc8;color:#7b8590;font-size:13px;width:130px\">{$k}</td><td style=\"padding:10px 12px;border-bottom:1px solid #e6dcc8;color:#12283a;font-size:14px\">{$v}</td></tr>";

$html = '<!DOCTYPE html><html><body style="margin:0;background:#f4eee2;font-family:Arial,sans-serif">'
    . '<div style="max-width:600px;margin:24px auto;background:#fbf8f1;border:1px solid #e6dcc8;border-radius:14px;padding:28px">'
    . '<p style="margin:0;color:#8a6a26;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:bold">VESTA website</p>'
    . '<h2 style="margin:6px 0 18px;color:#12283a;font-weight:600">New ' . $e($category) . ' enquiry</h2>'
    . '<table style="width:100%;border-collapse:collapse">'
    . $row('Name', $e($name))
    . $row('Email', '<a href="mailto:' . $e($email) . '" style="color:#1f6b68">' . $e($email) . '</a>')
    . $row('Organisation', $organization !== '' ? $e($organization) : '-')
    . $row('Category', $e($category))
    . '</table>'
    . '<div style="margin-top:20px;padding:16px;background:#fff;border:1px solid #e6dcc8;border-radius:10px;color:#12283a;font-size:14px;line-height:1.6">'
    . nl2br($e($message)) . '</div>'
    . '<p style="margin-top:24px;color:#7b8590;font-size:11px">Reply to this email to answer ' . $e($name) . ' directly.</p>'
    . '</div></body></html>';

if (mail(RECIPIENTS, $subject, $html, $headers)) {
    respond(200, ["success" => true]);
}
respond(500, ["error" => "We could not send your message right now."]);
