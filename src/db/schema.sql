-- IT Help Desk schema (MySQL 8.4). Matches FEATURES.md section 5.
-- Run the whole file as a script (DBeaver: Alt+X). Re-running drops all data.

USE helpdesk_db;

DROP TABLE IF EXISTS ticket_history, ticket_comments, tickets, users;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('ADMIN', 'TECHNICIAN', 'STAFF') NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE tickets (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, -- displayed as TKT-0001
  title       VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category    ENUM('HARDWARE', 'SOFTWARE', 'NETWORK', 'ACCOUNT_ACCESS', 'OTHER') NOT NULL,
  priority    ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') NOT NULL DEFAULT 'MEDIUM',
  status      ENUM('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED') NOT NULL DEFAULT 'OPEN',
  created_by  INT UNSIGNED NOT NULL,
  assigned_to INT UNSIGNED NULL,
  resolution  TEXT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  resolved_at DATETIME NULL,
  closed_at   DATETIME NULL,
  CONSTRAINT fk_tickets_created_by  FOREIGN KEY (created_by)  REFERENCES users (id),
  CONSTRAINT fk_tickets_assigned_to FOREIGN KEY (assigned_to) REFERENCES users (id),
  INDEX idx_tickets_status (status),
  INDEX idx_tickets_assigned_to (assigned_to),
  INDEX idx_tickets_created_by (created_by)
);

CREATE TABLE ticket_comments (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticket_id  INT UNSIGNED NOT NULL,
  author_id  INT UNSIGNED NOT NULL,
  body       TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comments_ticket FOREIGN KEY (ticket_id) REFERENCES tickets (id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_author FOREIGN KEY (author_id) REFERENCES users (id),
  INDEX idx_comments_ticket (ticket_id)
);

CREATE TABLE ticket_history (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticket_id  INT UNSIGNED NOT NULL,
  actor_id   INT UNSIGNED NOT NULL,
  field      ENUM('STATUS', 'PRIORITY', 'ASSIGNED_TO') NOT NULL,
  old_value  VARCHAR(100) NULL,
  new_value  VARCHAR(100) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_ticket FOREIGN KEY (ticket_id) REFERENCES tickets (id) ON DELETE CASCADE,
  CONSTRAINT fk_history_actor  FOREIGN KEY (actor_id)  REFERENCES users (id),
  INDEX idx_history_ticket (ticket_id)
);
