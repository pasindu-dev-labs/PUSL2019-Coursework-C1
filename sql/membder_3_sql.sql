-- Member 3: current website schema.
CREATE DATABASE  freelance_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE freelance_hub;
SET NAMES utf8mb4;
SET time_zone = '+00:00';

create table account (
  account_id bigint unsigned auto_increment primary key,
  username varchar(32) unique,
  role varchar(16) not null,
  profile_photo mediumblob,
  profile_photo_type varchar(16),
  profile_description text,
  profile_location varchar(100),
  email varchar(254) not null unique,
  password_hash varchar(255) not null,
  display_name varchar(100) not null,
  account_status varchar(16) not null default 'active',
  created_at datetime not null default current_timestamp,
  unique (account_id, role),
  check (role in ('freelancer','client','admin','manager')),
  check (
    (profile_photo is null and profile_photo_type is null)
    or (profile_photo is not null and profile_photo_type is not null
        and profile_photo_type in ('image/jpeg','image/png','image/webp')
        and octet_length(profile_photo) between 1 and 1048576)
  ),
  check (account_status in ('active','suspended'))
);

create table freelancer (
  account_id bigint unsigned primary key,
  role varchar(16) not null default 'freelancer',
  headline varchar(120) not null,
  bio text,
  hourly_rate decimal(12,2) not null,
  check (hourly_rate >= 0),
  check (role = 'freelancer'),
  foreign key (account_id, role) references account(account_id, role)
);

create table client (
  account_id bigint unsigned primary key,
  role varchar(16) not null default 'client',
  billing_address varchar(255) not null,
  client_type varchar(16) not null,
  check (client_type in ('individual','organization')),
  check (role = 'client'),
  foreign key (account_id, role) references account(account_id, role)
);

create table admin (
  account_id bigint unsigned primary key,
  role varchar(16) not null default 'admin',
  staff_code varchar(30) not null unique,
  check (role = 'admin'),
  foreign key (account_id, role) references account(account_id, role)
);

create table manager (
  account_id bigint unsigned primary key,
  role varchar(16) not null default 'manager',
  department varchar(100) not null,
  check (role = 'manager'),
  foreign key (account_id, role) references account(account_id, role)
);

create table individual_client (
  account_id bigint unsigned primary key,
  given_name varchar(80) not null,
  family_name varchar(80) not null,
  foreign key (account_id) references client(account_id)
);

create table organization_client (
  account_id bigint unsigned primary key,
  organization_name varchar(150) not null,
  registration_no varchar(50) not null unique,
  contact_name varchar(120) not null,
  foreign key (account_id) references client(account_id)
);

create table category (
  category_id bigint unsigned auto_increment primary key,
  category_name varchar(100) not null unique
);

create table ai_skill (
  skill_id bigint unsigned auto_increment primary key,
  skill_name varchar(120) not null,
  category_id bigint unsigned not null,
  unique (category_id, skill_name),
  foreign key (category_id) references category(category_id)
);

create table ai_service (
  service_id bigint unsigned auto_increment primary key,
  service_name varchar(100) not null,
  description text not null,
  category_id bigint unsigned not null,
  unique (category_id, service_name),
  foreign key (category_id) references category(category_id)
);

create table project (
  project_id bigint unsigned auto_increment primary key,
  title varchar(150) not null,
  brief text not null,
  budget decimal(12,2) not null,
  status varchar(16) not null default 'open',
  posted_at datetime not null default current_timestamp,
  client_id bigint unsigned not null,
  check (budget >= 0),
  check (status in ('draft','open','active','completed','cancelled')),
  foreign key (client_id) references client(account_id)
);

create table requirement (
  project_id bigint unsigned not null,
  requirement_no int unsigned not null,
  description text not null,
  priority varchar(12) not null,
  primary key (project_id, requirement_no),
  check (requirement_no > 0),
  check (priority in ('low','medium','high')),
  foreign key (project_id) references project(project_id)
);

create table freelancer_skill (
  freelancer_id bigint unsigned not null,
  skill_id bigint unsigned not null,
  expertise_level varchar(16) not null,
  primary key (freelancer_id, skill_id),
  check (expertise_level in ('beginner','intermediate','advanced','expert')),
  foreign key (freelancer_id) references freelancer(account_id),
  foreign key (skill_id) references ai_skill(skill_id)
);

create table freelancer_service (
  freelancer_id bigint unsigned not null,
  service_id bigint unsigned not null,
  listed_rate decimal(12,2),
  primary key (freelancer_id, service_id),
  check (listed_rate >= 0),
  foreign key (freelancer_id) references freelancer(account_id),
  foreign key (service_id) references ai_service(service_id)
);

