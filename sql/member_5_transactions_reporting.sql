-- Run after Members 3 and 4. Installs payment procedures, reporting functions and views.
USE freelance_hub;

DELIMITER $$
-- Member 5: settled installments and reporting.
CREATE FUNCTION fn_assignment_balance(p_assignment_id BIGINT UNSIGNED)
RETURNS DECIMAL(16,2)
READS SQL DATA
BEGIN
  DECLARE v_balance DECIMAL(16,2);
  SELECT a.agreed_fee - COALESCE((
    SELECT SUM(p.amount)
    FROM payment p
    WHERE p.assignment_id = a.assignment_id AND p.status = 'paid'
  ), 0)
  INTO v_balance
  FROM assignment a
  WHERE a.assignment_id = p_assignment_id;
  RETURN v_balance;
END$$

CREATE FUNCTION fn_freelancer_rating(p_freelancer_id BIGINT UNSIGNED)
RETURNS DECIMAL(4,2)
READS SQL DATA
BEGIN
  DECLARE v_rating DECIMAL(4,2);
  SELECT AVG(r.rating) INTO v_rating
  FROM proposal b
  INNER JOIN assignment a ON a.proposal_id = b.proposal_id
  INNER JOIN review r ON r.assignment_id = a.assignment_id
  WHERE b.freelancer_id = p_freelancer_id AND r.author_role = 'client';
  RETURN v_rating;
END$$

CREATE PROCEDURE sp_revenue_report(IN p_start DATE, IN p_end DATE)
READS SQL DATA
BEGIN
  IF p_start IS NULL OR p_end IS NULL OR p_start > p_end THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Supply a valid start and end date';
  END IF;

  SELECT DATE_FORMAT(paid_at, '%Y-%m') AS revenue_month,
         COUNT(*) AS paid_installments, SUM(amount) AS revenue_lkr
  FROM payment
  WHERE status = 'paid' AND paid_at >= p_start AND DATE(paid_at) <= p_end
  GROUP BY DATE_FORMAT(paid_at, '%Y-%m')
  ORDER BY revenue_month;
END$$

-- The website passes the signed-in client's ID and the uploaded file bytes.
CREATE PROCEDURE sp_submit_payment(
  IN p_client_id BIGINT UNSIGNED,
  IN p_assignment_id BIGINT UNSIGNED,
  IN p_amount DECIMAL(12,2),
  IN p_receipt_name VARCHAR(255),
  IN p_receipt_type VARCHAR(50),
  IN p_receipt_file MEDIUMBLOB
)
BEGIN
  DECLARE v_fee DECIMAL(12,2);
  DECLARE v_committed DECIMAL(20,2);
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;
  -- Lock the assignment so two submissions cannot spend the same balance.
  SELECT a.agreed_fee INTO v_fee
  FROM assignment a
  JOIN proposal b ON b.proposal_id = a.proposal_id
  JOIN project p ON p.project_id = b.project_id
  WHERE a.assignment_id = p_assignment_id AND p.client_id = p_client_id
    AND a.status IN ('active', 'completed')
  FOR UPDATE;

  IF v_fee IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'This assignment is unavailable to that client.';
  END IF;

  IF p_receipt_name IS NULL OR TRIM(p_receipt_name) = ''
     OR p_receipt_type IS NULL OR p_receipt_type NOT IN ('application/pdf','image/jpeg','image/png')
     OR p_receipt_file IS NULL OR OCTET_LENGTH(p_receipt_file) NOT BETWEEN 1 AND 2097152 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Upload a PDF, JPG or PNG receipt up to 2 MB.';
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_committed
  FROM payment
  WHERE assignment_id = p_assignment_id AND status IN ('processing', 'paid');

  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > v_fee - v_committed THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Enter a positive amount within the available balance.';
  END IF;

  INSERT INTO payment (assignment_id, amount, status, receipt_name, receipt_type, receipt_file)
  VALUES (p_assignment_id, p_amount, 'processing', p_receipt_name, p_receipt_type, p_receipt_file);
  COMMIT;
  SELECT LAST_INSERT_ID() AS payment_id, 'processing' AS status;
END$$

-- Only the freelancer who won the assignment can confirm its receipt.
CREATE PROCEDURE sp_confirm_payment(
  IN p_freelancer_id BIGINT UNSIGNED,
  IN p_payment_id BIGINT UNSIGNED
)
BEGIN
  UPDATE payment pay
  JOIN assignment a ON a.assignment_id = pay.assignment_id
  JOIN proposal b ON b.proposal_id = a.proposal_id
  SET pay.status = 'paid', pay.paid_at = UTC_TIMESTAMP()
  WHERE pay.payment_id = p_payment_id AND b.freelancer_id = p_freelancer_id
    AND pay.status = 'processing';

  IF ROW_COUNT() = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'This payment is unavailable for confirmation.';
  END IF;
END$$

-- Use the signed-in freelancer's ID to fetch a receipt for review.
CREATE PROCEDURE sp_get_payment_receipt(
  IN p_freelancer_id BIGINT UNSIGNED,
  IN p_payment_id BIGINT UNSIGNED
)
BEGIN
  SELECT pay.receipt_name, pay.receipt_type, pay.receipt_file
  FROM payment pay
  JOIN assignment a ON a.assignment_id = pay.assignment_id
  JOIN proposal b ON b.proposal_id = a.proposal_id
  WHERE pay.payment_id = p_payment_id AND b.freelancer_id = p_freelancer_id
    AND pay.receipt_file IS NOT NULL;
END$$

DELIMITER ;

CREATE VIEW vw_project_payment_summary AS
SELECT p.project_id, p.title, COUNT(a.assignment_id) AS assignment_count,
       COALESCE(SUM(a.agreed_fee), 0) AS agreed_lkr,
       COALESCE(SUM(pay.settled_lkr), 0) AS paid_lkr,
       COALESCE(SUM(a.agreed_fee), 0) - COALESCE(SUM(pay.settled_lkr), 0) AS balance_lkr
FROM project p
LEFT JOIN proposal b ON b.project_id = p.project_id
LEFT JOIN assignment a ON a.proposal_id = b.proposal_id
LEFT JOIN (
  SELECT assignment_id, SUM(amount) AS settled_lkr
  FROM payment
  WHERE status = 'paid'
  GROUP BY assignment_id
) pay ON pay.assignment_id = a.assignment_id
GROUP BY p.project_id, p.title;

CREATE VIEW vw_freelancer_delivery_summary AS
SELECT f.account_id AS freelancer_id, u.display_name,
       COUNT(a.assignment_id) AS assignment_count,
       SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
       ROUND(AVG(r.rating), 2) AS average_client_rating
FROM freelancer f
INNER JOIN account u ON u.account_id = f.account_id
LEFT JOIN proposal b ON b.freelancer_id = f.account_id
LEFT JOIN assignment a ON a.proposal_id = b.proposal_id
LEFT JOIN review r ON r.assignment_id = a.assignment_id AND r.author_role = 'client'
GROUP BY f.account_id, u.display_name;
