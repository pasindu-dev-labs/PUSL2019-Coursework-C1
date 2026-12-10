<?php
declare(strict_types=1);

const PROJECT_STATUS = "IF(EXISTS(SELECT 1 FROM project_review r WHERE r.project_id=p.project_id),'awaiting approval',p.status)";
const PROJECT_SELECT = 'SELECT p.project_id,p.title,p.brief,p.budget,' . PROJECT_STATUS . ' AS status,p.posted_at,
    a.display_name AS client_name,(SELECT COUNT(*) FROM proposal b WHERE b.project_id=p.project_id) AS proposal_count,
    (SELECT GROUP_CONCAT(DISTINCT s.skill_name ORDER BY s.skill_name SEPARATOR ", ")
     FROM project_skill ps JOIN ai_skill s USING(skill_id) WHERE ps.project_id=p.project_id) AS skills_summary,
    (SELECT GROUP_CONCAT(DISTINCT c.category_name ORDER BY c.category_name SEPARATOR ", ")
     FROM category c WHERE EXISTS (SELECT 1 FROM project_skill ps JOIN ai_skill s USING(skill_id)
       WHERE ps.project_id=p.project_id AND s.category_id=c.category_id)
       OR EXISTS (SELECT 1 FROM project_service ps JOIN ai_service s USING(service_id)
       WHERE ps.project_id=p.project_id AND s.category_id=c.category_id)) AS categories,
    (SELECT GROUP_CONCAT(DISTINCT ps.minimum_level ORDER BY ps.minimum_level SEPARATOR ", ")
     FROM project_skill ps WHERE ps.project_id=p.project_id) AS levels
    FROM project p JOIN account a ON a.account_id=p.client_id';
const ASSIGNMENT_FROM = ' FROM assignment a JOIN proposal b ON b.proposal_id=a.proposal_id JOIN project p ON p.project_id=b.project_id';