create table project_skill (
  project_id bigint unsigned not null,
  skill_id bigint unsigned not null,
  minimum_level varchar(16) not null,
  primary key (project_id, skill_id),
  check (minimum_level in ('beginner','intermediate','advanced','expert')),
  foreign key (project_id) references project(project_id),
  foreign key (skill_id) references ai_skill(skill_id)
);

create table project_service (
  project_id bigint unsigned not null,
  service_id bigint unsigned not null,
  primary key (project_id, service_id),
  foreign key (project_id) references project(project_id),
  foreign key (service_id) references ai_service(service_id)
);

create table proposal (
  proposal_id bigint unsigned auto_increment primary key,
  cover_letter text not null,
  bid_amount decimal(12,2) not null,
  proposed_days smallint unsigned not null,
  status varchar(16) not null default 'submitted',
  submitted_at datetime not null default current_timestamp,
  freelancer_id bigint unsigned not null,
  project_id bigint unsigned not null,
  unique (project_id, freelancer_id),
  check (bid_amount > 0 and proposed_days > 0),
  check (status in ('submitted','accepted','rejected','withdrawn')),
  foreign key (freelancer_id) references freelancer(account_id),
  foreign key (project_id) references project(project_id)
);

create table assignment (
  assignment_id bigint unsigned auto_increment primary key,
  agreed_fee decimal(12,2) not null,
  awarded_at datetime not null default current_timestamp,
  due_date date not null,
  status varchar(16) not null default 'active',
  proposal_id bigint unsigned not null unique,
  check (agreed_fee > 0 and due_date >= date(awarded_at)),
  check (status in ('active','completed','cancelled')),
  foreign key (proposal_id) references proposal(proposal_id)
);

create table progress_update (
  update_id bigint unsigned auto_increment primary key,
  recorded_at datetime not null default current_timestamp,
  milestone varchar(120) not null,
  note text,
  assignment_id bigint unsigned not null,
  foreign key (assignment_id) references assignment(assignment_id)
);

create table payment (
  payment_id bigint unsigned auto_increment primary key,
  amount decimal(12,2) not null,
  status varchar(16) not null default 'pending',
  created_at datetime not null default current_timestamp,
  paid_at datetime,
  receipt_name varchar(255),
  receipt_type varchar(50),
  receipt_file mediumblob,
  reference varchar(100) unique,
  assignment_id bigint unsigned not null,
  check (amount > 0),
  check (status in ('pending','processing','paid','failed','refunded')),
  check (status <> 'processing' or (
    paid_at is null and receipt_name is not null and receipt_type is not null
    and receipt_type in ('application/pdf','image/jpeg','image/png')
    and receipt_file is not null and octet_length(receipt_file) between 1 and 2097152
  )),
  check (status not in ('paid','refunded') or paid_at is not null),
  foreign key (assignment_id) references assignment(assignment_id),
  key payment_revenue (status, paid_at)
);

create table review (
  review_id bigint unsigned auto_increment primary key,
  author_role varchar(12) not null,
  rating tinyint unsigned not null,
  comment text,
  created_at datetime not null default current_timestamp,
  assignment_id bigint unsigned not null,
  unique (assignment_id, author_role),
  check (author_role in ('client','freelancer')),
  check (rating between 1 and 5),
  foreign key (assignment_id) references assignment(assignment_id)
);

create table dispute (
  dispute_id bigint unsigned auto_increment primary key,
  reason varchar(120) not null,
  description text not null,
  status varchar(16) not null default 'open',
  opened_at datetime not null default current_timestamp,
  resolution text,
  assignment_id bigint unsigned not null,
  opened_by bigint unsigned not null,
  handled_by bigint unsigned,
  check (status in ('open','investigating','resolved','dismissed')),
  foreign key (assignment_id) references assignment(assignment_id),
  foreign key (opened_by) references account(account_id),
  foreign key (handled_by) references admin(account_id)
);

CREATE TABLE IF NOT EXISTS project_review (
        project_id BIGINT UNSIGNED PRIMARY KEY,
        FOREIGN KEY (project_id) REFERENCES project(project_id) ON DELETE CASCADE
    ) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS platform_info (
        id INT PRIMARY KEY, notice VARCHAR(500) NOT NULL
    ) ENGINE=InnoDB;

create view vw_account_login as
select a.account_id, a.username, a.email, a.password_hash, a.role,
       case a.role
         when 'freelancer' then 'freelancer-dashboard.html'
         when 'client' then 'client-dashboard.html'
         when 'admin' then 'admin-reports.html'
         when 'manager' then 'admin-reports.html'
       end as dashboard_page
from account a
left join freelancer f on f.account_id = a.account_id
left join client c on c.account_id = a.account_id
left join admin ad on ad.account_id = a.account_id
left join manager m on m.account_id = a.account_id
where a.account_status = 'active'
  and coalesce(f.account_id, c.account_id, ad.account_id, m.account_id) is not null;