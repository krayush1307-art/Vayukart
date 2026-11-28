# VayuKart

VayuKart is a full-stack MERN e-commerce web application built with
React, Node.js, Express, and MongoDB. It includes a customer shopping
experience, product management features, and an AI-powered shopping
assistant called **VANI**.

## Live Demo

-   **Frontend:** https://vayukart-mu.vercel.app/
-   **Backend API:** https://vayukart-backend.onrender.com/

## Features

-   User registration and login with JWT authentication
-   Product catalogue, product details, and product search
-   Shopping cart and wishlist
-   Checkout and order management
-   Admin dashboard and product/customer/order management
-   Light and dark theme
-   Responsive customer-facing interface
-   VANI AI shopping assistant powered by Groq
-   MongoDB Atlas database

## Tech Stack

### Frontend

-   React 19
-   Vite
-   Tailwind CSS 4
-   React Router
-   Axios
-   Framer Motion
-   Lucide React

### Backend

-   Node.js
-   Express 5
-   MongoDB with Mongoose
-   JSON Web Tokens (JWT)
-   bcryptjs
-   Groq SDK

## Project Structure

``` text
Vayukart/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── data/
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   └── pages/
│   └── package.json
└── README.md
```

## Run Locally

### Prerequisites

-   Node.js and npm
-   A MongoDB database (MongoDB Atlas is recommended)
-   A Groq API key for VANI

### 1. Clone the repository

``` bash
git clone https://github.com/krayush1307-art/Vayukart.git
cd Vayukart
```

### 2. Configure the backend

Create a `.env` file inside the `backend` directory:

``` env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
GROQ_API_KEY=your_groq_api_key
```

Install dependencies and start the backend:

``` bash
cd backend
npm install
npm run dev
```

The backend runs at `http://localhost:5000` by default.

### 3. Configure and start the frontend

Open a second terminal:

``` bash
cd frontend
npm install
npm run dev
```

Vite usually serves the frontend at `http://localhost:5173`.

> **API URL note:** The deployed frontend is currently configured to use
> the Render API at `https://vayukart-backend.onrender.com`. If you want
> the local frontend to use your local backend instead, update the API
> base URLs in the frontend source to `http://localhost:5000` (keeping
> the `/api/...` paths), or centralize the API URL in a Vite environment
> variable.

## Environment Variables

  -----------------------------------------------------------------------
  Variable                Used by                 Description
  ----------------------- ----------------------- -----------------------
  `PORT`                  Backend                 Port used by the
                                                  Express server (Render
                                                  provides its own `PORT`
                                                  in production).

  `CLIENT_URL`            Backend                 Frontend origin allowed
                                                  by CORS.

  `MONGO_URI`             Backend                 MongoDB connection
                                                  string.

  `JWT_SECRET`            Backend                 Secret used to sign and
                                                  verify JWTs.

  `GROQ_API_KEY`          Backend                 API key used by the
                                                  VANI assistant.
  -----------------------------------------------------------------------

**Never commit `.env` files or expose API keys, database credentials, or
JWT secrets.**

## Deployment

The current deployment uses:

-   **Frontend:** Vercel
-   **Backend:** Render
-   **Database:** MongoDB Atlas
-   **Source control:** GitHub

When deploying, set the backend environment variables in the hosting
provider's dashboard. Set `CLIENT_URL` to the deployed frontend origin:

``` text
https://vayukart-mu.vercel.app
```

## Repository

https://github.com/krayush1307-art/Vayukart

------------------------------------------------------------------------

Made with ❤️ as a full-stack e-commerce project.
