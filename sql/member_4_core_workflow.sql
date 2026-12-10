-- Run after Member 3. Installs two triggers and one procedure.
use freelance_hub;

-- Member 4: proposal eligibility and atomic awards.
DELIMITER $$
Create Trigger trg_assignment_before_insert
Before Insert On assignment
For Each Row
Begin
  Declare v_proposal_status varchar(16);
  Declare v_project_status varchar(16);

  Select b.status, p.status
  Into v_proposal_status, v_project_status
  From proposal b
  Inner Join project p On p.project_id = b.project_id
  Where b.proposal_id = New.proposal_id
  For Update;

  If v_proposal_status Is Null
     Or v_proposal_status <> 'submitted'
     Or v_project_status Not In ('open','active') Then
    Signal Sqlstate '45000' Set MESSAGE_TEXT = 'Proposal is not eligible for award';
  End If;
End$$

Create Trigger trg_assignment_after_insert
After Insert On assignment
For Each Row
Begin
  Declare v_project_id bigint unsigned;

  Select project_id Into v_project_id
  From proposal
  Where proposal_id = New.proposal_id;

  Update project Set status = 'active'
  Where project_id = v_project_id And status = 'open';

  Update proposal Set status = 'accepted'
  Where proposal_id = New.proposal_id;
End$$

Create Procedure sp_award_proposal(
  In p_client_id bigint unsigned,
  In p_proposal_id bigint unsigned
)
Begin
  Declare v_owner bigint unsigned;
  Declare v_bid decimal(12,2);
  Declare v_days smallint unsigned;
  Declare v_assignment_id bigint unsigned;

  Declare Exit Handler For Sqlexception
  Begin
    Rollback;
    Resignal;
  End;

  Start Transaction;
  Select p.client_id, b.bid_amount, b.proposed_days
  Into v_owner, v_bid, v_days
  From proposal b
  Inner Join project p On p.project_id = b.project_id
  Where b.proposal_id = p_proposal_id
  For Update;

  If v_owner Is Null Or p_client_id Is Null Or v_owner <> p_client_id Then
    Signal Sqlstate '45000' Set MESSAGE_TEXT = 'Only the posting client can award this proposal';
  End If;

  Insert Into assignment (proposal_id, agreed_fee, due_date)
  Values (p_proposal_id, v_bid, Date_Add(Utc_Date(), Interval v_days Day));
  Set v_assignment_id = Last_Insert_Id();
  Commit;

  Select v_assignment_id As assignment_id;
End$$
DELIMITER ;
