USE freelance_hub;
SET NAMES utf8mb4;
START TRANSACTION;

-- account   (all once password = 12345678)
INSERT INTO `account` (`account_id`, `username`, `role`, `profile_description`, `profile_location`, `email`, `password_hash`, `display_name`, `account_status`, `created_at`) VALUES
  (1, 'fh26_freelancer01', 'freelancer', 'I build explainable forecasting and retention models. My handovers include evaluation notebooks and monitoring instructions.', 'Colombo', 'fh26_freelancer01@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$dUxkblA4OWxLM25xRlZScg$L+OALMIa/443SOIwJJyY3e6XlnJk4DqUd5ZcTmVyiII', 'Anika Perera', 'active', '2026-08-19 09:30:00'),
  (2, 'fh26_freelancer02', 'freelancer', 'I turn messy customer messages into structured routing decisions and measure performance across languages.', 'Kandy', 'fh26_freelancer02@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$WElMRTFicWhJaGk5My9pMA$/MjbsuHd8IbGjDqDO0OGqlRsgRVZ5tgmlKB3nsLcEDk', 'Ravi Wijesinghe', 'active', '2026-08-16 09:30:00'),
  (3, 'fh26_freelancer03', 'freelancer', 'I prototype dependable image detection systems and document where real-world lighting and camera placement affect accuracy.', 'Galle', 'fh26_freelancer03@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$QmguaDVHOGxmY3cuemxsVA$uVVS5VKEitdmlFxBGvRjD0CHcYKshKHDsygiOsSq0hU', 'Maya Fernando', 'active', '2026-08-13 09:30:00'),
  (4, 'fh26_freelancer04', 'freelancer', 'I build source-grounded assistants with repeatable evaluation sets, access boundaries, and clear operating notes.', 'Colombo', 'fh26_freelancer04@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$QW9nQlprdzV6TzlEVUtPSA$EaPzvrrwizcIT1vcU+BCPCd75e9ACbEfQk2NFP8uptw', 'Dev Senanayake', 'active', '2026-08-10 09:30:00'),
  (5, 'fh26_freelancer05', 'freelancer', 'I translate historical sales into practical forecasts with confidence intervals and reproducible validation.', 'Matara', 'fh26_freelancer05@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$WkRqMEp3elViWTRDNjB6Wg$l8VZrizWhhEJOBZ/onozkb3+n3t24oKi+vLOIqRfKt0', 'Leena Jayasinghe', 'active', '2026-08-07 09:30:00'),
  (6, 'fh26_freelancer06', 'freelancer', 'I design transcription pipelines with timestamped output, quality checks, and speaker handover notes.', 'Negombo', 'fh26_freelancer06@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$Z0JXVUhtNnFZVXo4ZEtOWQ$b4fhPgLRD/3C3KFE+ZaFAODyqHj6XrjHT80fT1JXEis', 'Nalin De Silva', 'active', '2026-08-04 09:30:00'),
  (7, 'fh26_freelancer07', 'freelancer', 'I help teams spot model drift sooner through baseline metrics, actionable thresholds, and runbooks.', 'Jaffna', 'fh26_freelancer07@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$WndjLzZvZEFjSEtMem13bA$0aApmck1h9Byp3P31ZyQS63CICgnYptlo2kJqc9cP9g', 'Ishara Kumar', 'active', '2026-08-01 09:30:00'),
  (8, 'fh26_freelancer08', 'freelancer', 'I audit datasets and model outcomes by segment and turn findings into measurable remediation steps.', 'Colombo', 'fh26_freelancer08@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$VUNCMUovNUVVcVlydmNPTQ$tLPN347zH7MadY0AljbdwwqqmMNZShUhhsmvKagjlhU', 'Arjun Pillai', 'active', '2026-07-29 09:30:00'),
  (9, 'fh26_freelancer09', 'freelancer', 'I validate navigation logic in simulation and make difficult edge cases easy for teams to replay.', 'Jaffna', 'fh26_freelancer09@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$bGJrQWlkZEpVS0h0aHp1RQ$x6PbuVxDYR9G/8tpkLSQLJVPnr0WmBzeDQKHq82yt48', 'Tara Nadarajah', 'active', '2026-07-26 09:30:00'),
  (10, 'fh26_freelancer10', 'freelancer', 'I build explainable ranking experiments and compare relevance, coverage, and cold-start quality.', 'Gampaha', 'fh26_freelancer10@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$RzZqbVJmQjUvazNka2dJTw$WRqahYVJRsv5Vu6uL9iQuCbWfsfDvKlZXN0gk0zW/co', 'Kavin Rodrigo', 'active', '2026-07-23 09:30:00'),
  (11, 'fh26_client01', 'client', NULL, NULL, 'fh26_client01@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$VG1KamVGRk9pQzRIZmpITw$WiKJmfLpk//laf5GAHnlzITN1u2gXtTyJxROBPeDQng', 'Nadia Silva', 'active', '2026-08-19 09:30:00'),
  (12, 'fh26_client02', 'client', NULL, NULL, 'fh26_client02@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$Lkx2LmtUc2RDRjk0UGZpbQ$fFwW/ZnRJwoj6ebQWKKn0kW+iDpVnr4WQ2yz44xQYhc', 'Suren Pathirana', 'active', '2026-08-16 09:30:00'),
  (13, 'fh26_client03', 'client', NULL, NULL, 'fh26_client03@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$U3lLd1NmMC9VQ29TR21mLw$HK9UrkJoqgjXF0quKGhonUpreH9ySEGpLfqfKUODsF4', 'Amaya Dissanayake', 'active', '2026-08-13 09:30:00'),
  (14, 'fh26_client04', 'client', NULL, NULL, 'fh26_client04@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$SXhvaGFUMEg3a3c1TjlLcQ$BuHpLdgcqgMejk4WY2DmYhHh7siJU5H8XPsAIrkB/UQ', 'Joel Joseph', 'active', '2026-08-10 09:30:00'),
  (15, 'fh26_client05', 'client', NULL, NULL, 'fh26_client05@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$MkxTNHRtSEdES09mWU9oSQ$F2oEF3ej9H8cgDu47vC8OKkQ3TuaiRK38xFuHyPH6iI', 'Kavita Raman', 'active', '2026-08-07 09:30:00'),
  (16, 'fh26_client06', 'client', NULL, NULL, 'fh26_client06@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$R2w3VXJFeTRJN2puZlZjcg$V+MBsbFZoIsiqrvf11kuC7MnlsPMXZgN9da1ed9be2g', 'Harbor Finch Studio', 'active', '2026-08-04 09:30:00'),
  (17, 'fh26_client07', 'client', NULL, NULL, 'fh26_client07@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$Qy9sRndEWkhUcjVVeHh6bw$oKya+ZhQZPqAwu7X8SgNUjRg7re1XJOGg+r/h+4rii4', 'Cedar Bay Market', 'active', '2026-08-01 09:30:00'),
  (18, 'fh26_client08', 'client', NULL, NULL, 'fh26_client08@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$dTBPQnVwamNnc1UzWk5mVA$QCAHRx7fZ/mIn4Yh9Gl6XEg0jYWpcUiVop0Wn7t/97M', 'Opal Trail Learning', 'active', '2026-07-29 09:30:00'),
  (19, 'fh26_client09', 'client', NULL, NULL, 'fh26_client09@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$VVRUV0RwOFpkR0llQ29Wag$OuKQLzp2SHsWBwBZ7MUQKB/3cQbZQXelpGsBTTfhBcg', 'Lumen Orchard Labs', 'active', '2026-07-26 09:30:00'),
  (20, 'fh26_client10', 'client', NULL, NULL, 'fh26_client10@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$S1Q0SFVhN09WWnBUdEFnZw$5y2Wt0f8aCos0m9f1NHeydzuP2myEhKJhtYvc57s3d4', 'Blue Kestrel Works', 'active', '2026-07-23 09:30:00'),
  (21, 'fh26_admin01', 'admin', NULL, NULL, 'fh26_admin01@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$MkM0ZUpLa3c5N0s3MHluMw$52hCcqnLgC1HZ58tbl+Ifg4EvQAU9EsVdnUgSS3olws', 'Demo Admin Record 1', 'active', '2026-12-09 22:30:17'),
  (22, 'fh26_admin02', 'admin', NULL, NULL, 'fh26_admin02@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$bWZsbXVBQVBiNHQ4QlJzaw$gP5fPyb6yNO3/22m6edxkzTSUTnHXFJKubgL7PcIObw', 'Demo Admin Record 2', 'active', '2026-12-09 22:30:17'),
  (23, 'fh26_admin03', 'admin', NULL, NULL, 'fh26_admin03@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$T01GTzMxSVpOTUxsai5QNg$seeeKVt9KbagIHzMVGp3ZsNOU+DKVqv5zjv/UuF542A', 'Demo Admin Record 3', 'active', '2026-12-09 22:30:17'),
  (24, 'fh26_admin04', 'admin', NULL, NULL, 'fh26_admin04@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$WXhTY0NRcDdrM0kxVmpKVQ$ZYLKlWu/ZwnyejyHHbzoG7eerqsNdc3ZOR9V4ELkwdE', 'Demo Admin Record 4', 'active', '2026-12-09 22:30:17'),
  (25, 'fh26_admin05', 'admin', NULL, NULL, 'fh26_admin05@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$SGJnUzV6eHNyTk50UWJUcA$adQ7GvqIUHPT7xgO72u+Zd6XcMVTtn07L/zWWOE9W8Y', 'Demo Admin Record 5', 'active', '2026-12-09 22:30:17'),
  (26, 'fh26_manager01', 'manager', NULL, NULL, 'fh26_manager01@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$ZWs2RUZzSmdPYVF4b2R3cQ$Fk/3/X7vnSyIkC+A140jwt3r+/ok684UtasjpfLMmj4', 'Demo Manager Record 1', 'active', '2026-12-09 22:30:17'),
  (27, 'fh26_manager02', 'manager', NULL, NULL, 'fh26_manager02@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$YXB3bUV6YmJVZmczL1pSVQ$uwGrcs5WkNq4xqdOFLIxPJU2kwwPaBNlsLQle8PF808', 'Demo Manager Record 2', 'active', '2026-12-09 22:30:17'),
  (28, 'fh26_manager03', 'manager', NULL, NULL, 'fh26_manager03@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$cFBHODBpRzR0VGxCRVM1Mw$pNG+fo/Vr9686ZcfRdrVDAO4LWlgHsxJmNMXIJoiahI', 'Demo Manager Record 3', 'active', '2026-12-09 22:30:17'),
  (29, 'fh26_manager04', 'manager', NULL, NULL, 'fh26_manager04@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$Tm5VRVUwUXMzZVBNLzg3UQ$MfhR0bBoGSfqp20KYYeedgWr4WkmCbvlbI3AJKcG+Bw', 'Demo Manager Record 4', 'active', '2026-12-09 22:30:17'),
  (30, 'fh26_manager05', 'manager', NULL, NULL, 'fh26_manager05@demo.freelancehub.invalid', '$argon2id$v=19$m=65536,t=4,p=1$T1dZTlA2cGlBQWdzQnN3Ng$ZYpPH4Yv/6iFMliMt5d/3MO7vklBTZUcK31WHVfW4Tc', 'Demo Manager Record 5', 'active', '2026-12-09 22:30:17');

