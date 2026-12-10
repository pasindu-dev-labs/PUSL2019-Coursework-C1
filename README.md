# AI FreelanceHub

**Hosted website:** [Open AI FreelanceHub](https://aifreelancehub.free.nf/index.html)

AI FreelanceHub is a marketplace for AI freelance work, built for PUSL2019 Information Management & Retrieval (C1) group coursework. Clients can post projects, browse AI specialists, and review proposals. Freelancers can list services, apply for projects, and track assignments. The website also supports payments, reviews, and staff reporting.

## Demo accounts and dashboards

1. Open the hosted website and choose **Log in**.
2. Check the **Account type** column below and use the username and password for the role you want to try. Enter the username in the **Username or email** field.
3. After signing in, the website opens the dashboard for the account’s role. Check the dashboard heading or workspace label to confirm you are in the right place. Log out before trying another role.

| Account type | Username | Password | Dashboard after sign-in |
| --- | --- | --- | --- |
| Admin | `admin01` | `AdminDemo01!` | **Administration** — manage accounts and marketplace listings, and view reports. |
| Client | `NSBM_Green_University` | `12345678` | **Client Dashboard** — manage projects and review proposals. |
| Manager | `manager01` | `ManagerDemo01!` | **Manager dashboard** — view activity and revenue reports. |
| Freelancer | `pasindu@gmail.com` | `12345678` | **Freelancer Dashboard** — manage the profile, proposals, and assignments. |

These are coursework demo accounts from the [sample data script](sql/data_insert_sql.sql).

## Project files

| Area | Links |
| --- | --- |
| HTML pages | [All pages](website/html/) · [Home](website/html/index.html) · [Login](website/html/login.html) |
| Dashboard source | [Client](website/html/client-dashboard.html) · [Freelancer](website/html/freelancer-dashboard.html) · [Admin and manager](website/html/admin-reports.html) |
| PHP backend | [API entry point](website/php/api.php) · [Backend modules](website/php/private/) · [Example database configuration](website/php/private/config.example.php) |
| Frontend assets | [CSS](website/assets/css/) · [JavaScript](website/assets/js/) · [Images](website/assets/img/) |
| MySQL scripts | [All SQL scripts](sql/) · [Database schema](sql/membder_3_sql.sql) · [Core workflow](sql/member_4_core_workflow.sql) · [Transactions and reporting](sql/member_5_transactions_reporting.sql) · [Sample data](sql/data_insert_sql.sql) |
