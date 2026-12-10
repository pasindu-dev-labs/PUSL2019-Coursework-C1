<?php
declare(strict_types=1);

function downloadStaffReport(array $report, string $start, string $end, bool $admin): never
{
    $sections = [
        'revenue' => 'Revenue (LKR)',
        'trends' => 'Monthly project activity',
        'clients' => 'Clients',
        'services' => 'Services',
        'proposals' => 'Proposals',
        'projects' => 'Project payment summary (LKR)',
        'freelancers' => 'Freelancer delivery summary',
    ];
    if ($admin) {
        $sections['disputes'] = 'Disputes';
    }
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="freelancehub-report-' . $start . '-to-' . $end . '.csv"');
    $output = fopen('php://output', 'w');
    fwrite($output, "\xEF\xBB\xBF");
    fputcsv($output, ['FreelanceHub activity and revenue report', $start, $end], ',', '"', '');
    foreach ($sections as $key => $title) {
        fputcsv($output, [], ',', '"', '');
        fputcsv($output, [$title], ',', '"', '');
        $rows = $report[$key];
        if (!$rows) {
            fputcsv($output, ['No records'], ',', '"', '');
            continue;
        }
        fputcsv($output, array_keys($rows[0]), ',', '"', '');
        foreach ($rows as $row) {
            $values = array_map(static function ($value) {
                if (is_string($value) && !is_numeric($value) && preg_match('/^[\s\p{C}]*[=+\-@]|^[\t\r\n]/u', $value)) {
                    return "'" . $value;
                }
                return $value;
            }, array_values($row));
            fputcsv($output, $values, ',', '"', '');
        }
    }
    fclose($output);
    exit;
}

