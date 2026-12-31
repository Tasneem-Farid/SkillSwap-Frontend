# SkillSwap -- Frontend

SkillSwap is a web application for **mutual, non-monetary skill
exchange**. Users can share skills they are able to teach, discover
skills they want to learn, and arrange reciprocal exchanges with other
users. The platform focuses on collaborative learning rather than paid
courses or transactions.

## Live Demo

-   **Frontend:** https://skillswap-frontend-ob4m.onrender.com

## Frontend Repository

-   **GitHub:** https://github.com/Tasneem-Farid/SkillSwap-Frontend

## Features

-   **Authentication:** user registration, login, and logout.
-   **User profiles:** view and update profile information and learning
    interests.
-   **Skill management:** add, browse, edit, and delete skills.
-   **Skill discovery:** explore skills offered by other users.
-   **Reciprocal exchange requests:** request to learn another user's
    skill while offering a skill in return; manage incoming requests.
-   **Notifications:** view notifications and manage their read status.
-   **Messaging:** communicate with another user within an exchange.
-   **Message attachments:** access files shared in conversations.
-   **Skill reporting:** report inappropriate or inaccurate skill
    listings.
-   **Admin interface:** access administrative views for dashboard and
    report moderation.
-   **Skill-search assistant:** use the assistant interface to search
    for relevant skills.

## Technology Stack

-   **Vue 3** -- user interface framework
-   **Vite** -- development server and build tool
-   **Vue Router** -- client-side routing
-   **Pinia** -- state management
-   **Axios** -- HTTP client for API communication
-   **Tailwind CSS** -- styling
-   **JavaScript**

## Project Structure

The frontend source code is organized into application views, reusable
components, routing, state stores, and API utilities.

``` text
src/
├── api/           # API client and mock API helpers
├── components/    # Reusable UI components
├── router/        # Application routes and navigation guards
├── stores/        # Pinia state stores
└── views/         # Application pages
```

## Getting Started

### Prerequisites

-   Node.js `^22.18.0` or `>=24.12.0`
-   npm

### Installation

Clone the frontend repository:

``` bash
git clone https://github.com/Tasneem-Farid/SkillSwap-Frontend.git
cd SkillSwap-Frontend
```

Install dependencies:

``` bash
npm install
```

### Configure the API URL

The frontend communicates with an external backend API through Axios.
Set the API base URL using the `VITE_API_BASE_URL` environment variable
in a `.env` file at the project root:

``` env
VITE_API_BASE_URL=https://skillswap-backend-y7if.onrender.com/api
```

For local development, set this variable to the URL of the API running
in your local environment. If the variable is not set, the Axios client
uses its configured local development fallback.

The frontend also includes local mock API helpers for development and
mock-data workflows.

### Run the Development Server

``` bash
npm run dev
```

Vite will display the local development URL in the terminal.

### Build for Production

``` bash
npm run build
```

Preview the production build locally:

``` bash
npm run preview
```

## Application Routes

The application includes the following main routes:

  Route                        Description
  ---------------------------- --------------------------
  `/`                          Home page
  `/explore`                   Explore available skills
  `/profile/:id`               User profile
  `/auth`                      Authentication
  `/chatbot`                   Skill-search assistant
  `/add-skill`                 Add a skill
  `/requests`                  Exchange requests
  `/notifications`             Notifications
  `/conversation/:requestId`   Exchange conversation
  `/admin`                     Admin area

Some routes are protected by authentication and role-based navigation
guards.

## API Integration

The frontend uses Axios to communicate with the application's API. The
API base URL is configurable through `VITE_API_BASE_URL`, so the
frontend can connect to the appropriate API environment without changing
application source code.

Authentication tokens are attached to API requests by the Axios client
when available. This repository contains the client-side integration
only; API implementation and server-side configuration are maintained
separately.

## Deployment

The frontend is deployed as a static site on Render.

Typical deployment settings:

-   **Build command:** `npm install && npm run build`
-   **Publish directory:** `dist`
-   **Environment variable:** `VITE_API_BASE_URL` set to the API base
    URL used by the deployed application.

For Vue Router history mode, configure the hosting service to rewrite
application routes to `/index.html` so that direct navigation to
frontend routes works correctly.

## Project Principle

SkillSwap supports **skill-for-skill exchange**. It is designed for
reciprocal learning and does not include payments or monetary
transactions.

## License

No license has been specified for this project yet. All rights are
reserved by the repository owner unless a license is added to the
repository.
