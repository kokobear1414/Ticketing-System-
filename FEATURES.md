# IT Help Desk Ticketing System — Requirements and Features

**Stack:** Next.js, MySQL, Docker (DBeaver for database management)

The system has three roles: **Admin**, **Technician**, and **Staff**. The first version focuses on the essential ticket lifecycle, secure role-based access, and basic management features. Advanced features can be added later.

---

## 1. Project objective

Develop a web-based IT Help Desk Ticketing System that allows staff to report IT problems, enables technicians to manage and resolve assigned tickets, and allows administrators to oversee ticket assignments, users, and overall progress through a centralized system.

---

## 2. User roles and permissions

### Admin
Responsible for managing the system and coordinating tickets.
- View all tickets and their details.
- Create, view, update, and deactivate user accounts (no self-registration).
- Assign and reassign tickets to technicians.
- Update ticket priority.
- Close tickets that are resolved.
- Add comments to any ticket.
- Monitor ticket status and overall statistics.

### Technician
Responsible for handling and resolving assigned IT problems.
- View tickets assigned to them.
- Update the status of assigned tickets (see allowed transitions in section 5).
- Update the priority of assigned tickets.
- Add troubleshooting notes and comments to assigned tickets.
- Record the resolution and mark tickets as resolved.

### Staff
Responsible for reporting IT problems and checking progress.
- Submit new tickets.
- View their own submitted tickets.
- Track ticket status.
- Add comments to their own tickets.
- Read technician comments and resolution details.

### Permission summary

| Action | Admin | Technician | Staff |
|---|:---:|:---:|:---:|
| Submit ticket | — | — | ✔ |
| View tickets | All | Assigned to them | Own only |
| Assign / reassign ticket | ✔ | — | — |
| Update status | Close only | Assigned tickets | — |
| Update priority | ✔ | Assigned tickets | — |
| Add comments | All tickets | Assigned tickets | Own tickets |
| Record resolution | — | Assigned tickets | — |
| Close ticket | ✔ | — | — |
| Manage users | ✔ | — | — |
| Search and filter tickets | All | Assigned to them | Own only |

---

## 3. Functional requirements

| ID | Requirement | Description | Priority |
|---|---|---|---|
| FR-01 | User login and logout | Users log in using their email and password and can log out. Deactivated users cannot log in. | Must |
| FR-02 | Role-based access | The system restricts pages and actions based on user role (see permission summary). | Must |
| FR-03 | User management | Admin creates, views, updates, and deactivates user accounts. Accounts are created only by Admin. | Must |
| FR-04 | Submit ticket | Staff submits an IT problem with a title, description, category, and priority. New tickets start as `OPEN`. | Must |
| FR-05 | View tickets | Admin views all tickets; Technician views tickets assigned to them; Staff views their own tickets. | Must |
| FR-06 | Assign ticket | Admin assigns or reassigns tickets to active technicians. Assigning sets the status to `ASSIGNED`. | Must |
| FR-07 | Update status | Technicians update the status of assigned tickets following the allowed transitions (section 5). | Must |
| FR-08 | Add comments | Admin comments on any ticket, Technicians on assigned tickets, and Staff on their own tickets. | Must |
| FR-09 | Record resolution | Technician records how an issue was resolved. A ticket cannot be set to `RESOLVED` without a resolution. | Must |
| FR-10 | Track progress | Staff checks the current status of their tickets. | Must |
| FR-11 | Dashboard | Display relevant ticket statistics for each role (see Feature 2). | Must |
| FR-12 | Ticket history | Record important ticket changes, including status, priority, and assignment changes, with who made each change and when. | Must |
| FR-13 | Close ticket | Admin closes tickets that are `RESOLVED`, setting them to `CLOSED`. | Must |
| FR-14 | Update priority | Admin, or the assigned Technician, changes a ticket's priority. | Must |
| FR-15 | Search and filter | Users search tickets by keyword and filter by status, priority, and category, limited to tickets they are allowed to view. | Must |

For the first version, implement all Must requirements.

---

## 4. Main system features

### Feature 1 — Authentication
- Login and logout. (FR-01)
- Secure password storage (hashed passwords). (NFR-01)
- Redirect users to the correct dashboard for their role. (FR-02)
- Restrict access to unauthorized and deactivated users. (FR-01, FR-02)

### Feature 2 — Role-based dashboards (FR-11)
Each role sees relevant information.
- **Admin:** total tickets, unassigned (`OPEN`) tickets, resolved tickets (`RESOLVED` and `CLOSED`), technician workload (open tickets per technician), and tickets assigned to deactivated technicians.
- **Technician:** all tickets assigned to them, tickets `IN_PROGRESS`, and tickets they resolved.
- **Staff:** their submitted tickets and current statuses.

