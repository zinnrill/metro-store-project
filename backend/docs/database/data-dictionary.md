# Data dictionary v3 — draft
All IDs BIGINT signed to match legacy SQL; Laravel migrations must explicitly match or convert all IDs/FKs consistently. UTC timestamps; nullable unless NOT NULL or PK. SQL below is column-level reference; service rules in design/business-rules.md.

## users
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(100) NOT NULL,
	`email` VARCHAR(255) NOT NULL UNIQUE,
	`password` VARCHAR(255),
	`email_verified_at` TIMESTAMP,
	`remember_token` VARCHAR(100),
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`role` VARCHAR(20) NOT NULL DEFAULT 'student',
	`status` VARCHAR(20) NOT NULL DEFAULT 'active',
	`deactivated_at` TIMESTAMP,
	PRIMARY KEY(`id`)
```

## social_accounts
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT NOT NULL,
	`provider` VARCHAR(30) NOT NULL,
	`provider_user_id` VARCHAR(255) NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`),
	CONSTRAINT `social_accounts_unique_0` UNIQUE (`provider`, `provider_user_id`),
	CONSTRAINT `social_accounts_unique_1` UNIQUE (`user_id`, `provider`)
```

## faculties
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(150) NOT NULL UNIQUE,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## study_programs
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`faculty_id` BIGINT NOT NULL,
	`name` VARCHAR(150) NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`),
	CONSTRAINT `study_programs_unique_0` UNIQUE (`faculty_id`, `name`)
```

## student_profiles
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT NOT NULL UNIQUE,
	`study_program_id` BIGINT NOT NULL,
	`nim` VARCHAR(30) NOT NULL UNIQUE,
	`admission_year` SMALLINT,
	`bio` TEXT,
	`avatar` VARCHAR(255),
	`verification_status` VARCHAR(20) NOT NULL DEFAULT 'pending',
	`verified_at` TIMESTAMP,
	`privacy_settings` JSON,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## organizations
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(150) NOT NULL UNIQUE,
	`description` TEXT,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## user_organizations
```sql
`user_id` BIGINT NOT NULL,
	`organization_id` BIGINT NOT NULL,
	`position` VARCHAR(100),
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`user_id`, `organization_id`)
```

## categories
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(100) NOT NULL,
	`type` VARCHAR(20) NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`),
	CONSTRAINT `categories_unique_0` UNIQUE (`name`, `type`)
```

## listings
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT NOT NULL,
	`category_id` BIGINT NOT NULL,
	`title` VARCHAR(150) NOT NULL,
	`description` TEXT NOT NULL,
	`price` DECIMAL(15,2) NOT NULL CHECK(price >= 0),
	`condition` VARCHAR(30),
	`service_terms` TEXT,
	`is_negotiable` BOOLEAN NOT NULL DEFAULT true,
	`status` VARCHAR(20) NOT NULL DEFAULT 'active',
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`deleted_at` TIMESTAMP,
	PRIMARY KEY(`id`)
```

## listing_images
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`listing_id` BIGINT NOT NULL,
	`image_path` VARCHAR(255) NOT NULL,
	`sort_order` INTEGER NOT NULL DEFAULT 0,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## saved_listings
```sql
`user_id` BIGINT NOT NULL,
	`listing_id` BIGINT NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`user_id`, `listing_id`)
```

## need_requests
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT NOT NULL,
	`category_id` BIGINT NOT NULL,
	`title` VARCHAR(150) NOT NULL,
	`description` TEXT NOT NULL,
	`budget` DECIMAL(15,2) CHECK(budget >= 0),
	`deadline_at` DATETIME NOT NULL,
	`service_type` VARCHAR(100),
	`duration` VARCHAR(100),
	`needed_at` DATETIME,
	`status` VARCHAR(20) NOT NULL DEFAULT 'open',
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`deleted_at` TIMESTAMP,
	PRIMARY KEY(`id`)
```

## conversations
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`listing_id` BIGINT,
	`need_request_id` BIGINT,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`conversation_key` CHAR(64) NOT NULL UNIQUE COMMENT 'SHA-256 canonical sorted user IDs + context type and ID',
	PRIMARY KEY(`id`)
```

## conversation_participants
```sql
`conversation_id` BIGINT NOT NULL,
	`user_id` BIGINT NOT NULL,
	`last_read_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`conversation_id`, `user_id`)