function staff(string $route, array $user, ?array $body): array
{
    $admin = $user['admin'];
    if ((!$admin && !$user['manager']) || (!$admin && ($body !== null || str_starts_with($route, 'admin/')))) {
        reject(403, 'Staff access required.');
    }
    if ($body === null && in_array($route, ['reports','reports/download'], true)) {
        $start = dateValue($_GET['start'] ?? null);
        $end = dateValue($_GET['end'] ?? null);
        if ($start > $end) {
            reject(400, 'End date must follow start date.');
        }
        $report = [
            'revenue' => revenueReport($start,$end),
            'projects' => rows(PROJECT_PAYMENT_SUMMARY . ' ORDER BY p.project_id DESC'),
            'freelancers' => rows(FREELANCER_DELIVERY_SUMMARY . ' ORDER BY freelancer_id'),
            'disputes' => $admin ? rows('SELECT * FROM dispute ORDER BY dispute_id DESC') : [],
            'clients' => rows('SELECT a.display_name,COUNT(p.project_id) AS projects FROM client c JOIN account a USING(account_id)
                LEFT JOIN project p ON p.client_id=c.account_id GROUP BY c.account_id,a.display_name ORDER BY a.display_name'),
            'services' => rows('SELECT s.service_name,COUNT(ps.project_id) AS projects FROM ai_service s LEFT JOIN project_service ps
                USING(service_id) GROUP BY s.service_id,s.service_name ORDER BY s.service_name'),
            'trends' => rows("SELECT DATE_FORMAT(posted_at,'%Y-%m') AS month,COUNT(*) AS projects FROM project
                WHERE status<>'draft' AND DATE(posted_at) BETWEEN ? AND ? GROUP BY month ORDER BY month", [$start,$end]),
            'proposals' => rows('SELECT p.title,a.display_name,b.bid_amount,b.status FROM proposal b JOIN project p USING(project_id)
                JOIN account a ON a.account_id=b.freelancer_id ORDER BY b.proposal_id DESC'),
        ];
        if ($route === 'reports/download') {
            downloadStaffReport($report, $start, $end, $admin);
        }
        return $report;
    }
    if ($body === null && $route === 'admin/overview') {
        return [
            'queue' => rows('SELECT p.project_id,p.title,p.brief,p.budget FROM project_review r JOIN project p USING(project_id) ORDER BY p.project_id'),
            'accounts' => rows("SELECT a.account_id,a.display_name,a.account_status,IF(c.account_id IS NULL,'Freelancer','Client') AS role
                FROM account a LEFT JOIN client c USING(account_id) LEFT JOIN freelancer f USING(account_id)
                LEFT JOIN admin d USING(account_id) LEFT JOIN manager m USING(account_id)
                WHERE d.account_id IS NULL AND m.account_id IS NULL AND (c.account_id IS NOT NULL OR f.account_id IS NOT NULL)
                ORDER BY a.display_name"),
            'payments' => rows('SELECT payment_id,assignment_id,amount,status FROM payment ORDER BY payment_id DESC'),
            'notice' => one('SELECT notice FROM platform_info WHERE id=1')['notice'] ?? '',
        ];
    }
    if ($body === null) {
        reject(404, 'Report not found.');
    }

    switch ($route) {
        case 'admin/approve':
            $id = keyId($body['project'] ?? null);
            atomic(function () use ($id) {
                if (!run('DELETE FROM project_review WHERE project_id=?', [$id])->rowCount()
                    || !run("UPDATE project SET status='open',posted_at=UTC_TIMESTAMP() WHERE project_id=? AND status='draft'", [$id])->rowCount()) {
                    reject(409, 'Project is no longer awaiting review.');
                }
            });
            break;
        case 'admin/account':
            $status = $body['status'] ?? null;
            if (!in_array($status, ['active','suspended'], true)) {
                reject(400, 'Choose a valid account status.');
            }
            $updated = run('UPDATE account a SET account_status=? WHERE account_id=?
                AND NOT EXISTS(SELECT 1 FROM admin WHERE account_id=a.account_id)
                AND NOT EXISTS(SELECT 1 FROM manager WHERE account_id=a.account_id)
                AND (EXISTS(SELECT 1 FROM client WHERE account_id=a.account_id)
                    OR EXISTS(SELECT 1 FROM freelancer WHERE account_id=a.account_id))',
                [$status,keyId($body['account'] ?? null)])->rowCount();
            if (!$updated) {
                reject(409, 'This account is unavailable or already has that status.');
            }
            break;
        case 'admin/refund':
            if (!run("UPDATE payment SET status='refunded' WHERE payment_id=? AND status='paid'",
                [keyId($body['payment'] ?? null)])->rowCount()) {
                reject(409, 'Only paid ledger entries can be refunded.');
            }
            break;
        case 'admin/notice':
            run('REPLACE INTO platform_info (id,notice) VALUES (1,?)', [field($body['notice'] ?? null,'notice',500,true)]);
            break;
        case 'reports/category':
            run('INSERT INTO category (category_name) VALUES (?)', [field($body['name'] ?? null,'category name',100)]);
            break;
        case 'admin/catalogue':
            $name = field($body['name'] ?? null,'name',100);
            $category = keyId($body['category'] ?? null);
            match ($body['kind'] ?? null) {
                'category' => run('UPDATE category SET category_name=? WHERE category_id=?', [$name,$category]),
                'skill' => run('INSERT INTO ai_skill (skill_name,category_id) VALUES (?,?)', [$name,$category]),
                'service' => run('INSERT INTO ai_service (service_name,category_id,description) VALUES (?,?,?)',
                    [$name,$category,field($body['description'] ?? null,'description',2000)]),
                default => reject(400, 'Unknown catalogue operation.'),
            };
            break;
        case 'admin/catalogue/edit':
            $id = keyId($body['item'] ?? null);
            $category = keyId($body['category'] ?? null);
            $kind = $body['kind'] ?? null;
            if ($kind === 'skill') {
                $name = field($body['name'] ?? null, 'skill name', 120);
                $updated = run('UPDATE ai_skill SET skill_name=?,category_id=? WHERE skill_id=?', [$name,$category,$id]);
                $exists = 'SELECT 1 FROM ai_skill WHERE skill_id=?';
            } elseif ($kind === 'service') {
                $name = field($body['name'] ?? null, 'service name', 100);
                $description = field($body['description'] ?? null, 'description', 2000);
                $updated = run('UPDATE ai_service SET service_name=?,description=?,category_id=? WHERE service_id=?',
                    [$name,$description,$category,$id]);
                $exists = 'SELECT 1 FROM ai_service WHERE service_id=?';
            } else {
                reject(400, 'Choose a skill or service.');
            }
            if (!$updated->rowCount() && !one($exists, [$id])) {
                reject(404, 'This catalogue item no longer exists.');
            }
            break;
        case 'admin/catalogue/delete':
            $id = keyId($body['item'] ?? null);
            $sql = match ($body['kind'] ?? null) {
                'skill' => 'DELETE FROM ai_skill WHERE skill_id=?',
                'service' => 'DELETE FROM ai_service WHERE service_id=?',
                default => reject(400, 'Choose a skill or service.'),
            };
            try {
                $deleted = run($sql, [$id])->rowCount();
            } catch (PDOException $error) {
                if ((int) ($error->errorInfo[1] ?? 0) === 1451) {
                    reject(409, 'This item is linked to a project or freelancer and cannot be deleted.');
                }
                throw $error;
            }
            if (!$deleted) {
                reject(404, 'This catalogue item no longer exists.');
            }
            break;
        case 'reports/dispute':
            $id = keyId($body['dispute'] ?? null);
            $actor = $user['account_id'];
            $result = !empty($body['resolution'])
                ? run("UPDATE dispute SET status='resolved',resolution=? WHERE dispute_id=? AND handled_by=? AND status='investigating'",
                    [field($body['resolution'],'resolution',2000),$id,$actor])
                : run("UPDATE dispute SET status='investigating',handled_by=? WHERE dispute_id=? AND status='open' AND handled_by IS NULL", [$actor,$id]);
            if (!$result->rowCount()) {
                reject(409, 'This dispute cannot be updated by your account.');
            }
            break;
        default:
            reject(404, 'Unknown staff action.');
    }
    return ['ok' => true];
}
