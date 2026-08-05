# Support CRM System

A modern Full-Stack Customer Support CRM application developed as part of a Full-Stack Developer assignment.

The application allows support teams to manage customer support tickets, update ticket statuses, search tickets, filter records, add internal notes, and monitor ticket statistics through an interactive dashboard.

---

# Features

- Create Support Tickets
- View All Tickets
- Search Tickets
- Filter Tickets by Status and Category
- View Ticket Details
- Update Ticket Status
- Add Internal Notes
- Dashboard Statistics
- Responsive User Interface

---

# Tech Stack

## Frontend

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS

## Backend

- Node.js
- Express.js

## Database

- JSON File Database (`crm_database.json`)

---

# Project Structure

```
support-crm-system/

├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── context/
│   ├── App.tsx
│   └── main.tsx
│
├── server/
│   └── db.ts
│
├── server.ts
├── crm_database.json
└── package.json
```

---

# API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | /api/tickets | Get all tickets |
| GET | /api/tickets/stats | Dashboard statistics |
| GET | /api/tickets/:ticket_id | Get ticket details |
| POST | /api/tickets | Create ticket |
| PUT | /api/tickets/:ticket_id | Update ticket |
| POST | /api/tickets/:ticket_id/notes | Add note |

---

# Installation

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Start the application

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

# Future Improvements

- SQLite Database
- Authentication
- User Roles
- Email Notifications
- File Attachments

---

# Author

Pranay Surti