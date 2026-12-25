# KeepClose

A MERN app that helps you keep in touch with the people who matter.

> In development. Features are added step by step.

## Requirements

- Node.js 22.12 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. Install everything: `npm run setup`
2. Copy `server/.env.example` to `server/.env` and set `JWT_SECRET` to a long
   random value (the file shows a command that generates one)
3. Start the app: `npm run dev`
4. Open http://localhost:5173

## Tests

Run `npm test`. Tests use separate local databases named
`keepclose_test_*`, never your real data.
Set `TEST_MONGODB_URI` to use a different server.
