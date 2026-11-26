# Code Guide — IT Help Desk Ticketing System

This guide explains how the project is built, what every folder and file does, and how a request travels through the code. Read it from top to bottom the first time, then use it as a reference.

> **Requirements** live in [FEATURES.md](FEATURES.md). This file explains the **code** that implements them. Comments in the code often mention requirement IDs like `FR-06` so you can trace a feature back to the requirement.

---

## Table of contents

1. [The big picture](#1-the-big-picture)
2. [Tech stack](#2-tech-stack)
3. [Five Next.js ideas you need to know](#3-five-nextjs-ideas-you-need-to-know)
4. [Folder structure](#4-folder-structure)
5. [The database](#5-the-database)
6. [Walkthrough 1 — Logging in](#6-walkthrough-1--logging-in)
7. [Walkthrough 2 — Opening a page](#7-walkthrough-2--opening-a-page)
8. [Walkthrough 3 — Changing data (assigning a ticket)](#8-walkthrough-3--changing-data-assigning-a-ticket)
9. [Security: the four layers](#9-security-the-four-layers)
10. [The ticket workflow rules](#10-the-ticket-workflow-rules)
11. [UI components](#11-ui-components)
12. [Running and resetting the project](#12-running-and-resetting-the-project)
13. [Exercise: add a feature yourself](#13-exercise-add-a-feature-yourself)
14. [Known limitations](#14-known-limitations)
15. [Glossary](#15-glossary)

---

## 1. The big picture

The app has **three layers**. Each layer only talks to the one below it.

```
┌──────────────────────────────────────────────────────────────┐
│  PAGES & COMPONENTS  (src/app, src/components)               │
│  What the user sees. Renders HTML from data.                 │
└───────────────┬──────────────────────────────┬───────────────┘
        reads data with                 sends forms to
                ▼                              ▼
┌──────────────────────────────┐  ┌────────────────────────────┐
│  SERVICES  (src/services)    │  │  ACTIONS  (src/actions)    │
│  SELECT queries:             │  │  INSERT / UPDATE:          │
│  "give me the tickets"       │  │  "assign this ticket"      │
└───────────────┬──────────────┘  └──────────────┬─────────────┘
                └──────────────┬─────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│  LIB  (src/lib)                                              │
│  db.ts (MySQL connection) · dal.ts (who is logged in?)       │
│  session.ts (cookies) · format.ts (dates, labels)            │
└───────────────────────────────┬──────────────────────────────┘
                                ▼
                     MySQL in Docker (helpdesk_db)
```

**Why split it like this?** (NFR-03 Maintainability)
- A page never writes SQL. If you change a table, you only update the services/actions.
- The same query (e.g. `listTickets`) is reused by the admin, technician and staff pages.
- Security checks live in one place (`lib/dal.ts`) instead of being copied everywhere.

---

## 2. Tech stack

| Tool | What it does here |
|---|---|
| **Next.js 16** (App Router) | The web framework. Turns files in `src/app` into pages and runs server code. |
| **React 19** | Builds the UI out of components. |
| **TypeScript** | JavaScript with types, so mistakes are caught before running. |
| **Tailwind CSS 4** | Styling with class names like `rounded-lg bg-white p-5`. |
| **MySQL 8.4** (Docker) | Stores users, tickets, comments, history. |
| **mysql2** | The Node.js library that sends SQL to MySQL. |
| **DBeaver** | A GUI to look at the database. Not part of the app itself. |

There is **no separate backend/API server**. Next.js runs both the UI and the server code. Database code runs only on the server — it never reaches the browser.

---

## 3. Five Next.js ideas you need to know

### 3.1 File-based routing

The folder path inside `src/app` **is** the URL.

| File | URL |
|---|---|
| `src/app/login/page.tsx` | `/login` |
| `src/app/admin/tickets/page.tsx` | `/admin/tickets` |
| `src/app/admin/tickets/[id]/page.tsx` | `/admin/tickets/5`, `/admin/tickets/42`, … |

- `page.tsx` = the page content.
- `layout.tsx` = a wrapper shared by every page in that folder (e.g. the sidebar).
- `loading.tsx` = shown while the page is still loading data.
- `not-found.tsx` = shown when a page calls `notFound()`.
- `[id]` in square brackets = a **dynamic segment**. The page receives it as `params.id`.

### 3.2 Server Components vs Client Components

By default every component is a **Server Component**: it runs on the server, can be `async`, and can query the database directly. The browser only receives the finished HTML.

```tsx
// Server Component (default) — runs on the server
export default async function AdminUsersPage() {
  const users = await listUsers();          // database query, fine here
  return <table>...</table>;
}
```

A file that starts with `"use client"` is a **Client Component**: it runs in the browser and can use interactivity (`useState`, `onClick`, `usePathname`). It **cannot** touch the database.

Only two files in this project are client components:
- [src/components/ui/action-form.tsx](src/components/ui/action-form.tsx) — tracks form state and shows error/success messages
- [src/components/layout/nav-links.tsx](src/components/layout/nav-links.tsx) — needs the current URL to highlight the active menu item

Everything else is server-side. Keep it that way: less JavaScript sent to the browser.

### 3.3 Server Actions

A file that starts with `"use server"` contains **Server Actions**: functions that run on the server but can be called directly from a `<form>`. They replace writing a separate REST API.

```tsx
// src/actions/comments.ts
"use server";
export async function addComment(_prev, formData) { ... INSERT ... }

// In a component:
<ActionForm action={addComment}> <textarea name="body" /> ... </ActionForm>
```

When the user submits, Next.js sends the form data to the server, runs `addComment`, and sends the result back. All files in [src/actions/](src/actions/) are server actions.

### 3.4 Suspense, `loading.tsx` and Cache Components

This project has `cacheComponents: true` in [next.config.ts](next.config.ts). With it on, Next.js tries to **pre-build** pages ahead of time. But our pages depend on **who is logged in** (cookies) and **live database data**, which only exist when a real request arrives.

The rule: anything that reads cookies or the database must sit inside a `<Suspense>` boundary, so Next.js can show a fallback (skeleton) first and stream in the real content.

How this project follows the rule:
- Each role folder has a [loading.tsx](src/app/admin/loading.tsx). Next.js automatically wraps the page in `<Suspense>` with that skeleton as the fallback.
- In [app-shell.tsx](src/components/layout/app-shell.tsx), the user menu (which reads the cookie) is wrapped in its own `<Suspense>`.
- In [lib/db.ts](src/lib/db.ts), every query first calls `await connection()`. This tells Next.js "this needs a real request — don't run it while pre-building."

If you forget this, the dev overlay shows a **"blocking route"** error telling you to wrap something in Suspense.

### 3.5 Proxy (formerly "middleware")

[src/proxy.ts](src/proxy.ts) runs **before every request**. In Next.js 16 this file is called `proxy.ts` (older tutorials call it `middleware.ts`). We use it for fast redirects, for example sending a logged-out user to `/login`. More in [section 9](#9-security-the-four-layers).

---

## 4. Folder structure

```
ticketing-system/
├── FEATURES.md            Requirements (what the system must do)
├── CODE_GUIDE.md          This file (how the code does it)
├── docker-compose.yml     Starts the MySQL container
├── .env                   DB password, session secret (NOT committed to git)
├── .env.example           Template for .env
├── next.config.ts         Next.js settings (cacheComponents on)
├── tsconfig.json          TypeScript settings; "@/..." means "src/..."
└── src/
    ├── proxy.ts           Runs before every request: quick login/role redirects
    ├── app/               PAGES (URLs)
    ├── actions/           SERVER ACTIONS (forms that change data)
    ├── services/          DATABASE READS + business rules
    ├── lib/               LOW-LEVEL HELPERS (db, session, auth, formatting)
    ├── components/        REUSABLE UI PIECES
    └── db/                SQL files (schema + seed data)
```

> **Imports:** `import { query } from "@/lib/db"` — the `@/` is a shortcut for `src/`, configured in `tsconfig.json`. It saves you from writing `../../../lib/db`.

### 4.1 `src/app/` — pages

```
app/
├── layout.tsx                Root HTML (<html>, <body>, fonts) for every page
├── page.tsx                  "/" → redirects to /login
├── globals.css               Tailwind import + base colours
├── not-found.tsx             404 page (outside the role areas)
├── login/
│   ├── page.tsx              Login screen layout + demo accounts box
│   └── login-form.tsx        The email/password form
├── admin/
│   ├── layout.tsx            Wraps admin pages in the sidebar (AppShell)
│   ├── loading.tsx           Skeleton while admin pages load
│   ├── not-found.tsx         404 shown inside the admin sidebar
│   ├── dashboard/page.tsx    Stats, workload, "needs reassignment" box
│   ├── tickets/page.tsx      All tickets + search/filter/pagination
│   ├── tickets/[id]/page.tsx One ticket: assign, priority, close, comments
│   ├── users/page.tsx        User list
│   ├── users/new/page.tsx    Create user form
│   └── users/[id]/page.tsx   Edit / deactivate user
├── technician/               Same pattern: dashboard, tickets, tickets/[id]
└── staff/                    Same pattern + tickets/new (submit form)
```

Notice that the three roles have **separate folders** (`/admin/...`, `/technician/...`, `/staff/...`). This makes it obvious which page belongs to which role and lets the proxy check access just by looking at the URL prefix.

### 4.2 `src/lib/` — helpers

| File | What it does |
|---|---|
| [db.ts](src/lib/db.ts) | Creates the MySQL connection pool. Exports `query()`, `queryOne()`, `execute()`, `transaction()`. **Every** SQL statement goes through here. |
| [session-token.ts](src/lib/session-token.ts) | Creates and verifies the signed cookie value `"5.STAFF.<signature>"`. Pure functions, no Next.js APIs, so `proxy.ts` can use it too. |
| [session.ts](src/lib/session.ts) | `createSession()`, `readSession()`, `deleteSession()` — set/read/delete the cookie using Next.js `cookies()`. |
| [dal.ts](src/lib/dal.ts) | **Data Access Layer.** `getCurrentUser()`, `requireRole()` (for pages), `authorize()` (for actions). The main security gate. |
| [action-state.ts](src/lib/action-state.ts) | The `{ error?, success? }` type returned by actions, `ActionError`, and the `runAction()` helper. |
| [format.ts](src/lib/format.ts) | `ticketCode(3)` → `"TKT-0003"`, `label("IN_PROGRESS")` → `"In Progress"`, date formatting. |
| [search-params.ts](src/lib/search-params.ts) | Reads `?q=&status=&page=` from the URL into a typed filters object. |

### 4.3 `src/services/` — reading data and business rules

| File | What it does |
|---|---|
| [ticket-workflow.ts](src/services/ticket-workflow.ts) | Lists of statuses/categories/priorities and `canTransition()` — **the** rule for which status changes are allowed and by whom. |
| [tickets.ts](src/services/tickets.ts) | All ticket SELECT queries: `listTickets`, `getTicketForUser`, `getTimeline`, `countByStatus`, `technicianWorkload`, … |
| [users.ts](src/services/users.ts) | `listUsers`, `getUser`, and the list of roles. |
| [ticket-history.ts](src/services/ticket-history.ts) | `recordHistory()` — inserts one row into `ticket_history`. |

### 4.4 `src/actions/` — changing data

| File | Actions | Who may call it |
|---|---|---|
| [auth.ts](src/actions/auth.ts) | `login`, `logout` | anyone |
| [tickets.ts](src/actions/tickets.ts) | `createTicket` | Staff |
| | `assignTicket`, `closeTicket` | Admin |
| | `startWork`, `resolveTicket` | Technician (assigned only) |
| | `updatePriority` | Admin, or assigned Technician |
| [comments.ts](src/actions/comments.ts) | `addComment` | Admin (any), Technician (assigned), Staff (own) |
| [users.ts](src/actions/users.ts) | `createUser`, `updateUser` | Admin |

### 4.5 `src/components/` — UI pieces

```
components/
├── layout/
│   ├── app-shell.tsx      Sidebar + main area + user menu (used by every role layout)
│   ├── nav-items.tsx      Menu items per role + small SVG icons
│   └── nav-links.tsx      (client) Highlights the current menu item
├── tickets/
│   ├── ticket-table.tsx   List of tickets (table on desktop, cards on mobile)
│   ├── ticket-filters.tsx Search box + status/priority/category dropdowns
│   ├── ticket-view.tsx    Full ticket page layout (shared by all 3 roles)
│   ├── ticket-details.tsx Header, description, resolution, details box
│   ├── ticket-actions.tsx Admin panel and Technician panel (buttons/forms)
│   └── timeline.tsx       Activity list (comments + history) + comment box
├── users/
│   └── user-form.tsx      Create/edit user form (same component for both)
└── ui/
    ├── styles.ts          Shared Tailwind class strings (inputs, buttons, cards)
    ├── action-form.tsx    (client) Form wrapper for server actions + SubmitButton
    ├── badges.tsx         Coloured Status / Priority badges
    ├── stat-card.tsx      Dashboard number cards
    ├── page-header.tsx    Page title + description + optional button
    ├── pagination.tsx     Previous / Next links that keep filters
    ├── page-skeleton.tsx  Grey placeholder shown while loading
    └── not-found-message.tsx  404 content
```

### 4.6 `src/db/`

| File | What it does |
|---|---|
| [schema.sql](src/db/schema.sql) | Drops and recreates the 4 tables. **Wipes all data.** |
| [seed.sql](src/db/seed.sql) | Empties the tables and inserts sample users, tickets, comments, history. |

---

## 5. The database

### 5.1 Tables and relationships

```
users ─────────────┐
 id (PK)           │ created_by ─┐
 name, email       │ assigned_to ┤
 password_hash     │             ▼
 role              │          tickets ──────────────┬──────────────────┐
 is_active         │           id (PK)              │                  │
                   │           title, description   ▼                  ▼
                   │           category, priority  ticket_comments   ticket_history
                   │           status, resolution   ticket_id (FK)    ticket_id (FK)
                   │           created_at, ...      author_id (FK)    actor_id (FK)
                   │                                body              field, old_value,
                   └──────────────────────────────► (author/actor point back to users)  new_value
```

- **PK** = primary key (unique ID). **FK** = foreign key (points to another table's ID).
- A foreign key means MySQL **refuses** bad data. Example: you can't insert a comment for ticket 999 if ticket 999 doesn't exist. That's what error `1452` meant when the seed was run out of order (NFR-02 Data integrity).
- This is also why tables must be created in order: `users` → `tickets` → `ticket_comments` / `ticket_history` (error `1824` happened when that order was broken).

### 5.2 Enums

Columns like `status ENUM('OPEN','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED')` only accept those exact values. The same lists exist in TypeScript in [ticket-workflow.ts](src/services/ticket-workflow.ts), so the code and database agree. The UI shows friendly labels using `label()` from [format.ts](src/lib/format.ts).

### 5.3 How `ticket_history` works

Every status, priority or assignment change adds one row:

| ticket_id | actor_id | field | old_value | new_value |
|---|---|---|---|---|
| 7 | 1 (admin) | ASSIGNED_TO | 4 | 3 |
| 7 | 1 (admin) | STATUS | IN_PROGRESS | ASSIGNED |

For `ASSIGNED_TO`, the values are **user IDs**. The timeline query in `getTimeline()` joins them back to names, so the UI can say *"Aina Admin reassigned the ticket from Ravi Kumar to Mei Ling Tan"*.

---

## 6. Walkthrough 1 — Logging in

```
Browser                      Server
───────                      ──────
1. Fill email + password
2. Submit form  ───────────► 3. actions/auth.ts → login()
                                 SELECT user by email
                                 compare password
                                 check is_active
                             4. lib/session.ts → createSession()
                                 sets cookie "session=1.ADMIN.<signature>"
                             5. redirect("/admin/dashboard")
6. Browser follows redirect ─► 7. proxy.ts checks cookie → OK
                             8. Page renders the dashboard
```

### Key code: [src/actions/auth.ts](src/actions/auth.ts)

```ts
const user = await queryOne(..."SELECT id, role, password_hash, is_active FROM users WHERE email = ?", [email]);
if (!user || user.password_hash !== password) return { error: "Invalid email or password." };
if (!user.is_active) return { error: "This account has been deactivated..." };

await createSession({ userId: user.id, role: user.role });
redirect(dashboardPath(user.role));
```

- `?` is a **placeholder**. mysql2 safely escapes the value, which prevents **SQL injection**. Never build SQL by gluing strings with user input like `"... WHERE email = '" + email + "'"`.
- The error message is the same whether the email or the password is wrong, so attackers can't find out which emails exist.

### How the cookie is protected: [src/lib/session-token.ts](src/lib/session-token.ts)

The cookie looks like `1.ADMIN.k3Jd9...`. The last part is an **HMAC signature**: a hash of `"1.ADMIN"` made with `SESSION_SECRET` from `.env`.

If someone edits their cookie to `1.ADMIN` while really being staff, the signature no longer matches and `decodeSession()` returns `null`. Without knowing the secret, they cannot produce a valid signature.

The cookie is also `httpOnly`, which means JavaScript in the browser can't read it.

### Logging out

`logout()` deletes the cookie and redirects to `/login`. The button is a tiny `<form action={logout}>` in [app-shell.tsx](src/components/layout/app-shell.tsx).

---

## 7. Walkthrough 2 — Opening a page

Let's follow `GET /staff/tickets?status=OPEN`.

**Step 1 — [proxy.ts](src/proxy.ts)** reads the cookie. If there's no valid cookie it redirects to `/login`. If the user is not STAFF it redirects them to their own dashboard.

**Step 2 — [staff/layout.tsx](src/app/staff/layout.tsx)** wraps the page in `<AppShell role="STAFF">` (sidebar with the staff menu).

**Step 3 — [staff/loading.tsx](src/app/staff/loading.tsx)** shows the grey skeleton immediately while the page loads.

**Step 4 — [staff/tickets/page.tsx](src/app/staff/tickets/page.tsx)** runs on the server:

```tsx
export default async function StaffTicketsPage({ searchParams }: PageProps<"/staff/tickets">) {
  const user = await requireRole("STAFF");                       // (a) who is this? allowed?
  const filters = parseTicketFilters(await searchParams);         // (b) { status: "OPEN", page: 1 }
  const { tickets, total, page, pageCount } = await listTickets(user, filters);  // (c) query
  return (                                                        // (d) render
    <>
      <PageHeader title="My Tickets" ... />
      <TicketFilters ... />
      <TicketTable tickets={tickets} ... />
      <Pagination ... />
    </>
  );
}
```

**(a) `requireRole`** in [dal.ts](src/lib/dal.ts) reads the cookie, loads the user from the database, and checks they are still active and have the right role. Otherwise it redirects.

**(c) `listTickets`** in [services/tickets.ts](src/services/tickets.ts) builds the SQL. The important part is `scopeFor()`:

```ts
function scopeFor(user) {
  if (user.role === "TECHNICIAN") return { sql: "t.assigned_to = ?", params: [user.id] };
  if (user.role === "STAFF")      return { sql: "t.created_by = ?",  params: [user.id] };
  return { sql: "1 = 1", params: [] };   // admin: no restriction
}
```

Every ticket query adds this condition. A staff member **physically cannot** get another person's ticket from the database, even if they type its URL (FR-05). The same function is used by `getTicketForUser`, so opening `/staff/tickets/2` for someone else's ticket returns `null` and the page calls `notFound()`.

`listTickets` also uses `LIMIT 10 OFFSET ...` so only one page of tickets is loaded at a time (NFR-05 Performance).

**Step 5 — Filters and pagination use the URL.** [ticket-filters.tsx](src/components/tickets/ticket-filters.tsx) is a normal HTML form with `method="GET"`. Submitting it changes the URL to `?status=OPEN&q=wifi`, which reloads the page with new `searchParams`. No JavaScript needed, and filtered views can be bookmarked.

---

## 8. Walkthrough 3 — Changing data (assigning a ticket)

The admin picks a technician and clicks **Assign** on `/admin/tickets/9`.

### 8.1 The form — [ticket-actions.tsx](src/components/tickets/ticket-actions.tsx)

```tsx
<ActionForm action={assignTicket}>
  <input type="hidden" name="ticketId" value={ticket.id} />
  <select name="technicianId">...</select>
  <SubmitButton>Assign</SubmitButton>
</ActionForm>
```

### 8.2 The form wrapper — [action-form.tsx](src/components/ui/action-form.tsx) (client)

- `useActionState(action, null)` calls the server action and stores what it returns (`{ error }` or `{ success }`).
- It shows the red error or green success message below the form.
- While waiting, `SubmitButton` is disabled and shows "Saving...".
- It submits through `onSubmit` instead of the normal `action` prop. Why? React 19 automatically **clears all fields** after a form action, even when there's an error. Then the user would have to retype everything. Here, the fields are only cleared on **success**.

### 8.3 The action — [actions/tickets.ts](src/actions/tickets.ts)

Slightly simplified version of the real code:

```ts
export async function assignTicket(_prev, formData) {
  return runAction(async () => {
    const user = await authorize("ADMIN");                       // 1. who? allowed?
    const ticketId = idField(formData, "ticketId");              // 2. read + validate input
    const technicianId = idField(formData, "technicianId");

    await transaction(async (conn) => {                          // 3. all-or-nothing
      const ticket = await lockTicket(conn, ticketId);           // 4. SELECT ... FOR UPDATE
      if (!["OPEN","ASSIGNED","IN_PROGRESS"].includes(ticket.status))
        throw new ActionError("A closed ticket cannot be reassigned.");   // 5. business rules
      ...check technician is active...
      await conn.query("UPDATE tickets SET assigned_to = ?, status = 'ASSIGNED' WHERE id = ?", ...);
      await recordHistory(conn, ticketId, user.id, "ASSIGNED_TO", ticket.assigned_to, technicianId);  // 6. audit
      if (ticket.status !== "ASSIGNED")
        await recordHistory(conn, ticketId, user.id, "STATUS", ticket.status, "ASSIGNED");
    });
    refresh();                                                    // 7. re-render page
    return "Technician assigned.";                                // 8. success message
  });
}
```

What each step teaches:

1. **Never trust the browser.** Even though only admins see this button, the action checks the role again. Someone could send the request manually.
2. **Validate input.** `idField()` makes sure the value is a positive whole number.
3. **Transaction.** The UPDATE and the history INSERTs either **all** succeed or **all** get undone (`rollback`). You never end up with a changed ticket but no history row.
4. **`FOR UPDATE` row lock.** If two admins click Assign at the same moment, the second waits until the first finishes, so they don't overwrite each other based on stale data.
5. **Business rules** throw `ActionError`. `runAction()` catches it and returns `{ error: message }` to the form. Any *other* error (e.g. database down) is a real bug and is not hidden.
6. **History** for FR-12 / NFR-08.
7. **`refresh()`** tells Next.js to re-render the current page with fresh data, so the new status badge and timeline entry appear.
8. The returned string becomes the green message.

Every action in the project follows this same 8-step pattern. Once you understand this one, you understand all of them.

---

## 9. Security: the four layers

| Layer | File | What it checks | Why it's not enough alone |
|---|---|---|---|
| 1. **Proxy** | [proxy.ts](src/proxy.ts) | Valid signed cookie? Role matches URL prefix (`/admin`, `/staff`…)? | Only reads the cookie; doesn't know if the user was deactivated since. |
| 2. **Pages** | `requireRole()` in [dal.ts](src/lib/dal.ts) | Loads user from DB: exists, active, correct role. | Only protects pages, not form submissions. |
| 3. **Actions** | `authorize()` in [dal.ts](src/lib/dal.ts) + checks inside each action | Same as above, plus "is this ticket assigned to *you*?" | — |
| 4. **Queries** | `scopeFor()` in [services/tickets.ts](src/services/tickets.ts) | SQL itself only returns rows you may see. | — |

The idea is **defence in depth**: if one layer has a bug, the next one still blocks the request. The Next.js docs specifically warn that the proxy alone must never be your only protection.

Also:
- **SQL injection** — prevented by always using `?` placeholders.
- **Deactivated users** — blocked at login and by `getCurrentUser()` on every request, even if they still have an old cookie.
- **Self-lockout** — `updateUser` stops an admin from deactivating themselves or removing their own admin role.

---

## 10. The ticket workflow rules

All allowed status changes live in **one table** in [ticket-workflow.ts](src/services/ticket-workflow.ts):

```ts
const TRANSITIONS = {
  OPEN:        [{ to: "ASSIGNED",    role: "ADMIN" }],
  ASSIGNED:    [{ to: "IN_PROGRESS", role: "TECHNICIAN" }, { to: "ASSIGNED", role: "ADMIN" }],
  IN_PROGRESS: [{ to: "RESOLVED",    role: "TECHNICIAN" }, { to: "ASSIGNED", role: "ADMIN" }],
  RESOLVED:    [{ to: "CLOSED",      role: "ADMIN" }],
  CLOSED:      [],
};

canTransition("IN_PROGRESS", "RESOLVED", "TECHNICIAN")  // true
canTransition("OPEN", "CLOSED", "ADMIN")                // false
```

This matches section 5 of [FEATURES.md](FEATURES.md). If the rules change (e.g. you allow reopening), you edit this table first.

The UI follows the same rules: [ticket-actions.tsx](src/components/tickets/ticket-actions.tsx) only shows **Start work** when the status is `ASSIGNED`, **Mark as resolved** when `IN_PROGRESS`, and **Close ticket** when `RESOLVED`. The server still checks with `canTransition()` in case someone bypasses the UI.

---

## 11. UI components

### 11.1 How a ticket page is assembled

All three roles use [TicketView](src/components/tickets/ticket-view.tsx). Only the **actions panel** differs:

```tsx
// admin/tickets/[id]/page.tsx
<TicketView ticket={ticket} timeline={timeline} canComment
            actions={<AdminTicketActions ticket={ticket} technicians={technicians} />} />

// technician/tickets/[id]/page.tsx
<TicketView ... actions={<TechnicianTicketActions ticket={ticket} />} />

// staff/tickets/[id]/page.tsx
<TicketView ... />          // no actions panel, staff can only comment
```

```
┌──────────────────────────────── TicketHeader ────────────────────────────────┐
│ ← back   TKT-0011  Keyboard not typing                    [High] [Closed]   │
├──────────────────────────────────────────────┬───────────────────────────────┤
│ TicketDescription (description + resolution) │ actions (role-specific panel) │
│ Timeline (activity + comment form)           │ TicketInfo (details list)     │
└──────────────────────────────────────────────┴───────────────────────────────┘
```

This is **composition**: build big things from small pieces and pass pieces in as props.

### 11.2 Styling

- Classes like `rounded-xl border bg-white p-5` are **Tailwind**. Each class sets one CSS property.
- Repeated class strings live in [styles.ts](src/components/ui/styles.ts) (`inputClass`, `buttonClass.primary`, `cardClass`) so all forms and buttons look the same.
- Prefixes like `sm:`, `md:`, `lg:` mean "from this screen width upward". Example: `grid-cols-2 lg:grid-cols-4` = 2 columns on phones, 4 on large screens (NFR-04).
- [ticket-table.tsx](src/components/tickets/ticket-table.tsx) renders a `<table>` on desktop (`hidden md:table`) and a card list on mobile (`md:hidden`).

### 11.3 Sidebar

[app-shell.tsx](src/components/layout/app-shell.tsx) is a fixed sidebar on large screens (`lg:fixed lg:w-64`) and a top bar on phones. The menu items per role are defined in [nav-items.tsx](src/components/layout/nav-items.tsx) — to add a menu link, add one line there.

---

## 12. Running and resetting the project

### First time / every day

```bash
docker compose up -d       # start MySQL (if not running)
npm run dev                # start Next.js at http://localhost:3000
```

Log in with any seed account. Password for all: `Password123!`

| Role | Email |
|---|---|
| Admin | admin@helpdesk.local |
| Technician | farid@helpdesk.local, meiling@helpdesk.local |
| Technician (deactivated) | ravi@helpdesk.local |
| Staff | nurul@helpdesk.local, daniel@helpdesk.local, siti@helpdesk.local, arjun@helpdesk.local |

### Reset the database

```bash
docker exec -i helpdesk-mysql mysql -uhelpdesk_user -phelpdesk_password < src/db/schema.sql
docker exec -i helpdesk-mysql mysql -uhelpdesk_user -phelpdesk_password < src/db/seed.sql
```

The first line recreates empty tables; the second fills them. In DBeaver, use **Alt+X** (Execute Script), never Ctrl+Enter (runs only one statement).

### Check your code

```bash
npx tsc --noEmit     # type errors
npm run lint         # code style problems
npm run build        # full production build (also checks Suspense rules)
```

### Environment variables (`.env`)

| Variable | Used by | Meaning |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | [db.ts](src/lib/db.ts) | MySQL connection (matches `docker-compose.yml`) |
| `DB_TIMEZONE` | [db.ts](src/lib/db.ts) | Time zone for `NOW()` (`+08:00` = Malaysia) |
| `SESSION_SECRET` | [session-token.ts](src/lib/session-token.ts) | Key that signs login cookies. Change it in production. |

---

## 13. Exercise: add a feature yourself

A good way to learn is to add something small. Try **"Staff can reopen a resolved ticket"** (currently out of scope). Touch the layers in this order:

1. **Rules** — in [ticket-workflow.ts](src/services/ticket-workflow.ts), add `{ to: "IN_PROGRESS", role: "STAFF" }` to `RESOLVED`.
2. **Action** — in [actions/tickets.ts](src/actions/tickets.ts), copy `startWork` into `reopenTicket`:
   - `authorize("STAFF")`
   - check `ticket.created_by === user.id` (you'll need to add `created_by` to `lockTicket`'s SELECT)
   - `requireTransition(ticket, "IN_PROGRESS", user)`
   - UPDATE status, clear `resolved_at`, `recordHistory(...)`
3. **UI** — in [staff/tickets/[id]/page.tsx](src/app/staff/tickets/[id]/page.tsx), pass an `actions` panel with an `<ActionForm action={reopenTicket}>` shown only when `ticket.status === "RESOLVED"`.
4. **Docs** — update FEATURES.md section 5.
5. **Test** — log in as `daniel@helpdesk.local`, open TKT-0002 (Resolved), click Reopen, and check the timeline.

Other ideas: add a "Department" field to users, show a count badge on the menu, or add password hashing (see below).

---

## 14. Known limitations

These were deliberate choices to keep version 1 simple:

| Limitation | Where | How to fix later |
|---|---|---|
| Passwords stored as **plain text** | `users.password_hash`, [auth.ts](src/actions/auth.ts), [users.ts](src/actions/users.ts) | Install `bcryptjs`; `hash()` when creating/updating, `compare()` at login; re-run seed with hashes. Required by NFR-01 before real use. |
| Session can't be revoked early | [session-token.ts](src/lib/session-token.ts) | Cookie lasts 7 days. Deactivating a user still blocks them (checked on every request), but a stolen cookie works until it expires. A `sessions` table would allow "log out everywhere". |
| No reopening of tickets | workflow | See the exercise above. |
| No attachments, email notifications, SLAs | — | Listed as out of scope in FEATURES.md section 7. |
| 404 for forbidden tickets returns HTTP 200 | streaming pages | The page *shows* "Page not found" correctly; the status code is 200 because the page started streaming before `notFound()` ran. Fine for this app. |

---

## 15. Glossary

| Term | Meaning |
|---|---|
| **App Router** | Next.js system where folders in `app/` become URLs. |
| **Server Component** | Component that runs only on the server; can be `async` and query the DB. |
| **Client Component** | Component marked `"use client"`; runs in the browser; handles interactivity. |
| **Server Action** | Function marked `"use server"` that a form can call directly. |
| **Suspense** | React feature that shows a fallback while something is loading. |
| **Proxy** | Code that runs before each request (`proxy.ts`). Was called middleware before Next.js 16. |
| **DAL** | Data Access Layer — central place that checks who the user is before data is accessed. |
| **Transaction** | Group of SQL statements that succeed or fail together. |
| **Foreign key** | Column that must match an ID in another table. |
| **Placeholder (`?`)** | Safe way to put user input into SQL; prevents SQL injection. |
| **HMAC** | A signature made with a secret key; proves the cookie wasn't edited. |
| **Seed data** | Sample data for development and demos. |
| **Enum** | Column/type that only allows a fixed list of values. |
| **Props** | Inputs passed to a component, like function arguments. |
