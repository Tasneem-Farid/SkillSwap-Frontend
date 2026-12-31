# SkillSwap – Skill Exchange Platform

SkillSwap is a web-based platform that helps people learn from one another through **mutual, non-monetary skill exchange**. Users can share skills they can teach, discover skills they want to learn, and request an exchange with another user. The platform is designed around reciprocal learning rather than paid courses or transactions.

## Live Demo

- **Frontend:** https://skillswap-frontend-ob4m.onrender.com
- **Backend API:** https://skillswap-backend-y7if.onrender.com

## Repositories

- **Frontend:** https://github.com/Tasneem-Farid/SkillSwap-Frontend
- **Backend:** https://github.com/Tasneem-Farid/SkillSwap-backend

## Main Features

- **Authentication:** user registration, login, and logout using Laravel Sanctum tokens.
- **User profiles:** update profile information and specify skills the user wants to learn.
- **Skill management:** browse, add, edit, and delete offered skills.
- **Skill discovery:** explore skills shared by other users.
- **Reciprocal exchange requests:** send an exchange request by selecting the skill to learn and the skill offered in return; request owners can accept or reject requests.
- **Notifications:** view notifications, mark individual notifications or all notifications as read, and delete notifications.
- **Messaging:** exchange messages within an accepted skill-exchange request.
- **Attachments:** download files attached to messages.
- **Reporting and moderation:** report skills and allow administrators to review and remove reported skills.
- **Admin dashboard:** access administrative dashboard and report-management endpoints.
- **Skill-search assistant:** send a skill-search query to the backend assistant endpoint.

## Technology Stack

### Frontend

- Vue 3
- Vite
- Vue Router
- Pinia
- Axios
- Tailwind CSS
- JavaScript

### Backend

- PHP 8.3+
- Laravel 13
- Laravel Sanctum
- MySQL (or another database supported by the configured Laravel connection)

## Project Structure

The project is maintained in two separate repositories:

```text
SkillSwap/
├── SkillSwap-Frontend/   # Vue application
└── SkillSwap-backend/    # Laravel API
```

The frontend contains the application views, reusable components, router, Pinia stores, and API integration. The backend provides the REST API, authentication, business logic, database migrations, and file-download endpoints.

## Getting Started

### Prerequisites

Install the following before running the project locally:

- Node.js version `^22.18.0` or `>=24.12.0`
- npm
- PHP 8.3 or later
- Composer
- MySQL or another database supported by Laravel

### 1. Set Up the Backend

Clone the backend repository and enter its directory:

```bash
git clone https://github.com/Tasneem-Farid/SkillSwap-backend.git
cd SkillSwap-backend
```

Install PHP dependencies:

```bash
composer install
```

Create the environment file:

```bash
cp .env.example .env
```

On Windows Command Prompt, you can use:

```bat
copy .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

Configure your database connection in `.env` (database name, host, port, username, and password), then run the migrations:

```bash
php artisan migrate
```

Create the public storage link:

```bash
php artisan storage:link
```

Start the Laravel development server:

```bash
php artisan serve
```

By default, the API will be available at `http://localhost:8000/api`.

### 2. Set Up the Frontend

In a separate terminal, clone the frontend repository:

```bash
git clone https://github.com/Tasneem-Farid/SkillSwap-Frontend.git
cd SkillSwap-Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend root and set the backend API URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Start the development server:

```bash
npm run dev
```

Vite will print the local development URL in the terminal.

### 3. Build for Production

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## API Overview

The backend exposes the following main API areas. Protected endpoints require a valid Laravel Sanctum bearer token.

| Area | Main endpoints | Purpose |
|---|---|---|
| Authentication | `POST /api/register`, `POST /api/login`, `POST /api/logout` | Register, log in, and log out |
| Current user and profile | `GET /api/user`, `POST /api/profile` | Retrieve the authenticated user and update profile details |
| Skills | `GET /api/skills`, `POST /api/skills`, `GET /api/skills/{skill}`, `PUT/PATCH /api/skills/{skill}`, `DELETE /api/skills/{skill}` | Browse and manage skills |
| Exchange requests | `GET /api/exchange-requests`, `POST /api/exchange-requests`, `PATCH /api/exchange-requests/{exchangeRequest}/status` | Create and manage exchange requests |
| Notifications | `/api/notifications` | List, read, and delete notifications |
| Messages | `GET/POST /api/exchange-requests/{exchangeRequest}/messages` | Read and send exchange messages |
| Attachments | `GET /api/attachments/{attachment}/download` | Download message attachments |
| Reports | `POST /api/reports` | Report a skill |
| Administration | `/api/admin/dashboard`, `/api/admin/reports` | Administrative dashboard and report moderation |
| Skill-search assistant | `POST /api/chatbot/search` | Submit a skill-search query |

The registration and login endpoints are public. Other endpoints are protected according to the authentication and authorization middleware configured by the backend.

## Database

The application uses Laravel migrations to manage its database schema. The main application tables include:

- `users`
- `skills`
- `exchange_requests`
- `notifications`
- `messages`
- `attachments`
- `reports`

Laravel also uses supporting tables for framework features such as migrations, sessions, cache, queues, and personal access tokens.

To apply database migrations in a local environment, run:

```bash
php artisan migrate
```

## Deployment

The live application is deployed on Render.

### Frontend Static Site

Typical Render settings for the frontend:

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
- **Environment variable:** `VITE_API_BASE_URL=https://skillswap-backend-y7if.onrender.com/api`

For a Vue Router history-mode single-page application, configure a Render rewrite rule so that routes that are not static files are served through `/index.html`.

### Backend Web Service

Deploy the Laravel backend as a web service and configure its production environment variables in the hosting dashboard. Set the database connection to the production database and configure the application URL, application key, storage, and other required Laravel settings for the deployment environment.

Do not put backend secrets in the frontend environment. Only the public API base URL belongs in `VITE_API_BASE_URL`.

## Security Notes

- Never commit `.env` files, database credentials, API tokens, or secret registration codes to Git.
- Configure `APP_DEBUG=false` in production.
- Keep the administrator registration secret in the backend environment as `ADMIN_SECRET_CODE`; never expose it in frontend code or public documentation.
- Do not use demonstration or hard-coded administrator credentials in a production environment. Replace any demo credentials and rotate them if they have been used.
- Review and remove temporary diagnostic routes before production releases.
- Apply appropriate access controls to administrative endpoints and uploaded files.

## Important Project Principle

SkillSwap is based on **skill-for-skill exchange**. It does not use payments or monetary transactions. An exchange is intended to be reciprocal: a user offers a skill in return for learning another skill.

## License

No license has been specified for this project yet. All rights are reserved by the repository owner unless a license is added to the repository.
