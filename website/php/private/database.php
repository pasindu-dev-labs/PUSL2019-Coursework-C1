<?php
declare(strict_types=1);

function db(): PDO
{
    static $connection ;
    if (!$connection) {
        $config = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [
            'host' => getenv('MYSQL_HOST') ?: '127.0.0.1',
            'database' => getenv('MYSQL_DATABASE') ?: 'freelance_hub',
            'username' => getenv('MYSQL_USER') ?: 'root',
            'password' => (string) getenv('MYSQL_PASSWORD'),
        ];
        $port = getenv('MYSQL_PORT') ?: '3306';
        $connection = new PDO(
            "mysql:host={$config['host']};port=$port;dbname={$config['database']};charset=utf8mb4",
            $config['username'], $config['password'],
            [PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
             PDO::MYSQL_ATTR_MULTI_STATEMENTS => false]
        );
        $connection->exec("SET time_zone = '+00:00'");
    }
    return $connection;
}

function run(string $sql, array $values = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($values);
    return $statement;
}

function rows(string $sql, array $values = []): array
{
    $statement = run($sql, $values);
    $result = $statement->fetchAll();
    $statement->closeCursor();
    return $result;
}
function one(string $sql, array $values = []): ?array
{
    return rows($sql, $values)[0] ?? null;
}

function atomic(callable $operation): mixed
{
    db()->beginTransaction();
    try {
        $result = $operation();
        db()->commit();
        return $result;
    } catch (Throwable $error) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $error;
    }
}
