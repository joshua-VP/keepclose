# KeepClose

A MERN app that helps you keep in touch with the people who matter.

> In development. Features are added step by step.

## Requirements

- Node.js 22.12 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. Install everything: `npm run setup`
2. Copy `server/.env.example` to `server/.env` and adjust it if needed
3. Start the app: `npm run dev`
4. Open http://localhost:5173

## Tests

Run `npm test`. Tests use a separate local database, `keepclose_test`.
Set `TEST_MONGODB_URI` to use a different one.