-- freelancer
INSERT INTO `freelancer` (`account_id`, `role`, `headline`, `bio`, `hourly_rate`) VALUES
  (1, 'freelancer', 'Predictive modeling engineer', 'I build explainable forecasting and retention models. My handovers include evaluation notebooks and monitoring instructions.', 4200.00),
  (2, 'freelancer', 'NLP and workflow specialist', 'I turn messy customer messages into structured routing decisions and measure performance across languages.', 3800.00),
  (3, 'freelancer', 'Computer vision engineer', 'I prototype dependable image detection systems and document where real-world lighting and camera placement affect accuracy.', 5100.00),
  (4, 'freelancer', 'Retrieval and AI assistant engineer', 'I build source-grounded assistants with repeatable evaluation sets, access boundaries, and clear operating notes.', 5500.00),
  (5, 'freelancer', 'Demand forecasting analyst', 'I translate historical sales into practical forecasts with confidence intervals and reproducible validation.', 3600.00),
  (6, 'freelancer', 'Speech AI developer', 'I design transcription pipelines with timestamped output, quality checks, and speaker handover notes.', 4400.00),
  (7, 'freelancer', 'Model reliability engineer', 'I help teams spot model drift sooner through baseline metrics, actionable thresholds, and runbooks.', 5400.00),
  (8, 'freelancer', 'Responsible AI analyst', 'I audit datasets and model outcomes by segment and turn findings into measurable remediation steps.', 4600.00),
  (9, 'freelancer', 'Robotics simulation engineer', 'I validate navigation logic in simulation and make difficult edge cases easy for teams to replay.', 5800.00),
  (10, 'freelancer', 'Recommendations developer', 'I build explainable ranking experiments and compare relevance, coverage, and cold-start quality.', 4700.00);