function catalogue(string $route, ?array $viewer): array
{
    switch ($route) {
        case 'catalogue':
            return [
                'categories' => rows('SELECT * FROM category ORDER BY category_name'),
                'skills' => rows('SELECT * FROM ai_skill ORDER BY skill_name'),
                'services' => rows('SELECT s.*,c.category_name FROM ai_service s JOIN category c USING(category_id) ORDER BY s.service_name'),
            ];
        case 'projects':
            $includeCompleted = ($_GET['include_completed'] ?? '') === '1';
            $visibleStatuses = $includeCompleted ? "('open','active','completed')" : "('open','active')";
            return rows(PROJECT_SELECT . " WHERE p.status IN $visibleStatuses
                ORDER BY (p.status='completed'),p.project_id DESC LIMIT 100");
        case 'project':
            $id = keyId($_GET['id'] ?? null);
            $project = one(PROJECT_SELECT .
                " WHERE p.project_id=? AND (p.status IN ('open','active','completed') OR p.client_id=?)",
                [$id, $viewer['account_id'] ?? null]);
            if (!$project) {
                reject(404, 'Project not found.');
            }
            $project['requirements'] = rows('SELECT requirement_no,description,priority FROM requirement WHERE project_id=? ORDER BY requirement_no', [$id]);
            $project['skills'] = rows('SELECT s.skill_name FROM project_skill ps JOIN ai_skill s USING(skill_id) WHERE ps.project_id=?', [$id]);
            return $project;
        case 'talent':
            $query = "SELECT f.account_id,a.display_name,f.headline,COALESCE(a.profile_description,f.bio) AS bio,
                a.profile_location AS location,f.hourly_rate,v.average_client_rating,
                a.profile_photo IS NOT NULL AS has_public_photo,
                (SELECT GROUP_CONCAT(s.skill_name ORDER BY s.skill_name SEPARATOR ', ')
                 FROM freelancer_skill fs JOIN ai_skill s USING(skill_id) WHERE fs.freelancer_id=f.account_id) AS skills,
                (SELECT GROUP_CONCAT(DISTINCT c.category_name ORDER BY c.category_name SEPARATOR ', ')
                 FROM freelancer_skill fs JOIN ai_skill s USING(skill_id) JOIN category c USING(category_id)
                 WHERE fs.freelancer_id=f.account_id) AS categories,
                (SELECT GROUP_CONCAT(DISTINCT fs.expertise_level ORDER BY fs.expertise_level SEPARATOR ', ')
                 FROM freelancer_skill fs WHERE fs.freelancer_id=f.account_id) AS levels
                FROM freelancer f JOIN account a USING(account_id)
                JOIN (" . FREELANCER_DELIVERY_SUMMARY . ") v ON v.freelancer_id=f.account_id
                WHERE a.account_status='active'";
            if (!isset($_GET['id'])) {
                return rows($query . ' ORDER BY a.display_name LIMIT 100');
            }
            $id = keyId($_GET['id']);
            $freelancer = one($query . ' AND f.account_id=?', [$id]);
            if (!$freelancer) {
                reject(404, 'Freelancer not found.');
            }
            $freelancer['client_ratings'] = rows("SELECT r.rating,DATE(r.created_at) AS rated_on FROM review r
                JOIN assignment a USING(assignment_id) JOIN proposal b USING(proposal_id)
                WHERE b.freelancer_id=? AND r.author_role='client' ORDER BY r.created_at DESC,r.review_id DESC", [$id]);
            return $freelancer;
    }
    reject(404, 'Catalogue item not found.');
}

function profile(array $user, ?array $body): array
{
    $id = $user['account_id'];
    if ($body === null) {
        return $user + one('SELECT COALESCE(a.profile_description,f.bio) AS description,a.profile_location AS location
            FROM account a LEFT JOIN freelancer f USING(account_id) WHERE a.account_id=?', [$id]);
    }
    $name = field($body['name'] ?? null, 'display name', 100);
    $description = field($body['description'] ?? null, 'description', 2000, true);
    $location = field($body['location'] ?? null, 'location', 100, true);
    $photo = $mime = null;
    if (isset($body['photo'])) {
        if (!is_string($body['photo']) || !preg_match('#^data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$#D', $body['photo'], $match)) {
            reject(400, 'Choose a JPG, PNG, or WebP image.');
        }
        $photo = base64_decode($match[2], true);
        $mime = $match[1];
        if ($photo === false || strlen($photo) > 1048576 || (@getimagesizefromstring($photo)['mime'] ?? null) !== $mime) {
            reject(400, 'Choose a valid image up to 1 MB.');
        }
    }
    return atomic(function () use ($user, $body, $id, $name, $description, $location, $photo, $mime) {
        run('UPDATE account SET display_name=?,profile_description=?,profile_location=? WHERE account_id=?',
            [$name,$description,$location,$id]);
        if (array_key_exists('photo', $body)) {
            run('UPDATE account SET profile_photo=?,profile_photo_type=? WHERE account_id=?', [$photo,$mime,$id]);
        }
        if ($user['freelancer']) {
            run('UPDATE freelancer SET bio=? WHERE account_id=?', [$description,$id]);
        }
        return ['ok' => true];
    });
}

function marketplace(string $route, array $user, ?array $body): array
{
    $actor = $user['account_id'];
    if ($body === null) {
        return match ($route) {
            'notice' => one('SELECT notice FROM platform_info WHERE id=1') ?? ['notice' => ''],
            'client/projects' => $user['client'] ? rows('SELECT p.project_id,p.title,' . PROJECT_STATUS .
                ' AS status,v.assignment_count,v.paid_lkr,v.balance_lkr FROM project p
                JOIN (' . PROJECT_PAYMENT_SUMMARY . ') v USING(project_id) WHERE p.client_id=? ORDER BY p.project_id DESC', [$actor])
                : reject(403, 'Client access required.'),
            'client/proposals' => $user['client'] ? rows('SELECT b.*,a.display_name AS freelancer_name FROM proposal b
                JOIN project p USING(project_id) JOIN account a ON a.account_id=b.freelancer_id
                WHERE p.client_id=? AND p.project_id=? ORDER BY b.submitted_at DESC', [$actor,keyId($_GET['id'] ?? null)])
                : reject(403, 'Client access required.'),
            'freelancer/proposals' => $user['freelancer'] ? rows('SELECT b.*,p.title FROM proposal b JOIN project p USING(project_id)
                WHERE b.freelancer_id=? ORDER BY b.proposal_id DESC', [$actor]) : reject(403, 'Freelancer access required.'),
            'freelancer/settings' => $user['freelancer'] ? one('SELECT headline,bio,hourly_rate FROM freelancer WHERE account_id=?', [$actor])
                : reject(403, 'Freelancer access required.'),
            'assignments' => rows("SELECT a.*,p.title,p.client_id,b.freelancer_id,freelancer.display_name AS freelancer_name,
                " . ASSIGNMENT_BALANCE . " AS balance_lkr,
                EXISTS(SELECT 1 FROM review r WHERE r.assignment_id=a.assignment_id AND r.author_role='client') AS client_reviewed"
                . ASSIGNMENT_FROM . ' JOIN account freelancer ON freelancer.account_id=b.freelancer_id
                WHERE p.client_id=? OR b.freelancer_id=? ORDER BY a.assignment_id DESC', [$actor,$actor]),
            'payments' => rows('SELECT pay.payment_id,pay.assignment_id,pay.amount,pay.status,pay.paid_at,pay.created_at,
                p.title,IF(p.client_id=?,freelancer.display_name,client.display_name) AS counterparty'
                . ASSIGNMENT_FROM . ' JOIN payment pay ON pay.assignment_id=a.assignment_id
                JOIN account freelancer ON freelancer.account_id=b.freelancer_id
                JOIN account client ON client.account_id=p.client_id
                WHERE p.client_id=? OR b.freelancer_id=? ORDER BY pay.payment_id DESC', [$actor,$actor,$actor]),
            'assignment' => assignmentDetails($actor, keyId($_GET['id'] ?? null)),
            default => reject(404, 'Page not found.'),
        };
    }
    if ($user['client']) {
        switch ($route) {
            case 'projects':
                return postProject($actor, $body);
            case 'project/publish':
                $count = run("INSERT IGNORE INTO project_review (project_id) SELECT project_id FROM project
                    WHERE project_id=? AND client_id=? AND status='draft'", [keyId($body['project'] ?? null),$actor])->rowCount();
                if (!$count) {
                    reject(409, 'This draft is unavailable or already awaiting approval.');
                }
                return ['ok' => true];
            case 'award':
                return awardProposal($actor,keyId($body['proposal'] ?? null));
        }
    }
    if ($user['freelancer']) {
        if ($route === 'freelancer/settings') {
            return saveFreelancer($actor, $body);
        }
        if ($route === 'proposals') {
            $days = filter_var($body['days'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1,'max_range' => 365]]);
            if ($days === false) {
                reject(400, 'Enter 1 to 365 proposed days.');
            }
            $count = run("INSERT INTO proposal (project_id,freelancer_id,bid_amount,proposed_days,cover_letter)
                SELECT project_id,?,?,?,? FROM project WHERE project_id=? AND status IN ('open','active') AND client_id<>?",
                [$actor,moneyValue($body['amount'] ?? null),$days,field($body['note'] ?? null,'cover letter',5000),keyId($body['project'] ?? null),$actor])->rowCount();
            if (!$count) {
                reject(409, 'This project is unavailable for proposals.');
            }
            return ['proposal_id' => db()->lastInsertId()];
        }
    }
    if (str_starts_with($route, 'assignment/')) {
        return updateAssignment($route, $actor, $body);
    }
    reject(403, 'This action is unavailable for your account.');
}

function postProject(int|string $actor, array $body): array
{
    $requirements = $body['requirements'] ?? [];
    if (!is_array($requirements) || !array_is_list($requirements) || count($requirements) > 20) {
        reject(400, 'Use at most 20 requirements.');
    }
    return atomic(function () use ($actor, $body, $requirements) {
        run("INSERT INTO project (title,brief,budget,status,client_id) VALUES (?,?,?,'draft',?)",
            [field($body['title'] ?? null,'project title',150),field($body['brief'] ?? null,'project brief',5000),
             moneyValue($body['budget'] ?? null,true),$actor]);
        $id = db()->lastInsertId();
        if (empty($body['draft'])) {
            run('INSERT INTO project_review (project_id) VALUES (?)', [$id]);
        }
        foreach ($requirements as $index => $requirement) {
            run("INSERT INTO requirement (project_id,requirement_no,description,priority) VALUES (?,?,?,'high')",
                [$id,$index+1,field($requirement,'requirement',500)]);
        }
        if (!empty($body['skill'])) {
            $level = $body['level'] ?? 'intermediate';
            if (!in_array($level, ['beginner', 'intermediate', 'advanced', 'expert'], true)) {
                reject(400, 'Choose a valid experience level.');
            }
            run('INSERT INTO project_skill (project_id,skill_id,minimum_level) VALUES (?,?,?)', [$id,keyId($body['skill']),$level]);
        }
        if (!empty($body['service'])) {
            run('INSERT INTO project_service (project_id,service_id) VALUES (?,?)', [$id,keyId($body['service'])]);
        }
        return ['project_id' => $id];
    });
}

function saveFreelancer(int|string $actor, array $body): array
{
    return atomic(function () use ($actor, $body) {
        run('UPDATE freelancer SET headline=?,hourly_rate=? WHERE account_id=?',
            [field($body['headline'] ?? null,'headline',120),moneyValue($body['rate'] ?? null,true),$actor]);
        if (isset($body['bio'])) {
            $bio = field($body['bio'],'bio',2000,true);
            run('UPDATE freelancer SET bio=? WHERE account_id=?', [$bio,$actor]);
            run('UPDATE account SET profile_description=? WHERE account_id=?', [$bio,$actor]);
        }
        if (!empty($body['skill'])) {
            run("INSERT INTO freelancer_skill (freelancer_id,skill_id,expertise_level) VALUES (?,?,'intermediate')
                ON DUPLICATE KEY UPDATE freelancer_id=freelancer_skill.freelancer_id", [$actor,keyId($body['skill'])]);
        }
        if (!empty($body['service'])) {
            run('INSERT INTO freelancer_service (freelancer_id,service_id) VALUES (?,?)
                ON DUPLICATE KEY UPDATE freelancer_id=freelancer_service.freelancer_id', [$actor,keyId($body['service'])]);
        }
        return ['ok' => true];
    });
}

function findAssignment(int|string $actor, string $id, bool $lock = false): array
{
    $row = one('SELECT a.*,p.client_id,b.freelancer_id' . ASSIGNMENT_FROM .
        ' WHERE a.assignment_id=? AND (p.client_id=? OR b.freelancer_id=?)' . ($lock ? ' FOR UPDATE' : ''), [$id,$actor,$actor]);
    return $row ?? reject(404, 'Assignment not found.');
}

function assignmentDetails(int|string $actor, string $id): array
{
    return [
        'assignment' => findAssignment($actor,$id),
        'progress' => rows('SELECT * FROM progress_update WHERE assignment_id=? ORDER BY recorded_at,update_id', [$id]),
        'payments' => rows('SELECT payment_id, amount, status, paid_at, receipt_name FROM payment WHERE assignment_id=? ORDER BY payment_id DESC', [$id]),
        'reviews' => rows('SELECT * FROM review WHERE assignment_id=? ORDER BY review_id DESC', [$id]),
        'disputes' => rows('SELECT * FROM dispute WHERE assignment_id=? ORDER BY dispute_id DESC', [$id]),
    ];
}

function updateAssignment(string $route, int|string $actor, array $body): array
{
    $id = keyId($body['assignment'] ?? null);
    if ($route === 'assignment/payment') {
        $encoded = $body['receipt'] ?? null;
        $file = is_string($encoded) ? base64_decode($encoded, true) : false;
        if ($file === false || strlen($file) < 1 || strlen($file) > 2097152) {
            reject(400, 'Upload a PDF, JPG or PNG receipt up to 2 MB.');
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($file);
        if (!in_array($mime, ['application/pdf','image/jpeg','image/png'], true)) {
            reject(400, 'The receipt must be a PDF, JPG or PNG file.');
        }
        return submitPayment($actor,$id,
            moneyValue($body['amount'] ?? null),field($body['receiptName'] ?? null,'receipt name',255),$mime,$file);
    }
    if ($route === 'assignment/confirm-payment') {
        confirmPayment($actor,keyId($body['payment'] ?? null));
        return ['ok' => true];
    }
    return atomic(function () use ($route, $actor, $id, $body) {
        $assignment = findAssignment($actor,$id,true);
        $client = (string) $assignment['client_id'] === (string) $actor;
        $freelancer = (string) $assignment['freelancer_id'] === (string) $actor;
        $status = $assignment['status'];
        if ($route === 'assignment/progress' && $freelancer && $status === 'active') {
            run('INSERT INTO progress_update (assignment_id,milestone,note) VALUES (?,?,?)',
                [$id,field($body['milestone'] ?? null,'milestone',120),field($body['note'] ?? null,'progress notes',2000,true)]);
        } elseif ($route === 'assignment/complete' && $client && $status === 'active') {
            run("UPDATE assignment SET status='completed' WHERE assignment_id=?", [$id]);
        } elseif ($route === 'assignment/review' && $status === 'completed') {
            $role = $body['role'] ?? null;
            if (!(($role === 'client' && $client) || ($role === 'freelancer' && $freelancer))) {
                reject(403, 'You cannot review in that role.');
            }
            $rating = filter_var($body['rating'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1,'max_range' => 5]]);
            if ($rating === false) {
                reject(400, 'Choose a rating from 1 to 5.');
            }
            if (one('SELECT review_id FROM review WHERE assignment_id=? AND author_role=?', [$id,$role])) {
                reject(409, 'You have already rated this assignment.');
            }
            run('INSERT INTO review (assignment_id,author_role,rating,comment) VALUES (?,?,?,?)',
                [$id,$role,$rating,field($body['comment'] ?? null,'review',2000,true)]);
        } elseif ($route === 'assignment/dispute') {
            run('INSERT INTO dispute (assignment_id,opened_by,reason,description) VALUES (?,?,?,?)',
                [$id,$actor,field($body['reason'] ?? null,'reason',120),field($body['description'] ?? null,'description',2000)]);
        } else {
            reject(403, 'This action is unavailable for your role or assignment status.');
        }
        return ['ok' => true];
    });
}