### Feature 3 — Ticket management
- Submit tickets. (FR-04)
- View ticket details. (FR-05)
- Assign and reassign technicians. (FR-06)
- Update status and priority. (FR-07, FR-13, FR-14)
- Record the resolution. (FR-09)
- Search and filter tickets, with pagination. (FR-15, NFR-05)

### Feature 4 — Comments and ticket history
- Add comments to tickets. (FR-08)
- Display the ticket's activity timeline (comments and history combined). (FR-12)
- Record status, priority, and assignment changes. (FR-12, NFR-08)
- Show who made each change and when. (FR-12)

---

## 5. Ticket fields and status workflow

### Ticket fields

| Field | Example |
|---|---|
| Ticket ID | TKT-0001 (display format generated from the auto-increment ID) |
| Title | Unable to connect to Wi-Fi |
| Description | The office computer cannot connect to the network. |
| Category | `NETWORK` |
| Priority | `MEDIUM` |
| Status | `RESOLVED` |
| Created by | Staff member |
| Assigned to | Technician (empty while `OPEN`) |
| Resolution | Reconnected the computer to the network. (required when `RESOLVED`) |
| Created at | Date and time |
| Updated at | Date and time |
| Resolved at | Date and time (set when `RESOLVED`) |
| Closed at | Date and time (set when `CLOSED`) |

**Categories:** `HARDWARE`, `SOFTWARE`, `NETWORK`, `ACCOUNT_ACCESS`, `OTHER`
**Priorities:** `LOW`, `MEDIUM`, `HIGH`, `URGENT`

Enum values are stored as shown; the UI displays readable labels (e.g. `IN_PROGRESS` → "In Progress").

### Ticket lifecycle

```
OPEN ──► ASSIGNED ──► IN_PROGRESS ──► RESOLVED ──► CLOSED
```

| Status | Meaning |
|---|---|
| `OPEN` | Staff submitted the ticket; no technician yet. |
| `ASSIGNED` | Admin assigned a technician. |
| `IN_PROGRESS` | Technician is investigating. |
| `RESOLVED` | Technician recorded the solution. |
| `CLOSED` | Admin confirmed the ticket is complete. |

### Allowed transitions

| From | To | Who | Trigger |
|---|---|---|---|
| `OPEN` | `ASSIGNED` | Admin | Automatically when a technician is assigned |
| `ASSIGNED` | `IN_PROGRESS` | Assigned Technician | Starts work |
| `IN_PROGRESS` | `RESOLVED` | Assigned Technician | Records resolution (required) |
| `RESOLVED` | `CLOSED` | Admin | Closes ticket |
| `ASSIGNED` / `IN_PROGRESS` | `ASSIGNED` | Admin | Reassigns to a different technician |

### Workflow rules
- Reassigning a ticket that is `IN_PROGRESS` resets it to `ASSIGNED` for the new technician.
- `CLOSED` tickets cannot be changed.
- Reopening resolved or closed tickets is out of scope for the first version.
- Deactivated technicians cannot be assigned new tickets. Their existing tickets stay assigned and are flagged on the Admin dashboard for reassignment.
- Every status, priority, and assignment change creates a ticket history record.

---

## 6. Non-functional requirements

| ID | Requirement | Description |
|---|---|---|
| NFR-01 | Security | Passwords must be hashed, and protected operations must validate the user's session and permissions on the server. |
| NFR-02 | Data integrity | Required fields must be validated, status transitions must follow the workflow rules, and database relationships must remain consistent. |
| NFR-03 | Maintainability | Organize code into reusable components, services, and database-access modules. |
| NFR-04 | Usability | Provide a clear interface that works on desktop and mobile screens. |
| NFR-05 | Performance | Use pagination and database queries that retrieve only the required records. |
| NFR-06 | Reliability | Store data persistently (Docker volume for MySQL) and maintain a backup strategy for production. |
| NFR-07 | Scalability | Support future additions without needing to rewrite the entire application. |
| NFR-08 | Auditability | Record important changes to ticket status, priority, and assignment (implemented by FR-12). |

These are initial design requirements, not claims that the finished system already meets them. Measurable performance targets can be defined once the expected number of users and tickets is known.

---

## 7. Out of scope for the first version
- Self-registration and password reset by email.
- Reopening resolved or closed tickets.
- Internal (staff-hidden) technician notes.
- File attachments, email notifications, and SLA tracking.
