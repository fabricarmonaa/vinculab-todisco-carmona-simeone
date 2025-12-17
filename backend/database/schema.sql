-- VincuLab normalized schema (CQRS: write and read models)
-- Follows the provided ERD with strict FK relations and history/transition tracking

DROP DATABASE IF EXISTS vinculab;
CREATE DATABASE vinculab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vinculab;

-- === Security / catalogues ===
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(190) NOT NULL,
  role ENUM('STUDENT','COMPANY','SCHOOL') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE statuses (
  id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  domain ENUM('OFFER','APPLICATION','VERIFICATION') NOT NULL,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  UNIQUE KEY uk_status_domain_code (domain, code)
);

CREATE TABLE status_transitions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  domain ENUM('OFFER','APPLICATION','VERIFICATION') NOT NULL,
  from_status SMALLINT UNSIGNED NOT NULL,
  to_status SMALLINT UNSIGNED NOT NULL,
  CONSTRAINT fk_transition_from FOREIGN KEY (from_status) REFERENCES statuses(id),
  CONSTRAINT fk_transition_to FOREIGN KEY (to_status) REFERENCES statuses(id),
  UNIQUE KEY uk_transition (domain, from_status, to_status)
);

-- === Actors ===
CREATE TABLE schools (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255),
  phone VARCHAR(32),
  website VARCHAR(512),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_schools_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE companies (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255),
  phone VARCHAR(32),
  website VARCHAR(512),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_companies_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE students (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(32),
  headline VARCHAR(255),
  bio TEXT,
  portfolio_url VARCHAR(512),
  cv_path VARCHAR(512),
  school_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_students_school FOREIGN KEY (school_id) REFERENCES schools(id)
);

-- === Offers (WRITE) ===
CREATE TABLE offers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  company_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(255),
  salary_min DECIMAL(12,2),
  salary_max DECIMAL(12,2),
  status_id SMALLINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_offers_company FOREIGN KEY (company_id) REFERENCES companies(id),
  CONSTRAINT fk_offers_status FOREIGN KEY (status_id) REFERENCES statuses(id),
  INDEX idx_offers_company (company_id),
  INDEX idx_offers_status (status_id)
);

CREATE TABLE offers_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  offer_id BIGINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  changed_by BIGINT UNSIGNED NOT NULL,
  note VARCHAR(512),
  CONSTRAINT fk_offer_history_offer FOREIGN KEY (offer_id) REFERENCES offers(id),
  CONSTRAINT fk_offer_history_status FOREIGN KEY (status_id) REFERENCES statuses(id),
  CONSTRAINT fk_offer_history_user FOREIGN KEY (changed_by) REFERENCES users(id),
  INDEX idx_offer_history_offer (offer_id)
);

-- === Applications (WRITE) ===
CREATE TABLE applications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  offer_id BIGINT UNSIGNED NOT NULL,
  student_id BIGINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  cover_letter TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_offer FOREIGN KEY (offer_id) REFERENCES offers(id),
  CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_app_status FOREIGN KEY (status_id) REFERENCES statuses(id),
  UNIQUE KEY uk_app_student_offer (offer_id, student_id),
  INDEX idx_app_status (status_id)
);

CREATE TABLE applications_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  changed_by BIGINT UNSIGNED NOT NULL,
  note VARCHAR(512),
  CONSTRAINT fk_app_hist_app FOREIGN KEY (application_id) REFERENCES applications(id),
  CONSTRAINT fk_app_hist_status FOREIGN KEY (status_id) REFERENCES statuses(id),
  CONSTRAINT fk_app_hist_user FOREIGN KEY (changed_by) REFERENCES users(id),
  INDEX idx_app_hist_app (application_id)
);

-- === Verifications (WRITE) ===
CREATE TABLE verifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  school_id BIGINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  note VARCHAR(512),
  CONSTRAINT fk_verif_student FOREIGN KEY (student_id) REFERENCES students(id),
  CONSTRAINT fk_verif_school FOREIGN KEY (school_id) REFERENCES schools(id),
  CONSTRAINT fk_verif_status FOREIGN KEY (status_id) REFERENCES statuses(id),
  UNIQUE KEY uk_verif_student_school (student_id, school_id),
  INDEX idx_verif_status (status_id)
);

