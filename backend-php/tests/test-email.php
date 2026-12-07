<?php
// Carrega Composer (autoload PSR-4 para App\Services\EmailService e PHPMailer)
require_once __DIR__ . '/../vendor/autoload.php';

// Carrega config (constantes MAIL_*)
require_once __DIR__ . '/../config.php';

// Instancia via autoloader PSR-4
$email = new App\Services\EmailService();

// Permite passar o destinatário via CLI (php tests/test-email.php seu@email.com) ou usa MAIL_USER
$destinatario = $argv[1] ?? \MAIL_USER;

try {
    $resultado = $email->enviar(
        $destinatario,
        'Teste E-Papirus (Docker)',
        '<p>Teste de envio de e-mail do E-Papirus executado com sucesso!</p>'
    );

    if ($resultado) {
        echo "E-mail enviado com sucesso para {$destinatario} via " . \MAIL_HOST . "!\n";
    } else {
        echo "Falha ao enviar e-mail.\n";
    }
} catch (Exception $e) {
    echo "Erro: " . $e->getMessage() . "\n";
}
