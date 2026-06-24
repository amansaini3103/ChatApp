# ChatApp

A real-time multi-room chat application built with Node.js, Express, and Socket.IO.

## Features

- Join a named chat room with your username
- Send and receive real-time messages in the room
- See active users in the current room
- See a list of active rooms
- Typing indicator for live activity

## Project structure

- `server/index.js` — Express server and Socket.IO logic
- `server/public/index.html` — Chat UI
- `server/public/app.js` — Client-side Socket.IO connection and UI behavior
- `server/public/style.css` — Styling for the chat interface

## Requirements

- Node.js 18+ (or compatible)

## Install

```bash
cd server
npm install
```

## Run

```bash
cd server
npm start
```

For development with automatic restart:

```bash
npm run dev
```

Then open:

```text
http://localhost:3500
```

## Usage

1. Enter your name.
2. Enter a room name.
3. Click **Join**.
4. Type a message and click **Send**.

## Notes

- The server serves the `public` folder as static content.
- `socket.io` handles room join, message broadcasts, active users, and typing notifications.

## Git

To ignore local dependencies, add `server/node_modules/` to `.gitignore`.
