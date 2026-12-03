# EventHive API

A RESTful backend API for an event management and ticket booking platform. EventHive allows users to discover events, create events, reserve tickets, and manage their bookings through role-based access control.

Built with Node.js, Express.js, TypeScript, and PostgreSQL.

## 🚀 Live API

- **Live URL:** https://event-hive-eight-woad.vercel.app/

---

## 🛠️ Technology Stack

- Node.js (LTS)
- TypeScript
- Express.js 5
- PostgreSQL

## ✨ Key Features

- User registration and login with JWT authentication.
- Role-based access control (Attendee and Organizer).
- Create, read, update, and delete events.
- Book event tickets with automatic price calculation.
- Real-time available seat management.
- View personal booking history.
- Ownership-based authorization.
- Centralized error handling.
- SQL injection prevention using parameterized queries.
- PostgreSQL transactions for reliable booking operations.

---

## 📁 Project Structure

```text
eventhive-api/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.repository.ts
│   │   ├── event/
│   │   │   ├── event.route.ts
│   │   │   ├── event.controller.ts
│   │   │   ├── event.service.ts
│   │   │   └── event.repository.ts
│   │   └── booking/
│   │       ├── booking.route.ts
│   │       ├── booking.controller.ts
│   │       ├── booking.service.ts
│   │       └── booking.repository.ts
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js 22.x or 24.x
- npm
- PostgreSQL
- Neon DB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mahemel/eventHive
```

### 2. Navigate to the project directory

```bash
cd eventHive
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5100
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET_KEY="your_super_secret_jwt_key"
NODE_ENV=development
```

See `.env.example` for the required environment variable structure.

### 5. Run the development server

```bash
npm run dev
```

### 6. Build for production

```bash
npm run build
```

### 7. Start the production server

```bash
npm start
```

The API will be available at:

```text
http://localhost:5100
```

---

# 🌐 API Documentation

## Base URL

```text
Production:  https://event-hive-eight-woad.vercel.app
```

## 1. Authentication Module

### 1.1 Register User

**POST** `/api/v1/auth/signup`

Access: Public

Request Body:

```json
{
    "name": "John Doe",
    "email": "johndoe@eventhive.com",
    "password": "securePassword123456",
    "role": "organizer"
}
```

Note: The `role` field is optional and defaults to `attendee`.

### 1.2 Login User

**POST** `/api/v1/auth/login`

Access: Public

Request Body:

```json
{
    "email": "johndoe@eventhive.com",
    "password": "securePassword123456"
}
```

## 2. Events Module

### 2.1 Create Event

**POST** `/api/v1/events`

Access: Organizer only (Protected)

````

Request Body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
````

### 2.2 Get All Events

**GET** `/api/v1/events`

Access: Public

### 2.3 Get Single Event

**GET** `/api/v1/events/:id`

Access: Public

Example:

```http
GET /api/v1/events/1
```

### 2.4 Update Event

**PATCH** `/api/v1/events/:id`

Access: Event owner (Organizer only)

````

Request Body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
````

Updatable fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

### 2.5 Delete Event

**DELETE** `/api/v1/events/:id`

Access: Event owner (Organizer only)

## 3. Bookings Module

### 3.1 Book Event Tickets

**POST** `/api/v1/bookings`

Access: Authenticated users (Attendee and Organizer)

Request Body:

```json
{
    "event_id": 1,
    "tickets_booked": 2
}
```

### 3.2 Get User Bookings

**GET** `/api/v1/bookings`

Access: Any authenticated user.

### 3.3 Cancel Booking

**PATCH** `/api/v1/bookings/:id/cancel`

Access: Booking owner (Authenticated user)
