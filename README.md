# SRIPRANAV S — Full Stack Developer Portfolio Website

A complete, production-ready, ultra-dark, minimal, brutalist-modern portfolio website built for **Sripranav S**, featuring rich staggered animations, a parallax lanyard ID card, typewriter loops, live view counters, scroll reveals, and a fully-integrated Node.js + Express + MongoDB backend with Nodemailer notifications.

---

## Features

- **Frontend Theme**: Minimal, brutalist-modern ultra-dark theme (`#000000` base) with premium emerald accents (`#10b981`).
- **Lanyard ID Card**: Dynamic interactive photo card with metal clips, vertical name threads, continuous CSS swaying, and responsive mouse-tilting parallax.
- **Glitch & Typewriter Elements**: CSS glitch heading animations and automated typewriter loops updating professional titles.
- **Scroll & View Counter**: Atomic MongoDB counter tracking aggregates views dynamically.
- **Custom Cursor**: White dot and outline follower with mix-blend Difference mode and scale transitions on interactive hover states.
- **Contact Pipeline**: Form validation (express-validator), custom dark HTML email alerts sent to owner, and automatic personalized dark HTML responses to visitors.
- **Security & Efficiency**: Rate limiting (10 req/15min on router, 5 sub/hr on submissions), secure HTTP headers (Helmet), and CORS.

---

## Directory Structure

```
portfolio/
├── config/
│   └── db.js            # MongoDB Mongoose connection handler
├── models/
│   ├── Contact.js       # Contact submission Mongoose schema
│   └── PageView.js      # Page view analytics schema
├── public/
│   ├── index.html       # Single-file frontend (HTML, CSS, JS)
│   └── photo.jpg        # Profile photo location (optional)
├── routes/
│   ├── analytics.js     # Live view tracker endpoints
│   └── contact.js       # Form processing & Nodemailer emails
├── .env.example         # System environment variables template
├── package.json         # Node.js dependencies & scripts
├── README.md            # Setup and deployment documentation
└── server.js            # Node/Express application entrypoint
```

---

## Quick Start (Local Setup)

### 1. Prerequisite
Make sure you have [Node.js](https://nodejs.org/) (v18+) and [MongoDB](https://www.mongodb.com/) installed and running on your local machine.

### 2. Install Dependencies
Navigate to the root directory and install npm packages:
```bash
npm install
```

### 3. Environment Variables
Duplicate the `.env.example` file and save it as `.env`:
```bash
cp .env.example .env
```
Fill in the configuration details. If you just want to run it without email capabilities, the server will still log details and run successfully without failing.

### 4. Running the Application
To run the server in development mode:
```bash
npm run dev
# OR
node server.js
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Configuration & Guides

### Add Profile Photo
To use your actual profile photo:
1. Save your photo as `photo.jpg`.
2. Move it inside the `public/` directory.
3. The page will auto-load it. If no photo is found, the page automatically falls back to a clean letter avatar (`ui-avatars.com`) dynamically.

### Gmail App Password Setup
To allow the contact form to dispatch email alerts:
1. Go to your **Google Account settings** -> **Security**.
2. Enable **2-Step Verification** if you haven't.
3. Go to **App Passwords** (search for it in the settings search bar).
4. Create a new app-specific password: select **Mail** under app, and select **Other (Custom Name)** (e.g., "Sri.dev Portfolio").
5. Copy the generated 16-character code.
6. Paste it as the `EMAIL_PASS` value in your `.env` file. (Keep `EMAIL_USER` as your Gmail address).

---

## Production Deployment

### Deploying on Railway
1. Push your portfolio code repository to your GitHub account.
2. Create an account on [Railway.app](https://railway.app/) and log in.
3. Select **New Project** -> **Deploy from GitHub repo**.
4. Choose the repository containing this codebase.
5. In the Railway dashboard under your service settings, navigate to **Variables** and add all the keys specified in `.env.example`.
6. Railway will automatically provision a container, run `npm install`, start the app on port `PORT`, and output your live portfolio URL.

### Deploying on Render
1. Push your repository to GitHub.
2. Go to [Render.com](https://render.com/) and create a new **Web Service**.
3. Connect your GitHub account and select this repository.
4. Set the following build settings:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Go to the **Environment** tab on Render and add all variables from `.env.example`.
6. Click **Deploy Web Service**.
