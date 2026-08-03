# QuickGPT

A full-stack AI chatbot and AI image generation web application built
with the MERN stack. The project supports AI-powered conversations, AI
image generation, JWT authentication, chat history, community image
publishing, and a Stripe-based credit system.

> **Tech Stack** - Frontend: React, Vite, Tailwind CSS, Axios, React
> Router - Backend: Node.js, Express.js - Database: MongoDB with
> Mongoose - Authentication: JWT + bcrypt - AI: Google Gemini (via
> OpenAI-compatible SDK) - Image Generation & Storage: ImageKit -
> Payments: Stripe Checkout & Webhooks

------------------------------------------------------------------------

# Features

-   User registration and login
-   Secure JWT authentication
-   Password hashing with bcrypt
-   AI text generation using Gemini
-   AI image generation
-   Chat history
-   Community image gallery
-   Credit-based usage system
-   Stripe payment integration
-   Responsive UI
-   Dark mode
-   Markdown rendering with syntax highlighting

------------------------------------------------------------------------

# Project Structure

``` text
QuickGPT/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── configs/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
└── README.md
```

------------------------------------------------------------------------

# Future Improvements

-   Conversation search
-   User profile management
-   Image download history
-   OAuth login
-   Admin dashboard

------------------------------------------------------------------------

# License

This project is intended for educational and portfolio purposes.
