# IT Help Desk Ticketing System

A web-based help desk where staff report IT problems, technicians work on and resolve the tickets assigned to them, and admins assign tickets, manage users and track progress.

Built with **Next.js 16**, **React 19**, **Tailwind CSS 4** and **MySQL 8.4** (in Docker).

## Features

- **Three roles**, each with its own dashboard:
  - **Staff:** submit tickets, track their status, and comment on their own tickets.
  - **Technician:** update status and priority, add notes, and record the resolution on assigned tickets.
  - **Admin:** see every ticket, assign or reassign technicians, close resolved tickets, and manage user accounts.
- Ticket lifecycle `OPEN → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED`, with each role allowed only certain status changes.
- A full history timeline and comments on every ticket.
- Search, filters and pagination on ticket lists.
- Login sessions stored in a signed cookie (HMAC-SHA256), with access checked by role.

See [FEATURES.md](FEATURES.md) for the full requirements and [CODE_GUIDE.md](CODE_GUIDE.md) for a walkthrough of the code.

## Getting started

Requirements: Node.js 20+ and Docker.

```bash
# 1. Install dependencies
npm install

# 2. Create your env file, then set SESSION_SECRET to a long random string
cp .env.example .env

# 3. Start MySQL
docker compose up -d

# 4. Create the tables and load the sample data
docker exec -i helpdesk-mysql mysql -uhelpdesk_user -phelpdesk_password < src/db/schema.sql
docker exec -i helpdesk-mysql mysql -uhelpdesk_user -phelpdesk_password < src/db/seed.sql

# 5. Run the app at http://localhost:3000
npm run dev
```

### Demo accounts

Every account's password is `Password123!`.

| Role | Email |
|---|---|
| Admin | admin@helpdesk.local |
| Technician | farid@helpdesk.local, meiling@helpdesk.local |
| Staff | nurul@helpdesk.local, daniel@helpdesk.local |

## Project structure

```
src/
├── app/          Pages for each role (admin, technician, staff) and login
├── actions/      Server actions (auth, tickets, comments, users)
├── services/     Business rules and database queries
├── components/   UI components
├── lib/          Database pool, session and helper functions
├── db/           schema.sql and seed.sql
└── proxy.ts      Sends logged-out users and users without the right role away from protected pages
```

## Notes

This is a portfolio and learning project, not meant for production use as it stands:

- **Passwords are stored in plain text on purpose**, to keep the project simple. Before any real use, hash them (for example with bcrypt).
- The database credentials in `docker-compose.yml` and `.env.example` are local development defaults only.
