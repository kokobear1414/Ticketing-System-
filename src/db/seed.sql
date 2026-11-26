-- Development seed data. Run after schema.sql.
-- Re-running clears all tables first.
-- Every user's password is: Password123! (plain text for now; hash before production, see NFR-01)

USE helpdesk_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE ticket_history;
TRUNCATE TABLE ticket_comments;
TRUNCATE TABLE tickets;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- Users: 1 admin, 3 technicians (one deactivated), 4 staff
-- ---------------------------------------------------------------------------
INSERT INTO users (id, name, email, password_hash, role, is_active, created_at) VALUES
  (1, 'Aina Admin',     'admin@helpdesk.local',  'Password123!', 'ADMIN',      TRUE,  '2026-09-01 08:00:00'),
  (2, 'Farid Hassan',   'farid@helpdesk.local',  'Password123!', 'TECHNICIAN', TRUE,  '2026-09-01 08:10:00'),
  (3, 'Mei Ling Tan',   'meiling@helpdesk.local','Password123!', 'TECHNICIAN', TRUE,  '2026-09-01 08:15:00'),
  (4, 'Ravi Kumar',     'ravi@helpdesk.local',   'Password123!', 'TECHNICIAN', FALSE, '2026-09-01 08:20:00'),
  (5, 'Nurul Izzah',    'nurul@helpdesk.local',  'Password123!', 'STAFF',      TRUE,  '2026-09-02 09:00:00'),
  (6, 'Daniel Lim',     'daniel@helpdesk.local', 'Password123!', 'STAFF',      TRUE,  '2026-09-02 09:05:00'),
  (7, 'Siti Aminah',    'siti@helpdesk.local',   'Password123!', 'STAFF',      TRUE,  '2026-09-02 09:10:00'),
  (8, 'Arjun Pillai',   'arjun@helpdesk.local',  'Password123!', 'STAFF',      TRUE,  '2026-09-02 09:15:00');

-- ---------------------------------------------------------------------------
-- Tickets: covers every status, category and priority
--   OPEN: 8, 9 | ASSIGNED: 5, 6, 7 | IN_PROGRESS: 3, 4 | RESOLVED: 2 | CLOSED: 1, 10
--   Ticket 6 is still assigned to deactivated technician Ravi (dashboard flag case).
--   Ticket 7 was reassigned from Ravi to Mei Ling while IN_PROGRESS (reset to ASSIGNED).
-- ---------------------------------------------------------------------------
INSERT INTO tickets (id, title, description, category, priority, status, created_by, assigned_to, resolution, created_at, updated_at, resolved_at, closed_at) VALUES
  (1,  'Unable to connect to Wi-Fi',
       'The office computer cannot connect to the network since this morning.',
       'NETWORK', 'MEDIUM', 'CLOSED', 5, 2,
       'Reconnected the computer to the network and renewed the IP lease.',
       '2026-10-01 09:00:00', '2026-10-02 09:00:00', '2026-10-01 11:00:00', '2026-10-02 09:00:00'),
  (2,  'Printer keeps jamming',
       'The 2nd floor printer jams on every print job.',
       'HARDWARE', 'LOW', 'RESOLVED', 6, 3,
       'Removed torn paper from the rear tray and replaced the worn pickup roller.',
       '2026-10-05 10:00:00', '2026-10-05 14:00:00', '2026-10-05 14:00:00', NULL),
  (3,  'Outlook crashes on startup',
       'Outlook closes immediately after opening. Restarting the PC did not help.',
       'SOFTWARE', 'HIGH', 'IN_PROGRESS', 7, 2, NULL,
       '2026-10-08 08:30:00', '2026-10-08 09:20:00', NULL, NULL),
  (4,  'Account locked out',
       'I am locked out of my account after a password change and cannot access payroll.',
       'ACCOUNT_ACCESS', 'URGENT', 'IN_PROGRESS', 8, 3, NULL,
       '2026-10-12 08:00:00', '2026-10-12 08:10:00', NULL, NULL),
  (5,  'Laptop will not boot',
       'Laptop shows a black screen after the logo and then restarts.',
       'HARDWARE', 'HIGH', 'ASSIGNED', 5, 2, NULL,
       '2026-10-13 13:00:00', '2026-10-13 13:30:00', NULL, NULL),
  (6,  'VPN is very slow',
       'VPN connection from home drops to under 1 Mbps every afternoon.',
       'NETWORK', 'MEDIUM', 'ASSIGNED', 6, 4, NULL,
       '2026-10-09 15:00:00', '2026-10-09 15:30:00', NULL, NULL),
  (7,  'Install Adobe Acrobat Reader',
       'I need Acrobat Reader installed to open supplier invoices.',
       'SOFTWARE', 'LOW', 'ASSIGNED', 7, 3, NULL,
       '2026-10-06 09:30:00', '2026-10-10 09:00:00', NULL, NULL),
  (8,  'Monitor flickering',
       'The second monitor flickers every few seconds.',
       'HARDWARE', 'MEDIUM', 'OPEN', 8, NULL, NULL,
       '2026-10-14 08:45:00', '2026-10-14 08:45:00', NULL, NULL),
  (9,  'No access to shared drive',
       'I cannot open the Finance shared drive. It says access denied.',
       'ACCOUNT_ACCESS', 'MEDIUM', 'OPEN', 5, NULL, NULL,
       '2026-10-14 09:10:00', '2026-10-14 09:10:00', NULL, NULL),
  (10, 'Request for new keyboard',
       'Several keys on my keyboard have stopped working.',
       'OTHER', 'LOW', 'CLOSED', 6, 3,
       'Replaced the keyboard with a new unit from IT stock.',
       '2026-09-28 09:00:00', '2026-09-29 08:30:00', '2026-09-28 10:30:00', '2026-09-29 08:30:00');