```

## messages
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`conversation_id` BIGINT NOT NULL,
	`sender_id` BIGINT NOT NULL,
	`message_type` VARCHAR(20) NOT NULL DEFAULT 'text',
	`body` TEXT,
	`attachment_path` VARCHAR(255),
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## notifications
```sql
`id` CHAR(36) NOT NULL,
	`type` VARCHAR(255) NOT NULL,
	`notifiable_type` VARCHAR(255) NOT NULL,
	`notifiable_id` BIGINT NOT NULL,
	`data` TEXT NOT NULL,
	`read_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## student_verifications
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`student_profile_id` BIGINT NOT NULL,
	`ktm_image_path` VARCHAR(255) NOT NULL COMMENT 'Private storage only',
	`status` VARCHAR(20) NOT NULL DEFAULT 'pending',
	`reviewed_by` BIGINT,
	`rejection_reason` TEXT,
	`reviewed_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## device_tokens
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT NOT NULL,
	`token` TEXT NOT NULL,
	`token_hash` CHAR(64) NOT NULL UNIQUE COMMENT 'SHA-256 of token; unique device registration',
	`platform` VARCHAR(20) NOT NULL,
	`last_used_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## reports
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`reporter_id` BIGINT NOT NULL,
	`reported_user_id` BIGINT,
	`listing_id` BIGINT,
	`need_request_id` BIGINT,
	`reason` TEXT NOT NULL,
	`status` VARCHAR(20) NOT NULL DEFAULT 'pending',
	`reviewed_by` BIGINT,
	`reviewed_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## moderation_logs
```sql
`id` BIGINT NOT NULL AUTO_INCREMENT,
	`admin_id` BIGINT NOT NULL,
	`report_id` BIGINT,
	`target_user_id` BIGINT,
	`listing_id` BIGINT,
	`need_request_id` BIGINT,
	`action` VARCHAR(50) NOT NULL,
	`reason` TEXT NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
```

## student_experiences
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, student_profile_id BIGINT NOT NULL, title VARCHAR(150) NOT NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(student_profile_id) REFERENCES student_profiles(id)
```

## terms_acceptances
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id BIGINT NOT NULL, version VARCHAR(30) NOT NULL, accepted_at DATETIME NOT NULL, UNIQUE(user_id,version), FOREIGN KEY(user_id) REFERENCES users(id)
```

## need_request_images
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, need_request_id BIGINT NOT NULL, image_path VARCHAR(255) NOT NULL, sort_order INT NOT NULL DEFAULT 0, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(need_request_id) REFERENCES need_requests(id)
```

## price_offers
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT NOT NULL, proposer_id BIGINT NOT NULL, parent_id BIGINT NULL, amount DECIMAL(15,2) NOT NULL CHECK(amount >= 0), status VARCHAR(20) NOT NULL DEFAULT 'pending', responded_at DATETIME NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(conversation_id) REFERENCES conversations(id), FOREIGN KEY(proposer_id) REFERENCES users(id), FOREIGN KEY(parent_id) REFERENCES price_offers(id)
```

## campus_locations
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL UNIQUE, is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL
```

## cod_schedules
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT NOT NULL, proposer_id BIGINT NOT NULL, campus_location_id BIGINT NULL, custom_location VARCHAR(255) NULL, scheduled_at DATETIME NOT NULL, note TEXT NULL, status VARCHAR(20) NOT NULL DEFAULT 'pending', responded_at DATETIME NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(conversation_id) REFERENCES conversations(id), FOREIGN KEY(proposer_id) REFERENCES users(id), FOREIGN KEY(campus_location_id) REFERENCES campus_locations(id), CHECK ((campus_location_id IS NULL) <> (custom_location IS NULL))
```

## deals
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT NOT NULL, price_offer_id BIGINT NOT NULL UNIQUE, cod_schedule_id BIGINT NOT NULL UNIQUE, listing_id BIGINT NULL, need_request_id BIGINT NULL, party_one_id BIGINT NOT NULL, party_two_id BIGINT NOT NULL, party_one_confirmed_at DATETIME NULL, party_two_confirmed_at DATETIME NULL, status VARCHAR(20) NOT NULL DEFAULT 'reserved', completed_at DATETIME NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, active_listing_id BIGINT GENERATED ALWAYS AS (CASE WHEN status='reserved' THEN listing_id ELSE NULL END) STORED UNIQUE, active_need_id BIGINT GENERATED ALWAYS AS (CASE WHEN status='reserved' THEN need_request_id ELSE NULL END) STORED UNIQUE, FOREIGN KEY(conversation_id) REFERENCES conversations(id), FOREIGN KEY(price_offer_id) REFERENCES price_offers(id), FOREIGN KEY(cod_schedule_id) REFERENCES cod_schedules(id), FOREIGN KEY(listing_id) REFERENCES listings(id), FOREIGN KEY(need_request_id) REFERENCES need_requests(id), FOREIGN KEY(party_one_id) REFERENCES users(id), FOREIGN KEY(party_two_id) REFERENCES users(id), CHECK ((listing_id IS NULL) <> (need_request_id IS NULL)), CHECK (party_one_id <> party_two_id)
```

Messages additionally have nullable price_offer_id and cod_schedule_id FK. See ALTER statements in schema.sql for all relationships and constraints. Validate MySQL before migration.
