-- =====================================================
-- VINCULAB - FINAL SCHEMA (CQRS / 3FN / BCNF)
-- Adapted to strict atomic contact data and separated read models
-- =====================================================

DROP DATABASE IF EXISTS vinculab;
CREATE DATABASE vinculab
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vinculab;

-- =====================================================
-- CORE SECURITY
-- =====================================================

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  password_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE roles (
  role_id INT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE user_roles (
  user_id INT NOT NULL,
  role_id INT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (role_id) REFERENCES roles(role_id)
) ENGINE=InnoDB;

-- =====================================================
-- CONTACT DATA (ATOMIC)
-- =====================================================

CREATE TABLE user_emails (
  user_id INT NOT NULL,
  email VARCHAR(255) NOT NULL,
  PRIMARY KEY (user_id, email),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE user_phones (
  user_id INT NOT NULL,
  phone VARCHAR(30) NOT NULL,
  PRIMARY KEY (user_id, phone),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE user_addresses (
  user_id INT NOT NULL,
  address VARCHAR(255) NOT NULL,
  PRIMARY KEY (user_id, address),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

-- =====================================================
-- ACTORS
-- =====================================================

CREATE TABLE schools (
  school_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  school_name VARCHAR(255) NOT NULL,
  director_name VARCHAR(255) NOT NULL,
  cue VARCHAR(100) NOT NULL UNIQUE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE companies (
  company_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company_name VARCHAR(255) NOT NULL,
  cuit VARCHAR(50) NOT NULL UNIQUE,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  student_name VARCHAR(255) NOT NULL,
  dni VARCHAR(50) NOT NULL UNIQUE,
  school_id INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (school_id) REFERENCES schools(school_id)
) ENGINE=InnoDB;

-- =====================================================
-- SKILLS
-- =====================================================

CREATE TABLE students_skills (
  student_id INT NOT NULL,
  skill VARCHAR(100) NOT NULL,
  PRIMARY KEY (student_id, skill),
  FOREIGN KEY (student_id) REFERENCES students(student_id)
) ENGINE=InnoDB;

-- =====================================================
-- CURRICULUM
-- =====================================================

CREATE TABLE curriculum (
  curriculum_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL UNIQUE,
  cv_path VARCHAR(255) NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(student_id)
) ENGINE=InnoDB;

-- =====================================================
-- STATUSES
-- =====================================================

CREATE TABLE statuses (
  status_id INT AUTO_INCREMENT PRIMARY KEY,
  status_name VARCHAR(50) NOT NULL,
  status_category VARCHAR(50) NOT NULL,
  UNIQUE (status_name, status_category)
) ENGINE=InnoDB;

-- =====================================================
-- OFFERS (WRITE)
-- =====================================================

CREATE TABLE offers (
  offer_id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  salary_range VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(company_id)
) ENGINE=InnoDB;

CREATE TABLE offers_requirements (
  offer_id INT NOT NULL,
  requirement TEXT NOT NULL,
  PRIMARY KEY (offer_id, requirement(100)),
  FOREIGN KEY (offer_id) REFERENCES offers(offer_id)
) ENGINE=InnoDB;

CREATE TABLE offer_history (
  offer_history_id INT AUTO_INCREMENT PRIMARY KEY,
  offer_id INT NOT NULL,
  new_status_id INT NOT NULL,
  changed_by_user_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reason VARCHAR(255) NOT NULL,
  FOREIGN KEY (offer_id) REFERENCES offers(offer_id),
  FOREIGN KEY (new_status_id) REFERENCES statuses(status_id),
  FOREIGN KEY (changed_by_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE offer_transition (
  offer_transition_id INT AUTO_INCREMENT PRIMARY KEY,
  origin_status_id INT NOT NULL,
  destination_status_id INT NOT NULL,
  action_name VARCHAR(100) NOT NULL,
  FOREIGN KEY (origin_status_id) REFERENCES statuses(status_id),
  FOREIGN KEY (destination_status_id) REFERENCES statuses(status_id)
) ENGINE=InnoDB;

-- =====================================================
-- APPLICATIONS (WRITE)
-- =====================================================

CREATE TABLE applications (
  application_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  offer_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (student_id, offer_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id),
  FOREIGN KEY (offer_id) REFERENCES offers(offer_id)
) ENGINE=InnoDB;

CREATE TABLE application_history (
  application_history_id INT AUTO_INCREMENT PRIMARY KEY,
  application_id INT NOT NULL,
  new_status_id INT NOT NULL,
  changed_by_user_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (application_id) REFERENCES applications(application_id),
  FOREIGN KEY (new_status_id) REFERENCES statuses(status_id),
  FOREIGN KEY (changed_by_user_id) REFERENCES users(user_id)
) ENGINE=InnoDB;

CREATE TABLE application_transition (
  application_transition_id INT AUTO_INCREMENT PRIMARY KEY,
  origin_status_id INT NOT NULL,
  destination_status_id INT NOT NULL,
  FOREIGN KEY (origin_status_id) REFERENCES statuses(status_id),
  FOREIGN KEY (destination_status_id) REFERENCES statuses(status_id)
) ENGINE=InnoDB;

-- =====================================================
-- VERIFICATIONS
-- =====================================================

CREATE TABLE verifications_students (
  verification_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(student_id)
) ENGINE=InnoDB;

CREATE TABLE verifications_school (
  verification_id INT AUTO_INCREMENT PRIMARY KEY,
  school_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN NOT NULL,
  FOREIGN KEY (school_id) REFERENCES schools(school_id)
) ENGINE=InnoDB;

CREATE TABLE verifications_history (
  verification_history_id INT AUTO_INCREMENT PRIMARY KEY,
  verification_id INT NOT NULL,
  new_status_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (verification_id) REFERENCES verifications_students(verification_id),
  FOREIGN KEY (new_status_id) REFERENCES statuses(status_id)
) ENGINE=InnoDB;

CREATE TABLE verifications_transition (
  verification_transition_id INT AUTO_INCREMENT PRIMARY KEY,
  origin_status_id INT NOT NULL,
  destination_status_id INT NOT NULL,
  FOREIGN KEY (origin_status_id) REFERENCES statuses(status_id),
  FOREIGN KEY (destination_status_id) REFERENCES statuses(status_id)
) ENGINE=InnoDB;

-- =====================================================
-- READ MODELS (CQRS)
-- =====================================================

CREATE TABLE offers_read (
  offer_id INT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  salary_range VARCHAR(50) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  status_name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL
) ENGINE=InnoDB;

CREATE TABLE applications_read (
  application_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  offer_id INT NOT NULL,
  offer_title VARCHAR(100) NOT NULL,
  company_id INT NOT NULL,
  status_name VARCHAR(50) NOT NULL,
  applied_at TIMESTAMP NOT NULL,
  last_updated TIMESTAMP NOT NULL
) ENGINE=InnoDB;

CREATE TABLE student_profile_read (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(255) NOT NULL,
  dni VARCHAR(50) NOT NULL,
  school_name VARCHAR(255) NOT NULL,
  skills TEXT NOT NULL,
  verified BOOLEAN NOT NULL,
  cv_path VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- =====================================================
-- SEEDS
-- =====================================================

INSERT INTO roles (role_name) VALUES ('STUDENT'), ('COMPANY'), ('SCHOOL');

INSERT INTO statuses (status_name, status_category) VALUES
  ('DRAFT', 'OFFER'),
  ('PUBLISHED', 'OFFER'),
  ('CLOSED', 'OFFER'),
  ('PENDING', 'APPLICATION'),
  ('REVIEW', 'APPLICATION'),
  ('ACCEPTED', 'APPLICATION'),
  ('REJECTED', 'APPLICATION'),
  ('PENDING', 'VERIFICATION'),
  ('APPROVED', 'VERIFICATION'),
  ('REJECTED', 'VERIFICATION');

INSERT INTO offer_transition (origin_status_id, destination_status_id, action_name) VALUES
  ((SELECT status_id FROM statuses WHERE status_name='DRAFT' AND status_category='OFFER'), (SELECT status_id FROM statuses WHERE status_name='PUBLISHED' AND status_category='OFFER'), 'publish'),
  ((SELECT status_id FROM statuses WHERE status_name='PUBLISHED' AND status_category='OFFER'), (SELECT status_id FROM statuses WHERE status_name='CLOSED' AND status_category='OFFER'), 'close');

INSERT INTO application_transition (origin_status_id, destination_status_id) VALUES
  ((SELECT status_id FROM statuses WHERE status_name='PENDING' AND status_category='APPLICATION'), (SELECT status_id FROM statuses WHERE status_name='REVIEW' AND status_category='APPLICATION')),
  ((SELECT status_id FROM statuses WHERE status_name='REVIEW' AND status_category='APPLICATION'), (SELECT status_id FROM statuses WHERE status_name='ACCEPTED' AND status_category='APPLICATION')),
  ((SELECT status_id FROM statuses WHERE status_name='REVIEW' AND status_category='APPLICATION'), (SELECT status_id FROM statuses WHERE status_name='REJECTED' AND status_category='APPLICATION'));

INSERT INTO verifications_transition (origin_status_id, destination_status_id) VALUES
  ((SELECT status_id FROM statuses WHERE status_name='PENDING' AND status_category='VERIFICATION'), (SELECT status_id FROM statuses WHERE status_name='APPROVED' AND status_category='VERIFICATION')),
  ((SELECT status_id FROM statuses WHERE status_name='PENDING' AND status_category='VERIFICATION'), (SELECT status_id FROM statuses WHERE status_name='REJECTED' AND status_category='VERIFICATION'));