-- ---------------------------------------------------------------------------
-- Comments: only users allowed to comment on that ticket
-- (admin: any, technician: assigned, staff: own)
-- ---------------------------------------------------------------------------
INSERT INTO ticket_comments (ticket_id, author_id, body, created_at) VALUES
  (1,  2, 'Checked the network adapter. Driver is fine, looks like an IP conflict.',          '2026-10-01 10:15:00'),
  (1,  5, 'Thanks, it is working now.',                                                       '2026-10-01 11:20:00'),
  (2,  3, 'Pickup roller is worn out. Replacing it today.',                                   '2026-10-05 11:30:00'),
  (2,  6, 'Printer works again, thank you!',                                                  '2026-10-05 14:30:00'),
  (3,  2, 'Raised priority since it blocks email. Collecting crash logs now.',               '2026-10-08 09:25:00'),
  (3,  7, 'Can I use webmail in the meantime?',                                               '2026-10-08 09:40:00'),
  (3,  2, 'Yes, webmail works fine. I will update you once Outlook is fixed.',                '2026-10-08 09:45:00'),
  (4,  8, 'This is urgent, I need to submit payroll by noon.',                                '2026-10-12 08:02:00'),
  (4,  3, 'Account unlocked. Resetting MFA next, please keep your phone nearby.',             '2026-10-12 08:30:00'),
  (5,  1, 'Assigned to Farid. A spare laptop is available at the IT counter if needed.',      '2026-10-13 13:31:00'),
  (7,  1, 'Reassigned to Mei Ling because Ravi is no longer with the team.',                  '2026-10-10 09:01:00'),
  (10, 3, 'New keyboard delivered to your desk.',                                             '2026-09-28 10:25:00');

-- ---------------------------------------------------------------------------
-- History: every status, priority and assignment change
-- ASSIGNED_TO values are user ids stored as text.
-- ---------------------------------------------------------------------------
INSERT INTO ticket_history (ticket_id, actor_id, field, old_value, new_value, created_at) VALUES
  -- Ticket 1: OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED
  (1,  1, 'ASSIGNED_TO', NULL,          '2',           '2026-10-01 09:30:00'),
  (1,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-01 09:30:00'),
  (1,  2, 'STATUS',      'ASSIGNED',    'IN_PROGRESS', '2026-10-01 10:00:00'),
  (1,  2, 'STATUS',      'IN_PROGRESS', 'RESOLVED',    '2026-10-01 11:00:00'),
  (1,  1, 'STATUS',      'RESOLVED',    'CLOSED',      '2026-10-02 09:00:00'),
  -- Ticket 2: OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED
  (2,  1, 'ASSIGNED_TO', NULL,          '3',           '2026-10-05 10:20:00'),
  (2,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-05 10:20:00'),
  (2,  3, 'STATUS',      'ASSIGNED',    'IN_PROGRESS', '2026-10-05 11:00:00'),
  (2,  3, 'STATUS',      'IN_PROGRESS', 'RESOLVED',    '2026-10-05 14:00:00'),
  -- Ticket 3: assigned, in progress, priority raised by technician
  (3,  1, 'ASSIGNED_TO', NULL,          '2',           '2026-10-08 09:00:00'),
  (3,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-08 09:00:00'),
  (3,  2, 'STATUS',      'ASSIGNED',    'IN_PROGRESS', '2026-10-08 09:15:00'),
  (3,  2, 'PRIORITY',    'MEDIUM',      'HIGH',        '2026-10-08 09:20:00'),
  -- Ticket 4: assigned, in progress
  (4,  1, 'ASSIGNED_TO', NULL,          '3',           '2026-10-12 08:05:00'),
  (4,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-12 08:05:00'),
  (4,  3, 'STATUS',      'ASSIGNED',    'IN_PROGRESS', '2026-10-12 08:10:00'),
  -- Ticket 5: assigned
  (5,  1, 'ASSIGNED_TO', NULL,          '2',           '2026-10-13 13:30:00'),
  (5,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-13 13:30:00'),
  -- Ticket 6: assigned to Ravi before he was deactivated
  (6,  1, 'ASSIGNED_TO', NULL,          '4',           '2026-10-09 15:30:00'),
  (6,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-09 15:30:00'),
  -- Ticket 7: Ravi started it, then admin reassigned to Mei Ling (resets to ASSIGNED)
  (7,  1, 'ASSIGNED_TO', NULL,          '4',           '2026-10-06 10:00:00'),
  (7,  1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-10-06 10:00:00'),
  (7,  4, 'STATUS',      'ASSIGNED',    'IN_PROGRESS', '2026-10-06 11:00:00'),
  (7,  1, 'ASSIGNED_TO', '4',           '3',           '2026-10-10 09:00:00'),
  (7,  1, 'STATUS',      'IN_PROGRESS', 'ASSIGNED',    '2026-10-10 09:00:00'),
  -- Ticket 10: full lifecycle
  (10, 1, 'ASSIGNED_TO', NULL,          '3',           '2026-09-28 09:30:00'),
  (10, 1, 'STATUS',      'OPEN',        'ASSIGNED',    '2026-09-28 09:30:00'),
  (10, 3, 'STATUS',      'ASSIGNED',    'IN_PROGRESS', '2026-09-28 10:00:00'),
  (10, 3, 'STATUS',      'IN_PROGRESS', 'RESOLVED',    '2026-09-28 10:30:00'),
  (10, 1, 'STATUS',      'RESOLVED',    'CLOSED',      '2026-09-29 08:30:00');