-- client
INSERT INTO `client` (`account_id`, `role`, `billing_address`, `client_type`) VALUES
  (11, 'client', '1 Demo Avenue, Colombo', 'individual'),
  (12, 'client', '2 Demo Avenue, Colombo', 'individual'),
  (13, 'client', '3 Demo Avenue, Colombo', 'individual'),
  (14, 'client', '4 Demo Avenue, Colombo', 'individual'),
  (15, 'client', '5 Demo Avenue, Colombo', 'individual'),
  (16, 'client', '6 Demo Avenue, Colombo', 'organization'),
  (17, 'client', '7 Demo Avenue, Colombo', 'organization'),
  (18, 'client', '8 Demo Avenue, Colombo', 'organization'),
  (19, 'client', '9 Demo Avenue, Colombo', 'organization'),
  (20, 'client', '10 Demo Avenue, Colombo', 'organization');

-- admin
INSERT INTO `admin` (`account_id`, `role`, `staff_code`) VALUES
  (21, 'admin', 'FH26-DEMO-ADMIN-1'),
  (22, 'admin', 'FH26-DEMO-ADMIN-2'),
  (23, 'admin', 'FH26-DEMO-ADMIN-3'),
  (24, 'admin', 'FH26-DEMO-ADMIN-4'),
  (25, 'admin', 'FH26-DEMO-ADMIN-5');

-- manager
INSERT INTO `manager` (`account_id`, `role`, `department`) VALUES
  (26, 'manager', 'Demo Operations'),
  (27, 'manager', 'Demo Operations'),
  (28, 'manager', 'Demo Operations'),
  (29, 'manager', 'Demo Operations'),
  (30, 'manager', 'Demo Operations');

-- individual_client
INSERT INTO `individual_client` (`account_id`, `given_name`, `family_name`) VALUES
  (11, 'Nadia', 'Silva'),
  (12, 'Suren', 'Pathirana'),
  (13, 'Amaya', 'Dissanayake'),
  (14, 'Joel', 'Joseph'),
  (15, 'Kavita', 'Raman');

