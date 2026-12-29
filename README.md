# EngageTrack 2.0

A full-stack web application designed to help lecturers manage student projects and groups while monitoring student engagement.

**Live Demo:** [EngageTrack 2.0](https://engagetrack2-0-t9zr.onrender.com/)

*Host with Render and TiDB Cloud for MySQL database*

## Tech Stack
- **Frontend:** React, TypeScript, Vite, React Router
- **Backend:** Node.js, TypeScript, Express 5, Zod
- **Database:** MySQL 8, Prisma 7, TiDB Cloud
- **Testing:** Vitest, Supertest, k6

## Key Features
- **Role-based access** for lecturers and students.
- **Project management:** Create, edit, search and manage student projects.
- **Group management:** Create groups and manage group members.
- **Search and filtering:** Find projects and filter by project period.
- **Student engagement tracking:** Monitor student participation and engagement.
- **Authentication and account management.**
- **Automated testing:** API testing and load testing.

## Project Structure
- `client/` – React frontend.
- `server/` – Express API, organised into modular slices.
- `server/prisma/` – Database schema, migrations and seed data.
- `server/tests/` – Automated tests.
- `server/load-tests/` – k6 load-testing scripts.

*Run locally with **Node.js 24** and **MySQL 8**.*

## Demo Accounts (Seed Users)
The database includes seeded demo accounts for testing different user roles.

**Demo Password:** `Password123!`

| Email | Name | Role |
|---|---|---|
| lecturer@example.test | Dr Demo Lecturer | Lecturer |
| Joes.brown@example.test | Joes Brown | Student |
| james.carter@example.test | James Carter | Student |
| alice.taylor@example.test | Alice Taylor | Student |
| leo.wilson@example.test | Leo Wilson | Student |
| hannah.jones@example.test | Hannah Jones | Student |

**Quick Demo Login:** When `DEMO_LOGIN=true`, users can login to the system through a demo login without a password. This feature is for development and testing only.
