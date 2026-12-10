<?php
declare(strict_types=1);

const ASSIGNMENT_BALANCE = "(a.agreed_fee - COALESCE((SELECT SUM(pay.amount) FROM payment pay
    WHERE pay.assignment_id=a.assignment_id AND pay.status='paid'),0))";

const PROJECT_PAYMENT_SUMMARY = "SELECT p.project_id,p.title,COUNT(a.assignment_id) AS assignment_count,
    COALESCE(SUM(a.agreed_fee),0) AS agreed_lkr,COALESCE(SUM(pay.settled_lkr),0) AS paid_lkr,
    COALESCE(SUM(a.agreed_fee),0)-COALESCE(SUM(pay.settled_lkr),0) AS balance_lkr
    FROM project p LEFT JOIN proposal b ON b.project_id=p.project_id
    LEFT JOIN assignment a ON a.proposal_id=b.proposal_id
    LEFT JOIN (SELECT assignment_id,SUM(amount) AS settled_lkr FROM payment WHERE status='paid'
      GROUP BY assignment_id) pay ON pay.assignment_id=a.assignment_id
    GROUP BY p.project_id,p.title";

const FREELANCER_DELIVERY_SUMMARY = "SELECT f.account_id AS freelancer_id,u.display_name,
    COUNT(a.assignment_id) AS assignment_count,SUM(CASE WHEN a.status='completed' THEN 1 ELSE 0 END) AS completed_count,
    ROUND(AVG(r.rating),2) AS average_client_rating
    FROM freelancer f JOIN account u USING(account_id)
    LEFT JOIN proposal b ON b.freelancer_id=f.account_id LEFT JOIN assignment a ON a.proposal_id=b.proposal_id
    LEFT JOIN review r ON r.assignment_id=a.assignment_id AND r.author_role='client'
    GROUP BY f.account_id,u.display_name";

function awardProposal(int|string $actor, string $proposal): array
{
    return atomic(function () use ($actor, $proposal) {
        $bid = one('SELECT b.*,p.client_id,p.status AS project_status FROM proposal b
            JOIN project p USING(project_id) WHERE b.proposal_id=? FOR UPDATE', [$proposal]);
        if (!$bid || (string) $bid['client_id'] !== (string) $actor) {
            reject(403, 'Only the posting client can award this proposal.');
        }
        if ($bid['status'] !== 'submitted' || !in_array($bid['project_status'], ['open','active'], true)) {
            reject(409, 'This proposal is no longer eligible for an award.');
        }
        run('INSERT INTO assignment (proposal_id,agreed_fee,due_date)
            VALUES (?,?,DATE_ADD(UTC_DATE(), INTERVAL ? DAY))', [$proposal,$bid['bid_amount'],$bid['proposed_days']]);
        $id = db()->lastInsertId();
        run("UPDATE project SET status='active' WHERE project_id=? AND status='open'", [$bid['project_id']]);
        run("UPDATE proposal SET status='accepted' WHERE proposal_id=?", [$proposal]);
        return ['assignment_id' => $id];
    });
}

function submitPayment(int|string $actor, string $id, string $amount, string $name, string $mime, string $file): array
{
    return atomic(function () use ($actor,$id,$amount,$name,$mime,$file) {
        $assignment = findAssignment($actor,$id,true);
        if ((string) $assignment['client_id'] !== (string) $actor
            || !in_array($assignment['status'], ['active','completed'], true)) {
            reject(403, 'This assignment is unavailable to that client.');
        }
        $available = one("SELECT a.agreed_fee - COALESCE(SUM(pay.amount),0) AS amount
            FROM assignment a LEFT JOIN payment pay ON pay.assignment_id=a.assignment_id AND pay.status IN ('processing','paid')
            WHERE a.assignment_id=? GROUP BY a.agreed_fee", [$id]);
        if ((float) $amount > (float) $available['amount']) {
            reject(400, 'Enter a positive amount within the available balance.');
        }
        run("INSERT INTO payment (assignment_id,amount,status,receipt_name,receipt_type,receipt_file)
            VALUES (?,?,'processing',?,?,?)", [$id,$amount,$name,$mime,$file]);
        return ['payment_id' => db()->lastInsertId(), 'status' => 'processing'];
    });
}

function confirmPayment(int|string $actor, string $id): void
{
    if (!run("UPDATE payment pay JOIN assignment a USING(assignment_id) JOIN proposal b ON b.proposal_id=a.proposal_id
        SET pay.status='paid',pay.paid_at=UTC_TIMESTAMP()
        WHERE pay.payment_id=? AND b.freelancer_id=? AND pay.status='processing'", [$id,$actor])->rowCount()) {
        reject(409, 'This payment is unavailable for confirmation.');
    }
}

function paymentReceipt(int|string $actor, string $id): ?array
{
    return one('SELECT pay.receipt_name,pay.receipt_type,pay.receipt_file FROM payment pay
        JOIN assignment a USING(assignment_id) JOIN proposal b ON b.proposal_id=a.proposal_id
        WHERE pay.payment_id=? AND b.freelancer_id=? AND pay.receipt_file IS NOT NULL', [$id,$actor]);
}

function revenueReport(string $start, string $end): array
{
    return rows("SELECT DATE_FORMAT(paid_at,'%Y-%m') AS revenue_month,
        COUNT(*) AS paid_installments,SUM(amount) AS revenue_lkr FROM payment
        WHERE status='paid' AND paid_at>=? AND DATE(paid_at)<=? GROUP BY revenue_month ORDER BY revenue_month", [$start,$end]);
}