-- organization_client
INSERT INTO `organization_client` (`account_id`, `organization_name`, `registration_no`, `contact_name`) VALUES
  (16, 'Harbor Finch Studio', 'FH26-DEMO-ORG-6', 'Mira Hettiarachchi'),
  (17, 'Cedar Bay Market', 'FH26-DEMO-ORG-7', 'Adil Hassan'),
  (18, 'Opal Trail Learning', 'FH26-DEMO-ORG-8', 'Sara Wickrama'),
  (19, 'Lumen Orchard Labs', 'FH26-DEMO-ORG-9', 'Naveen Suresh'),
  (20, 'Blue Kestrel Works', 'FH26-DEMO-ORG-10', 'Dina Tharmalingam');

-- category
INSERT INTO `category` (`category_id`, `category_name`) VALUES
  (1, 'Machine Learning'),
  (2, 'Language Processing'),
  (3, 'Computer Vision'),
  (4, 'Generative AI'),
  (5, 'Data Analytics'),
  (6, 'Speech AI'),
  (7, 'MLOps'),
  (8, 'Responsible AI'),
  (9, 'Robotics'),
  (10, 'Recommendations'),
  (11, 'Document AI'),
  (12, 'Data Engineering');

-- ai_skill
INSERT INTO `ai_skill` (`skill_id`, `skill_name`, `category_id`) VALUES
  (1, 'Gradient Boosting', 1),
  (2, 'Text Classification', 2),
  (3, 'Object Detection', 3),
  (4, 'Retrieval-Augmented Generation', 4),
  (5, 'Time Series', 5),
  (6, 'Speech Recognition', 6),
  (7, 'Model Monitoring', 7),
  (8, 'Fairness Metrics', 8),
  (9, 'Path Planning', 9),
  (10, 'Ranking Models', 10),
  (11, 'OCR', 11),
  (12, 'Data Validation', 12);

-- ai_service
INSERT INTO `ai_service` (`service_id`, `service_name`, `description`, `category_id`) VALUES
  (1, 'Churn prediction', 'Prototype and validation for churn prediction.', 1),
  (2, 'Ticket routing', 'Prototype and validation for ticket routing.', 2),
  (3, 'Shelf detection', 'Prototype and validation for shelf detection.', 3),
  (4, 'Knowledge assistant', 'Prototype and validation for knowledge assistant.', 4),
  (5, 'Demand forecasting', 'Prototype and validation for demand forecasting.', 5),
  (6, 'Meeting transcription', 'Prototype and validation for meeting transcription.', 6),
  (7, 'Drift monitoring', 'Prototype and validation for drift monitoring.', 7),
  (8, 'Fairness auditing', 'Prototype and validation for fairness auditing.', 8),
  (9, 'Robot path planning', 'Prototype and validation for robot path planning.', 9),
  (10, 'Product ranking', 'Prototype and validation for product ranking.', 10),
  (11, 'Invoice extraction', 'Prototype and validation for invoice extraction.', 11),
  (12, 'Data validation', 'Prototype and validation for data validation.', 12);

-- project
INSERT INTO `project` (`project_id`, `title`, `brief`, `budget`, `status`, `posted_at`, `client_id`) VALUES
  (1, 'Subscription retention scoring', 'Rank renewal risk from usage data and document how to read the drivers.', 96000.00, 'completed', '2026-10-14 09:00:00', 11),
  (2, 'Bilingual helpdesk classification', 'Label Sinhala and English support tickets and deliver a routing benchmark.', 74000.00, 'completed', '2026-11-07 09:00:00', 12),
  (3, 'Retail shelf availability audit', 'Detect missing products in sample shelf images and compare results across lighting conditions.', 118000.00, 'completed', '2026-09-18 09:00:00', 13),
  (4, 'Internal policy knowledge assistant', 'Build a cited policy assistant with an unanswered-question workflow and a test set.', 145000.00, 'completed', '2026-10-25 09:00:00', 14),
  (5, 'Weekly inventory demand forecast', 'Forecast SKU demand with a reproducible backtest and uncertainty intervals.', 88000.00, 'completed', '2026-10-04 09:00:00', 15),
  (6, 'Workshop transcription pipeline', 'Turn workshop recordings into timestamped transcripts and searchable summaries.', 82000.00, 'completed', '2026-11-15 09:00:00', 16),
  (7, 'Monitoring dashboard for credit model', 'Define drift baselines, alert thresholds, and a response checklist using synthetic data.', 126000.00, 'completed', '2026-10-21 09:00:00', 17),
  (8, 'Fairness assessment for search ranking', 'Measure exposure by category and recommend adjustments using a synthetic evaluation dataset.', 101000.00, 'completed', '2026-10-31 09:00:00', 18),
  (9, 'Warehouse robot route simulation', 'Simulate route planning with blocked aisles and compare travel time and collision rates.', 156000.00, 'completed', '2026-11-23 09:00:00', 19),
  (10, 'Product recommendations baseline', 'Deliver an offline recommendation benchmark and a cold-start fallback.', 110000.00, 'completed', '2026-09-28 09:00:00', 20),
  (11, 'Subscriber reactivation analysis', 'Find early signals for churn and document three audience segments for a demo campaign.', 68000.00, 'completed', '2026-11-10 09:00:00', 11),
  (12, 'Support intent benchmark refresh', 'Expand a labeled dataset and compare precision for the most frequent contact reasons.', 76000.00, 'completed', '2026-11-24 09:00:00', 12),
  (13, 'Camera testing for stockroom counts', 'Validate product counts in hand-labeled stockroom images and publish an error workbook.', 92000.00, 'completed', '2026-10-25 09:00:00', 13),
  (14, 'Training handbook assistant', 'Prototype a question-answering assistant that cites the handbook and declines unsupported questions.', 130000.00, 'completed', '2026-11-19 09:00:00', 14),
  (15, 'Seasonal order planning workbook', 'Estimate demand for seasonal products and transfer a reproducible forecasting workbook.', 85000.00, 'completed', '2026-10-05 09:00:00', 15),
  (16, 'Customer call transcript quality pilot', 'Build a proposed transcription workflow and define quality acceptance thresholds.', 78000.00, 'draft', '2026-11-28 09:30:00', 16),
  (17, 'Alert thresholds for data drift', 'Propose monitoring thresholds and an escalation checklist for a sandbox model.', 94000.00, 'draft', '2026-12-02 09:30:00', 17),
  (18, 'Accessibility review of recommendation ranking', 'Scope evaluation metrics and an improvement plan for a demo catalogue.', 108000.00, 'draft', '2026-12-08 09:30:00', 18),
  (19, 'Campus robot route benchmark', 'Design a simulation scenario with crossings, detours, and route cost comparisons.', 147000.00, 'draft', '2026-11-25 09:30:00', 19),
  (20, 'Personalized product discovery prototype', 'Scope an explainable product recommender using synthetic shopping interactions.', 120000.00, 'draft', '2026-12-06 09:30:00', 20);

