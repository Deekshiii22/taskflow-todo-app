# TaskFlow To-Do List Website

TaskFlow is a web-based task manager for organizing everyday tasks and projects. It is built with React, TypeScript, Firebase, and Vite.

## Features

- Create, view, update, and delete tasks
- Organize tasks into projects
- Sign in and register with Firebase Authentication
- View tasks by day, upcoming, completed, and all tasks
- Review a weekly productivity chart and task overview
- Store application data in Firebase Firestore

## Technologies

- React 19 and TypeScript
- Vite
- Firebase Authentication and Cloud Firestore
- Tailwind CSS
- React Router
- Lucide React icons

## Requirements

- Node.js and npm
- A Firebase project with Authentication and Cloud Firestore enabled

## Run locally

1. Clone this repository and open its folder in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the Firebase web app settings in `firebase-applet-config.json` for your Firebase project. Enable the sign-in providers used by the app and configure Firestore rules for your project.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local address shown by Vite in your browser. The project's development script uses port `3000`.

## Available scripts

- `npm run dev` — start the local development server
- `npm run build` — create a production build in `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — check TypeScript types

## Security

Do not commit `.env` files, passwords, access tokens, or Firebase service-account private keys. The repository's `.gitignore` excludes `.env` files and `node_modules`; `.env.example` is kept as a sample. Firebase web-app configuration is used by the browser app, so secure access to your Firebase data with Authentication and Firestore rules.
