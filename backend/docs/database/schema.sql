CREATE TABLE IF NOT EXISTS `users` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `social_accounts` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT UNSIGNED NOT NULL,
	`provider` VARCHAR(30) NOT NULL,
	`provider_user_id` VARCHAR(255) NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`),
	CONSTRAINT `social_accounts_unique_0` UNIQUE (`provider`, `provider_user_id`),
	CONSTRAINT `social_accounts_unique_1` UNIQUE (`user_id`, `provider`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Link only after authenticated account ownership and provider verification; Microsoft identity must include tenant scope.';


CREATE TABLE IF NOT EXISTS `faculties` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(150) NOT NULL UNIQUE,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `study_programs` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`faculty_id` BIGINT UNSIGNED NOT NULL,
	`name` VARCHAR(150) NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`),
	CONSTRAINT `study_programs_unique_0` UNIQUE (`faculty_id`, `name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `student_profiles` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT UNSIGNED NOT NULL UNIQUE,
	`study_program_id` BIGINT UNSIGNED NOT NULL,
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `organizations` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(150) NOT NULL UNIQUE,
	`description` TEXT,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `user_organizations` (
	`user_id` BIGINT UNSIGNED NOT NULL,
	`organization_id` BIGINT UNSIGNED NOT NULL,
	`position` VARCHAR(100),
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`user_id`, `organization_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `categories` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`name` VARCHAR(100) NOT NULL,
	`type` VARCHAR(20) NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`),
	CONSTRAINT `categories_unique_0` UNIQUE (`name`, `type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `listings` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT UNSIGNED NOT NULL,
	`category_id` BIGINT UNSIGNED NOT NULL,
	`title` VARCHAR(150) NOT NULL,
	`description` TEXT NOT NULL,
	`price` BIGINT UNSIGNED NOT NULL CHECK(price >= 0),
	`condition` VARCHAR(30),
	`service_terms` TEXT,
	`is_negotiable` BOOLEAN NOT NULL DEFAULT true,
	`status` VARCHAR(20) NOT NULL DEFAULT 'active',
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`deleted_at` TIMESTAMP,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Price >= 0; max 5 images enforced transactionally; condition required for goods only.';


CREATE INDEX `idx_listing_category_status`
ON `listings` (`category_id`, `status`);
CREATE INDEX `idx_listing_user_status`
ON `listings` (`user_id`, `status`);
CREATE INDEX `idx_listing_status_date`
ON `listings` (`status`, `created_at`);
CREATE TABLE IF NOT EXISTS `listing_images` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`listing_id` BIGINT UNSIGNED NOT NULL,
	`image_path` VARCHAR(255) NOT NULL,
	`sort_order` INTEGER NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `saved_listings` (
	`user_id` BIGINT UNSIGNED NOT NULL,
	`listing_id` BIGINT UNSIGNED NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`user_id`, `listing_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `need_requests` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT UNSIGNED NOT NULL,
	`category_id` BIGINT UNSIGNED NOT NULL,
	`title` VARCHAR(150) NOT NULL,
	`description` TEXT NOT NULL,
	`budget` BIGINT UNSIGNED CHECK(budget >= 0),
	`deadline_at` DATETIME NOT NULL,
	`service_type` VARCHAR(100),
	`duration` VARCHAR(100),
	`needed_at` DATETIME,
	`status` VARCHAR(20) NOT NULL DEFAULT 'open',
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`deleted_at` TIMESTAMP,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Structured negotiation via conversations and deals.';


CREATE INDEX `idx_need_status_date`
ON `need_requests` (`status`, `created_at`);
CREATE INDEX `idx_need_user_status`
ON `need_requests` (`user_id`, `status`);
CREATE TABLE IF NOT EXISTS `conversations` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`listing_id` BIGINT UNSIGNED,
	`need_request_id` BIGINT UNSIGNED,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	`conversation_key` CHAR(64) NOT NULL UNIQUE COMMENT 'SHA-256 canonical sorted user IDs + context type and ID',
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Exactly one context; two distinct participants; create atomically.';


CREATE TABLE IF NOT EXISTS `conversation_participants` (
	`conversation_id` BIGINT UNSIGNED NOT NULL,
	`user_id` BIGINT UNSIGNED NOT NULL,
	`last_read_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`conversation_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `messages` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`conversation_id` BIGINT UNSIGNED NOT NULL,
	`sender_id` BIGINT UNSIGNED NOT NULL,
	`message_type` VARCHAR(20) NOT NULL DEFAULT 'text',
	`body` TEXT,
	`attachment_path` VARCHAR(255),
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE INDEX `idx_message_conversation_date`
ON `messages` (`conversation_id`, `created_at`);
CREATE TABLE IF NOT EXISTS `notifications` (
	`id` CHAR(36) NOT NULL,
	`type` VARCHAR(255) NOT NULL,
	`notifiable_type` VARCHAR(255) NOT NULL,
	`notifiable_id` BIGINT UNSIGNED NOT NULL,
	`data` TEXT NOT NULL,
	`read_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE INDEX `idx_notification_notifiable`
ON `notifications` (`notifiable_type`, `notifiable_id`);
CREATE TABLE IF NOT EXISTS `student_verifications` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`student_profile_id` BIGINT UNSIGNED NOT NULL,
	`ktm_image_path` VARCHAR(255) NOT NULL COMMENT 'Private storage only',
	`status` VARCHAR(20) NOT NULL DEFAULT 'pending',
	`reviewed_by` BIGINT UNSIGNED,
	`rejection_reason` TEXT,
	`reviewed_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `device_tokens` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`user_id` BIGINT UNSIGNED NOT NULL,
	`token` TEXT NOT NULL,
	`token_hash` CHAR(64) NOT NULL UNIQUE COMMENT 'SHA-256 of token; unique device registration',
	`platform` VARCHAR(20) NOT NULL,
	`last_used_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `reports` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`reporter_id` BIGINT UNSIGNED NOT NULL,
	`reported_user_id` BIGINT UNSIGNED,
	`listing_id` BIGINT UNSIGNED,
	`need_request_id` BIGINT UNSIGNED,
	`reason` TEXT NOT NULL,
	`status` VARCHAR(20) NOT NULL DEFAULT 'pending',
	`reviewed_by` BIGINT UNSIGNED,
	`reviewed_at` TIMESTAMP,
	`created_at` TIMESTAMP NOT NULL,
	`updated_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Exactly one report target; enforce in migration and service.';


CREATE TABLE IF NOT EXISTS `moderation_logs` (
	`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	`admin_id` BIGINT UNSIGNED NOT NULL,
	`report_id` BIGINT UNSIGNED,
	`target_user_id` BIGINT UNSIGNED,
	`listing_id` BIGINT UNSIGNED,
	`need_request_id` BIGINT UNSIGNED,
	`action` VARCHAR(50) NOT NULL,
	`reason` TEXT NOT NULL,
	`created_at` TIMESTAMP NOT NULL,
	PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Append-only audit log; exactly one action target.';


ALTER TABLE `social_accounts`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `study_programs`
ADD FOREIGN KEY(`faculty_id`) REFERENCES `faculties`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `student_profiles`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `student_profiles`
ADD FOREIGN KEY(`study_program_id`) REFERENCES `study_programs`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `user_organizations`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `user_organizations`
ADD FOREIGN KEY(`organization_id`) REFERENCES `organizations`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `listings`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `listings`
ADD FOREIGN KEY(`category_id`) REFERENCES `categories`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `listing_images`
ADD FOREIGN KEY(`listing_id`) REFERENCES `listings`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `saved_listings`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `saved_listings`
ADD FOREIGN KEY(`listing_id`) REFERENCES `listings`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `need_requests`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `need_requests`
ADD FOREIGN KEY(`category_id`) REFERENCES `categories`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `conversations`
ADD FOREIGN KEY(`listing_id`) REFERENCES `listings`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `conversations`
ADD FOREIGN KEY(`need_request_id`) REFERENCES `need_requests`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `conversation_participants`
ADD FOREIGN KEY(`conversation_id`) REFERENCES `conversations`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `conversation_participants`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `messages`
ADD FOREIGN KEY(`conversation_id`) REFERENCES `conversations`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `messages`
ADD FOREIGN KEY(`sender_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `student_verifications`
ADD FOREIGN KEY(`student_profile_id`) REFERENCES `student_profiles`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `student_verifications`
ADD FOREIGN KEY(`reviewed_by`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `device_tokens`
ADD FOREIGN KEY(`user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `reports`
ADD FOREIGN KEY(`reporter_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `reports`
ADD FOREIGN KEY(`reported_user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `reports`
ADD FOREIGN KEY(`listing_id`) REFERENCES `listings`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `reports`
ADD FOREIGN KEY(`need_request_id`) REFERENCES `need_requests`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `reports`
ADD FOREIGN KEY(`reviewed_by`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `moderation_logs`
ADD FOREIGN KEY(`admin_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `moderation_logs`
ADD FOREIGN KEY(`report_id`) REFERENCES `reports`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `moderation_logs`
ADD FOREIGN KEY(`target_user_id`) REFERENCES `users`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `moderation_logs`
ADD FOREIGN KEY(`listing_id`) REFERENCES `listings`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
ALTER TABLE `moderation_logs`
ADD FOREIGN KEY(`need_request_id`) REFERENCES `need_requests`(`id`)
ON UPDATE NO ACTION ON DELETE NO ACTION;
CREATE TABLE student_experiences (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, student_profile_id BIGINT UNSIGNED NOT NULL, title VARCHAR(150) NOT NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(student_profile_id) REFERENCES student_profiles(id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE terms_acceptances (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, version VARCHAR(30) NOT NULL, accepted_at DATETIME NOT NULL, UNIQUE(user_id,version), FOREIGN KEY(user_id) REFERENCES users(id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE need_request_images (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, need_request_id BIGINT UNSIGNED NOT NULL, image_path VARCHAR(255) NOT NULL, sort_order INT NOT NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(need_request_id) REFERENCES need_requests(id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE price_offers (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT UNSIGNED NOT NULL, proposer_id BIGINT UNSIGNED NOT NULL, parent_id BIGINT UNSIGNED NULL, amount BIGINT UNSIGNED NOT NULL CHECK(amount >= 0), status VARCHAR(20) NOT NULL DEFAULT 'pending', responded_at DATETIME NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(conversation_id) REFERENCES conversations(id), FOREIGN KEY(proposer_id) REFERENCES users(id), FOREIGN KEY(parent_id) REFERENCES price_offers(id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE campus_locations (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL UNIQUE, is_active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE cod_schedules (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT UNSIGNED NOT NULL, proposer_id BIGINT UNSIGNED NOT NULL, campus_location_id BIGINT UNSIGNED NULL, custom_location VARCHAR(255) NULL, scheduled_at DATETIME NOT NULL, note TEXT NULL, status VARCHAR(20) NOT NULL DEFAULT 'pending', responded_at DATETIME NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, FOREIGN KEY(conversation_id) REFERENCES conversations(id), FOREIGN KEY(proposer_id) REFERENCES users(id), FOREIGN KEY(campus_location_id) REFERENCES campus_locations(id), CHECK ((campus_location_id IS NULL) <> (custom_location IS NULL))) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE deals (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT UNSIGNED NOT NULL, price_offer_id BIGINT UNSIGNED NOT NULL UNIQUE, cod_schedule_id BIGINT UNSIGNED NOT NULL UNIQUE, listing_id BIGINT UNSIGNED NULL, need_request_id BIGINT UNSIGNED NULL, party_one_id BIGINT UNSIGNED NOT NULL, party_two_id BIGINT UNSIGNED NOT NULL, party_one_confirmed_at DATETIME NULL, party_two_confirmed_at DATETIME NULL, status VARCHAR(20) NOT NULL DEFAULT 'reserved', completed_at DATETIME NULL, created_at TIMESTAMP NOT NULL, updated_at TIMESTAMP NOT NULL, active_listing_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status='reserved' THEN listing_id ELSE NULL END) STORED UNIQUE, active_need_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status='reserved' THEN need_request_id ELSE NULL END) STORED UNIQUE, FOREIGN KEY(conversation_id) REFERENCES conversations(id), FOREIGN KEY(price_offer_id) REFERENCES price_offers(id), FOREIGN KEY(cod_schedule_id) REFERENCES cod_schedules(id), FOREIGN KEY(listing_id) REFERENCES listings(id), FOREIGN KEY(need_request_id) REFERENCES need_requests(id), FOREIGN KEY(party_one_id) REFERENCES users(id), FOREIGN KEY(party_two_id) REFERENCES users(id), CHECK ((listing_id IS NULL) <> (need_request_id IS NULL)), CHECK (party_one_id <> party_two_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
ALTER TABLE messages ADD COLUMN price_offer_id BIGINT UNSIGNED NULL, ADD COLUMN cod_schedule_id BIGINT UNSIGNED NULL, ADD FOREIGN KEY(price_offer_id) REFERENCES price_offers(id), ADD FOREIGN KEY(cod_schedule_id) REFERENCES cod_schedules(id);
ALTER TABLE conversations ADD CHECK ((listing_id IS NULL) <> (need_request_id IS NULL));
ALTER TABLE reports ADD CHECK ((reported_user_id IS NOT NULL)+(listing_id IS NOT NULL)+(need_request_id IS NOT NULL)=1);

-- Approved structural integrity revisions; application transactions remain required.
ALTER TABLE listing_images ADD CONSTRAINT chk_listing_image_slot CHECK (sort_order BETWEEN 1 AND 5), ADD UNIQUE KEY uq_listing_image_slot (listing_id,sort_order);
ALTER TABLE need_request_images ADD CONSTRAINT chk_need_image_slot CHECK (sort_order BETWEEN 1 AND 5), ADD UNIQUE KEY uq_need_image_slot (need_request_id,sort_order);
ALTER TABLE messages ADD CONSTRAINT fk_message_participant FOREIGN KEY (conversation_id,sender_id) REFERENCES conversation_participants(conversation_id,user_id);
ALTER TABLE price_offers ADD UNIQUE KEY uq_offer_context (conversation_id,id), ADD CONSTRAINT fk_offer_participant FOREIGN KEY (conversation_id,proposer_id) REFERENCES conversation_participants(conversation_id,user_id), ADD CONSTRAINT fk_offer_parent_context FOREIGN KEY (conversation_id,parent_id) REFERENCES price_offers(conversation_id,id);
ALTER TABLE cod_schedules ADD UNIQUE KEY uq_cod_context (conversation_id,id), ADD CONSTRAINT fk_cod_participant FOREIGN KEY (conversation_id,proposer_id) REFERENCES conversation_participants(conversation_id,user_id);
ALTER TABLE messages ADD CONSTRAINT fk_message_offer_context FOREIGN KEY (conversation_id,price_offer_id) REFERENCES price_offers(conversation_id,id), ADD CONSTRAINT fk_message_cod_context FOREIGN KEY (conversation_id,cod_schedule_id) REFERENCES cod_schedules(conversation_id,id);
ALTER TABLE deals ADD CONSTRAINT fk_deal_offer_context FOREIGN KEY (conversation_id,price_offer_id) REFERENCES price_offers(conversation_id,id), ADD CONSTRAINT fk_deal_cod_context FOREIGN KEY (conversation_id,cod_schedule_id) REFERENCES cod_schedules(conversation_id,id), ADD CONSTRAINT fk_deal_party_one FOREIGN KEY (conversation_id,party_one_id) REFERENCES conversation_participants(conversation_id,user_id), ADD CONSTRAINT fk_deal_party_two FOREIGN KEY (conversation_id,party_two_id) REFERENCES conversation_participants(conversation_id,user_id), ADD CONSTRAINT chk_deal_status CHECK (status IN ('reserved','completed','cancelled')), ADD CONSTRAINT chk_deal_completion CHECK ((status='completed' AND party_one_confirmed_at IS NOT NULL AND party_two_confirmed_at IS NOT NULL AND completed_at IS NOT NULL) OR (status<>'completed' AND completed_at IS NULL));
ALTER TABLE student_verifications ADD COLUMN pending_profile_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status='pending' THEN student_profile_id ELSE NULL END) STORED, ADD UNIQUE KEY uq_pending_verification (pending_profile_id);
ALTER TABLE moderation_logs ADD CONSTRAINT chk_moderation_target CHECK ((target_user_id IS NOT NULL)+(listing_id IS NOT NULL)+(need_request_id IS NOT NULL)=1);
CREATE INDEX idx_notification_unread ON notifications(notifiable_type,notifiable_id,read_at,created_at);
CREATE INDEX idx_verification_status ON student_verifications(status,created_at);
CREATE INDEX idx_need_category_status ON need_requests(category_id,status);
-- Pending: exact enums, reschedule/cancellation authorization and history, privacy, tenant identity, context/owner consistency, framework migrations. Validate on MySQL 8.4 before implementation.
