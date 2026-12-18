<?php
// ─── CORS: solo acepta peticiones desde rokoarraez.com ───────────
$allowed_origins = ['https://rokoarraez.com', 'https://www.rokoarraez.com'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');
header('Content-Type: application/json; charset=utf-8');

// Preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

// ─── Leer JSON del body ──────────────────────────────────────────
$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Body inválido']);
    exit;
}

// ─── Sanitizar campos ────────────────────────────────────────────
$name     = htmlspecialchars(strip_tags($data['nombre']    ?? ''), ENT_QUOTES, 'UTF-8');
$email    = filter_var($data['email']     ?? '', FILTER_SANITIZE_EMAIL);
$phone    = htmlspecialchars(strip_tags($data['telefono']  ?? ''), ENT_QUOTES, 'UTF-8');
$project  = htmlspecialchars(strip_tags($data['proyecto']  ?? ''), ENT_QUOTES, 'UTF-8');
$interest = htmlspecialchars(strip_tags($data['interes']   ?? ''), ENT_QUOTES, 'UTF-8');
$priority = htmlspecialchars(strip_tags($data['prioridad'] ?? ''), ENT_QUOTES, 'UTF-8');
$website  = htmlspecialchars(strip_tags($data['web']       ?? ''), ENT_QUOTES, 'UTF-8');
$message  = htmlspecialchars(strip_tags($data['mensaje']   ?? ''), ENT_QUOTES, 'UTF-8');

// ─── Validar campos requeridos ───────────────────────────────────
if (empty($name) || empty($message) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Faltan campos requeridos o email inválido']);
    exit;
}

// ─── Construir correo ─────────────────────────────────────────────
$to      = 'luisarraez66@gmail.com';
$subject = "=?UTF-8?B?" . base64_encode("Nuevo contacto de $name - rokoarraez.com") . "?=";

$body  = "Nombre:    $name\n";
$body .= "Email:     $email\n";
$body .= "Teléfono:  $phone\n";
$body .= "Proyecto:  $project\n";
$body .= "Interés:   $interest\n";
$body .= "Prioridad: $priority\n";
$body .= "Web:       $website\n";
$body .= "\nMensaje:\n$message\n";
$body .= "\n---\nEnviado desde rokoarraez.com";

$headers  = "From: noreply@rokoarraez.com\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// ─── Enviar ───────────────────────────────────────────────────────
if (mail($to, $subject, $body, $headers)) {
    echo json_encode(['success' => true, 'message' => 'Mensaje enviado correctamente']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error al enviar. Intenta de nuevo.']);
}