-- requirement
INSERT INTO `requirement` (`project_id`, `requirement_no`, `description`, `priority`) VALUES
  (1, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (1, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (2, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (2, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (3, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (3, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (4, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (4, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (5, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (5, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (6, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (6, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (7, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (7, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (8, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (8, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (9, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (9, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (10, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (10, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (11, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (11, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (12, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (12, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (13, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (13, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (14, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (14, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (15, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (15, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (16, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (16, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (17, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (17, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (18, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (18, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (19, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (19, 2, 'Provide handover notes and document known limitations.', 'medium'),
  (20, 1, 'Deliver the agreed prototype and a reproducible evaluation summary.', 'high'),
  (20, 2, 'Provide handover notes and document known limitations.', 'medium');

-- freelancer_skill
INSERT INTO `freelancer_skill` (`freelancer_id`, `skill_id`, `expertise_level`) VALUES
  (1, 1, 'expert'),
  (2, 2, 'expert'),
  (3, 3, 'advanced'),
  (4, 4, 'expert'),
  (5, 5, 'expert'),
  (6, 6, 'advanced'),
  (7, 7, 'expert'),
  (8, 8, 'expert'),
  (9, 9, 'advanced'),
  (10, 10, 'expert');

-- freelancer_service
INSERT INTO `freelancer_service` (`freelancer_id`, `service_id`, `listed_rate`) VALUES
  (1, 1, 4200.00),
  (2, 2, 3800.00),
  (3, 3, 5100.00),
  (4, 4, 5500.00),
  (5, 5, 3600.00),
  (6, 6, 4400.00),
  (7, 7, 5400.00),
  (8, 8, 4600.00),
  (9, 9, 5800.00),
  (10, 10, 4700.00);

-- project_skill
INSERT INTO `project_skill` (`project_id`, `skill_id`, `minimum_level`) VALUES
  (1, 1, 'advanced'),
  (2, 2, 'advanced'),
  (3, 3, 'advanced'),
  (4, 4, 'advanced'),
  (5, 5, 'advanced'),
  (6, 6, 'advanced'),
  (7, 7, 'advanced'),
  (8, 8, 'advanced'),
  (9, 9, 'advanced'),
  (10, 10, 'advanced'),
  (11, 1, 'advanced'),
  (12, 2, 'advanced'),
  (13, 3, 'advanced'),
  (14, 4, 'advanced'),
  (15, 5, 'advanced'),
  (16, 6, 'advanced'),
  (17, 7, 'advanced'),
  (18, 8, 'advanced'),
  (19, 9, 'advanced'),
  (20, 10, 'advanced');

-- project_service
INSERT INTO `project_service` (`project_id`, `service_id`) VALUES
  (1, 1),
  (2, 2),
  (3, 3),
  (4, 4),
  (5, 5),
  (6, 6),
  (7, 7),
  (8, 8),
  (9, 9),
  (10, 10),
  (11, 1),
  (12, 2),
  (13, 3),
  (14, 4),
  (15, 5),
  (16, 6),
  (17, 7),
  (18, 8),
  (19, 9),
  (20, 10);

-- proposal
INSERT INTO `proposal` (`proposal_id`, `cover_letter`, `bid_amount`, `proposed_days`, `status`, `submitted_at`, `freelancer_id`, `project_id`) VALUES
  (1, 'I will deliver Subscription retention scoring with repeatable evaluation and a handover checklist.', 93000.00, 6, 'accepted', '2026-10-16 11:15:00', 1, 1),
  (2, 'I will deliver Bilingual helpdesk classification with repeatable evaluation and a handover checklist.', 70000.00, 7, 'accepted', '2026-11-10 11:15:00', 2, 2),
  (3, 'I will deliver Retail shelf availability audit with repeatable evaluation and a handover checklist.', 113000.00, 8, 'accepted', '2026-09-22 11:15:00', 3, 3),
  (4, 'I will deliver Internal policy knowledge assistant with repeatable evaluation and a handover checklist.', 139000.00, 9, 'accepted', '2026-10-27 11:15:00', 4, 4),
  (5, 'I will deliver Weekly inventory demand forecast with repeatable evaluation and a handover checklist.', 81000.00, 6, 'accepted', '2026-10-07 11:15:00', 5, 5),
  (6, 'I will deliver Workshop transcription pipeline with repeatable evaluation and a handover checklist.', 79000.00, 7, 'accepted', '2026-11-19 11:15:00', 6, 6),
  (7, 'I will deliver Monitoring dashboard for credit model with repeatable evaluation and a handover checklist.', 122000.00, 8, 'accepted', '2026-10-23 11:15:00', 7, 7),
  (8, 'I will deliver Fairness assessment for search ranking with repeatable evaluation and a handover checklist.', 96000.00, 9, 'accepted', '2026-11-03 11:15:00', 8, 8),
  (9, 'I will deliver Warehouse robot route simulation with repeatable evaluation and a handover checklist.', 150000.00, 6, 'accepted', '2026-11-27 11:15:00', 9, 9),
  (10, 'I will deliver Product recommendations baseline with repeatable evaluation and a handover checklist.', 103000.00, 7, 'accepted', '2026-09-30 11:15:00', 10, 10),
  (11, 'I will deliver Subscriber reactivation analysis with repeatable evaluation and a handover checklist.', 65000.00, 8, 'accepted', '2026-11-13 11:15:00', 1, 11),
  (12, 'I will deliver Support intent benchmark refresh with repeatable evaluation and a handover checklist.', 72000.00, 9, 'accepted', '2026-11-28 11:15:00', 2, 12),
  (13, 'I will deliver Camera testing for stockroom counts with repeatable evaluation and a handover checklist.', 87000.00, 6, 'accepted', '2026-10-27 11:15:00', 3, 13),
  (14, 'I will deliver Training handbook assistant with repeatable evaluation and a handover checklist.', 124000.00, 7, 'accepted', '2026-11-22 11:15:00', 4, 14),
  (15, 'I will deliver Seasonal order planning workbook with repeatable evaluation and a handover checklist.', 78000.00, 8, 'accepted', '2026-10-09 11:15:00', 5, 15);

-- assignment
INSERT INTO `assignment` (`assignment_id`, `agreed_fee`, `awarded_at`, `due_date`, `status`, `proposal_id`) VALUES
  (1, 93000.00, '2026-10-17 10:30:00', '2026-10-23', 'completed', 1),
  (2, 70000.00, '2026-11-11 10:30:00', '2026-11-18', 'completed', 2),
  (3, 113000.00, '2026-09-23 10:30:00', '2026-10-01', 'completed', 3),
  (4, 139000.00, '2026-10-28 10:30:00', '2026-11-06', 'completed', 4),
  (5, 81000.00, '2026-10-08 10:30:00', '2026-10-14', 'completed', 5),
  (6, 79000.00, '2026-11-20 10:30:00', '2026-11-27', 'completed', 6),
  (7, 122000.00, '2026-10-24 10:30:00', '2026-11-01', 'completed', 7),
  (8, 96000.00, '2026-11-04 10:30:00', '2026-11-13', 'completed', 8),
  (9, 150000.00, '2026-11-28 10:30:00', '2026-12-04', 'completed', 9),
  (10, 103000.00, '2026-10-01 10:30:00', '2026-10-08', 'completed', 10),
  (11, 65000.00, '2026-11-14 10:30:00', '2026-11-22', 'completed', 11),
  (12, 72000.00, '2026-11-29 10:30:00', '2026-12-08', 'completed', 12),
  (13, 87000.00, '2026-10-28 10:30:00', '2026-11-03', 'completed', 13),
  (14, 124000.00, '2026-11-23 10:30:00', '2026-11-30', 'completed', 14),
  (15, 78000.00, '2026-10-10 10:30:00', '2026-10-18', 'completed', 15);

-- progress_update
INSERT INTO `progress_update` (`update_id`, `recorded_at`, `milestone`, `note`, `assignment_id`) VALUES
  (1, '2026-10-19 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 1),
  (2, '2026-10-20 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 1),
  (3, '2026-11-13 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 2),
  (4, '2026-11-15 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 2),
  (5, '2026-09-25 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 3),
  (6, '2026-09-28 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 3),
  (7, '2026-10-30 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 4),
  (8, '2026-11-03 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 4),
  (9, '2026-10-10 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 5),
  (10, '2026-10-11 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 5),
  (11, '2026-11-22 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 6),
  (12, '2026-11-24 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 6),
  (13, '2026-10-26 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 7),
  (14, '2026-10-29 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 7),
  (15, '2026-11-06 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 8),
  (16, '2026-11-10 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 8),
  (17, '2026-11-30 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 9),
  (18, '2026-12-01 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 9),
  (19, '2026-10-03 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 10),
  (20, '2026-10-05 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 10),
  (21, '2026-11-16 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 11),
  (22, '2026-11-19 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 11),
  (23, '2026-12-01 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 12),
  (24, '2026-12-05 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 12),
  (25, '2026-10-30 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 13),
  (26, '2026-10-31 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 13),
  (27, '2026-11-25 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 14),
  (28, '2026-11-27 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 14),
  (29, '2026-10-12 14:00:00', 'Prototype ready', 'Shared the first working version and reviewed the acceptance checklist.', 15),
  (30, '2026-10-15 11:00:00', 'Handover delivered', 'Delivered the final files, evaluation summary, and handover notes.', 15);

-- payment
INSERT INTO `payment` (`payment_id`, `amount`, `status`, `created_at`, `paid_at`, `receipt_name`, `receipt_type`, `receipt_file`, `reference`, `assignment_id`) VALUES
  (1, 93000.00, 'paid', '2026-10-21 10:10:00', '2026-10-22 09:20:00', 'FH26-demo-payment-1.png', 'image/png', NULL, 'FH26-DEMO-1', 1),
  (2, 70000.00, 'paid', '2026-11-16 14:10:00', '2026-11-17 10:20:00', 'FH26-demo-payment-2.png', 'image/png', NULL, 'FH26-DEMO-2', 2),
  (3, 113000.00, 'paid', '2026-09-29 09:10:00', '2026-09-30 11:20:00', 'FH26-demo-payment-3.png', 'image/png', NULL, 'FH26-DEMO-3', 3),
  (4, 139000.00, 'paid', '2026-11-04 12:10:00', '2026-11-05 12:20:00', 'FH26-demo-payment-4.png', 'image/png', NULL, 'FH26-DEMO-4', 4),
  (5, 81000.00, 'paid', '2026-10-12 15:10:00', '2026-10-13 13:20:00', 'FH26-demo-payment-5.png', 'image/png', NULL, 'FH26-DEMO-5', 5),
  (6, 79000.00, 'paid', '2026-11-25 11:10:00', '2026-11-26 09:20:00', 'FH26-demo-payment-6.png', 'image/png', NULL, 'FH26-DEMO-6', 6),
  (7, 122000.00, 'paid', '2026-10-30 13:10:00', '2026-10-31 10:20:00', 'FH26-demo-payment-7.png', 'image/png', NULL, 'FH26-DEMO-7', 7),
  (8, 96000.00, 'paid', '2026-11-11 10:10:00', '2026-11-12 11:20:00', 'FH26-demo-payment-8.png', 'image/png', NULL, 'FH26-DEMO-8', 8),
  (9, 150000.00, 'paid', '2026-12-02 14:10:00', '2026-12-03 12:20:00', 'FH26-demo-payment-9.png', 'image/png', NULL, 'FH26-DEMO-9', 9),
  (10, 103000.00, 'paid', '2026-10-06 09:10:00', '2026-10-07 13:20:00', 'FH26-demo-payment-10.png', 'image/png', NULL, 'FH26-DEMO-10', 10),
  (11, 65000.00, 'paid', '2026-11-20 12:10:00', '2026-11-21 09:20:00', 'FH26-demo-payment-11.png', 'image/png', NULL, 'FH26-DEMO-11', 11),
  (12, 72000.00, 'paid', '2026-12-06 16:10:00', '2026-12-07 10:20:00', 'FH26-demo-payment-12.png', 'image/png', NULL, 'FH26-DEMO-12', 12),
  (13, 87000.00, 'paid', '2026-11-01 11:10:00', '2026-11-02 11:20:00', 'FH26-demo-payment-13.png', 'image/png', NULL, 'FH26-DEMO-13', 13),
  (14, 124000.00, 'paid', '2026-11-28 15:10:00', '2026-11-29 12:20:00', 'FH26-demo-payment-14.png', 'image/png', NULL, 'FH26-DEMO-14', 14),
  (15, 78000.00, 'paid', '2026-10-16 10:10:00', '2026-10-17 13:20:00', 'FH26-demo-payment-15.png', 'image/png', NULL, 'FH26-DEMO-15', 15);

-- review
INSERT INTO `review` (`review_id`, `author_role`, `rating`, `comment`, `created_at`, `assignment_id`) VALUES
  (1, 'client', 5, 'The handover was clear, and the evaluation made the result easy to verify.', '2026-10-22 14:10:00', 1),
  (2, 'freelancer', 5, 'A constructive review process and clear acceptance criteria.', '2026-10-22 18:35:00', 1),
  (3, 'client', 5, 'Great communication and thoughtful answers during the review.', '2026-11-17 15:10:00', 2),
  (4, 'freelancer', 5, 'Responsive throughout the project and easy to collaborate with.', '2026-11-17 19:35:00', 2),
  (5, 'client', 4, 'The deliverables were easy to run and well documented.', '2026-09-30 16:10:00', 3),
  (6, 'freelancer', 5, 'The client made time for the handover and approved the work promptly.', '2026-09-30 20:35:00', 3),
  (7, 'client', 5, 'Reliable work with a clear explanation of limitations and next steps.', '2026-11-05 17:10:00', 4),
  (8, 'freelancer', 4, 'The brief was clear, and feedback arrived on time.', '2026-11-05 18:35:00', 4),
  (9, 'client', 5, 'The team could reproduce the results from the handover materials.', '2026-10-13 14:10:00', 5),
  (10, 'freelancer', 5, 'The client provided good examples and confirmed priorities early.', '2026-10-13 19:35:00', 5),
  (11, 'client', 5, 'The handover was clear, and the evaluation made the result easy to verify.', '2026-11-26 15:10:00', 6),
  (12, 'freelancer', 5, 'A constructive review process and clear acceptance criteria.', '2026-11-26 20:35:00', 6),
  (13, 'client', 5, 'Great communication and thoughtful answers during the review.', '2026-10-31 16:10:00', 7),
  (14, 'freelancer', 5, 'Responsive throughout the project and easy to collaborate with.', '2026-10-31 18:35:00', 7),
  (15, 'client', 4, 'The deliverables were easy to run and well documented.', '2026-11-12 17:10:00', 8),
  (16, 'freelancer', 5, 'The client made time for the handover and approved the work promptly.', '2026-11-12 19:35:00', 8),
  (17, 'client', 5, 'Reliable work with a clear explanation of limitations and next steps.', '2026-12-03 14:10:00', 9),
  (18, 'freelancer', 4, 'The brief was clear, and feedback arrived on time.', '2026-12-03 20:35:00', 9),
  (19, 'client', 5, 'The team could reproduce the results from the handover materials.', '2026-10-07 15:10:00', 10),
  (20, 'freelancer', 5, 'The client provided good examples and confirmed priorities early.', '2026-10-07 18:35:00', 10),
  (21, 'client', 5, 'The handover was clear, and the evaluation made the result easy to verify.', '2026-11-21 16:10:00', 11),
  (22, 'freelancer', 5, 'A constructive review process and clear acceptance criteria.', '2026-11-21 19:35:00', 11),
  (23, 'client', 5, 'Great communication and thoughtful answers during the review.', '2026-12-07 17:10:00', 12),
  (24, 'freelancer', 5, 'Responsive throughout the project and easy to collaborate with.', '2026-12-07 20:35:00', 12),
  (25, 'client', 4, 'The deliverables were easy to run and well documented.', '2026-11-02 14:10:00', 13),
  (26, 'freelancer', 5, 'The client made time for the handover and approved the work promptly.', '2026-11-02 18:35:00', 13),
  (27, 'client', 5, 'Reliable work with a clear explanation of limitations and next steps.', '2026-11-29 15:10:00', 14),
  (28, 'freelancer', 4, 'The brief was clear, and feedback arrived on time.', '2026-11-29 19:35:00', 14),
  (29, 'client', 5, 'The team could reproduce the results from the handover materials.', '2026-10-17 16:10:00', 15),
  (30, 'freelancer', 5, 'The client provided good examples and confirmed priorities early.', '2026-10-17 20:35:00', 15);

-- dispute
INSERT INTO `dispute` (`dispute_id`, `reason`, `description`, `status`, `opened_at`, `resolution`, `assignment_id`, `opened_by`, `handled_by`) VALUES
  (1, 'Delivery checklist', 'Demo clarification was requested before handover.', 'resolved', '2026-10-19 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 1, 11, 21),
  (2, 'Sample data access', 'Demo clarification was requested before handover.', 'resolved', '2026-11-14 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 2, 12, 22),
  (3, 'Handover format', 'Demo clarification was requested before handover.', 'resolved', '2026-09-27 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 3, 13, 23),
  (4, 'Scope clarification', 'Demo clarification was requested before handover.', 'resolved', '2026-11-02 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 4, 14, 24),
  (5, 'Review schedule', 'Demo clarification was requested before handover.', 'resolved', '2026-10-10 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 5, 15, 25),
  (6, 'Delivery checklist', 'Demo clarification was requested before handover.', 'resolved', '2026-11-23 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 6, 16, 21),
  (7, 'Sample data access', 'Demo clarification was requested before handover.', 'resolved', '2026-10-28 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 7, 17, 22),
  (8, 'Handover format', 'Demo clarification was requested before handover.', 'resolved', '2026-11-09 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 8, 18, 23),
  (9, 'Scope clarification', 'Demo clarification was requested before handover.', 'resolved', '2026-11-30 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 9, 19, 24),
  (10, 'Review schedule', 'Demo clarification was requested before handover.', 'resolved', '2026-10-04 10:00:00', 'Both parties agreed on the clarification and closed the issue.', 10, 20, 25);

-- project_review
INSERT INTO `project_review` (`project_id`) VALUES
  (16),
  (17),
  (18),
  (19),
  (20);

-- platform_info
INSERT INTO `platform_info` (`id`, `notice`) VALUES
  (1, 'Coursework demo: sample projects, people, and payment slips are fictional.');

COMMIT;
