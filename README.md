# SecondChance Marketplace

A lightweight Node.js + Express + MongoDB backend with a landing page for a secondhand marketplace project.

## Features

- Register, login, and update user accounts
- Create, read, and delete marketplace items
- Upload item images with Multer
- Search items and filter by category
- Clean landing page for deployment screenshots

## Setup

1. Copy `.env.example` to `.env` and fill in your MongoDB URI and JWT secret.
2. Install dependencies.
3. Start the server with `npm run dev` or `npm start`.

## Main Routes

- `/` landing page
- `/api/secondchance/auth/register`
- `/api/secondchance/auth/login`
- `/api/secondchance/auth/users/:id`
- `/api/secondchance/items`
- `/api/secondchance/items/:id`
- `/api/secondchance/search`
- `/api/secondchance/search/category/:category`