CREATE TABLE verifications_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  verification_id BIGINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  changed_by BIGINT UNSIGNED NOT NULL,
  note VARCHAR(512),
  CONSTRAINT fk_verif_hist_verif FOREIGN KEY (verification_id) REFERENCES verifications(id),
  CONSTRAINT fk_verif_hist_status FOREIGN KEY (status_id) REFERENCES statuses(id),
  CONSTRAINT fk_verif_hist_user FOREIGN KEY (changed_by) REFERENCES users(id),
  INDEX idx_verif_hist_verif (verification_id)
);

-- === READ MODELS (materialized) ===
CREATE TABLE offers_read (
  offer_id BIGINT UNSIGNED PRIMARY KEY,
  company_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_offers_read_company (company_id),
  INDEX idx_offers_read_status (status_id)
);

CREATE TABLE applications_read (
  application_id BIGINT UNSIGNED PRIMARY KEY,
  offer_id BIGINT UNSIGNED NOT NULL,
  student_id BIGINT UNSIGNED NOT NULL,
  status_id SMALLINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_apps_read_offer (offer_id),
  INDEX idx_apps_read_student (student_id),
  INDEX idx_apps_read_status (status_id)
);

CREATE TABLE student_profile_read (
  student_id BIGINT UNSIGNED PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(32),
  headline VARCHAR(255),
  bio TEXT,
  portfolio_url VARCHAR(512),
  cv_path VARCHAR(512),
  verification_status VARCHAR(64) NOT NULL DEFAULT 'UNVERIFIED',
  school_id BIGINT UNSIGNED NULL,
  cv_uploaded_at DATETIME,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_profile_status (verification_status)
);

-- === Seeds ===
INSERT INTO statuses (domain, code, name) VALUES
  ('OFFER', 'DRAFT', 'Borrador'),
  ('OFFER', 'PUBLISHED', 'Publicada'),
  ('OFFER', 'CLOSED', 'Cerrada'),
  ('APPLICATION', 'PENDING', 'Pendiente'),
  ('APPLICATION', 'REVIEW', 'En revisión'),
  ('APPLICATION', 'ACCEPTED', 'Aceptada'),
  ('APPLICATION', 'REJECTED', 'Rechazada'),
  ('VERIFICATION', 'PENDING', 'Pendiente'),
  ('VERIFICATION', 'APPROVED', 'Aprobada'),
  ('VERIFICATION', 'REJECTED', 'Rechazada');

INSERT INTO status_transitions (domain, from_status, to_status) VALUES
  ('OFFER', (SELECT id FROM statuses WHERE domain='OFFER' AND code='DRAFT'), (SELECT id FROM statuses WHERE domain='OFFER' AND code='PUBLISHED')),
  ('OFFER', (SELECT id FROM statuses WHERE domain='OFFER' AND code='PUBLISHED'), (SELECT id FROM statuses WHERE domain='OFFER' AND code='CLOSED')),
  ('APPLICATION', (SELECT id FROM statuses WHERE domain='APPLICATION' AND code='PENDING'), (SELECT id FROM statuses WHERE domain='APPLICATION' AND code='REVIEW')),
  ('APPLICATION', (SELECT id FROM statuses WHERE domain='APPLICATION' AND code='REVIEW'), (SELECT id FROM statuses WHERE domain='APPLICATION' AND code='ACCEPTED')),
  ('APPLICATION', (SELECT id FROM statuses WHERE domain='APPLICATION' AND code='REVIEW'), (SELECT id FROM statuses WHERE domain='APPLICATION' AND code='REJECTED')),
  ('VERIFICATION', (SELECT id FROM statuses WHERE domain='VERIFICATION' AND code='PENDING'), (SELECT id FROM statuses WHERE domain='VERIFICATION' AND code='APPROVED')),
  ('VERIFICATION', (SELECT id FROM statuses WHERE domain='VERIFICATION' AND code='PENDING'), (SELECT id FROM statuses WHERE domain='VERIFICATION' AND code='REJECTED'));
