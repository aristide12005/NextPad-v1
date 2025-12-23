
# Backend Implementation Guide

To handle real payments, you need to host these files on a PHP/MySQL server.

## 1. Database Schema
Run this SQL to create the necessary table.

```sql
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    provider VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, PAID, FAILED
    user_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 2. Database Connection (`api/db.php`)

```php
<?php
$host = 'localhost';
$db   = 'nextpad_db';
$user = 'db_user';
$pass = 'db_pass';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}
?>
```

## 3. Webhook Endpoint (`api/webhook.php`)
Configure this URL in your Unitech Pay dashboard (e.g., `https://yourdomain.com/api/webhook.php`).

```php
<?php
// Prevent unauthorized access if possible, or verify headers
header('Content-Type: application/json');

// 1. Get incoming payload
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// 2. Log for debugging
file_put_contents('webhook_logs.txt', date('[Y-m-d H:i:s] ') . $input . PHP_EOL, FILE_APPEND);

if (!$data) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON']);
    exit;
}

require_once 'db.php';

// 3. Extract Order ID and Status
// Note: Adjust fields based on actual Unitech Pay payload structure
$orderId = $data['custom_field'] ?? $data['order_id'] ?? null;
$status  = $data['status'] ?? null; // e.g. 'success', 'paid'

if ($orderId && ($status === 'success' || $status === 'paid')) {
    // 4. Update Database
    $stmt = $pdo->prepare("UPDATE orders SET status = 'PAID' WHERE id = ?");
    $stmt->execute([$orderId]);
    
    echo json_encode(['status' => 'success', 'message' => 'Order marked as paid']);
} else {
    echo json_encode(['status' => 'ignored', 'message' => 'Status not success or missing ID']);
}
?>
```
