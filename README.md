# KeepClose

**Know who needs you today.** KeepClose is a small MERN app that helps you keep in
touch with the people who matter, so nobody feels forgotten.

Messaging apps show what people sent you. They don't tell you that you read a
message on Tuesday and never answered, that it has been three weeks since you
called your grandparents, or that Sam's interview was yesterday. KeepClose does.

![The Today screen](docs/screenshots/today.png)

## Features

- **Today:** one page with replies you owe, people it's time to contact, and
  follow-ups that are due, each with one-tap actions
- **Keep-in-touch timers:** choose a rhythm per person, such as every 6 hours or
  2 weeks. Each person shows as fine, due soon or overdue
- **Quiet hours:** if someone falls due overnight, they wait until morning in your
  time zone
- **Reply queue:** note that you owe someone a reply, then mark it replied, snooze
  it for 3 hours, or dismiss it
- **Notes and follow-ups:** remember the small things, and get prompted on the day
- **Contact history:** log calls, texts and visits, including earlier ones
- **Quick links:** open a phone call or WhatsApp chat straight from a person
- **Accounts:** each user sees only their own data

| People | One person |
| --- | --- |
| ![People list](docs/screenshots/people.png) | ![Person page](docs/screenshots/person.png) |

## Technologies

| Part | Tools |
| --- | --- |
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express 5, Zod (validation), bcrypt and JSON Web Tokens (login) |
| Frontend | React 19, React Router, Vite |
| Tests | Vitest, Supertest |

## Setup

You need [Node.js](https://nodejs.org) 22.12 or newer, and MongoDB running locally
or a MongoDB Atlas connection string.

1. Clone this repository and open its folder.
2. Install everything:
   ```
   npm run setup
   ```
3. Copy `server/.env.example` to `server/.env`.
4. Generate a secret and paste it after `JWT_SECRET=` in `server/.env`:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

## Run the app

```
npm run dev
```

Open http://localhost:5173 and create an account. This starts both the API (port
5000) and the website (port 5173).

## Run the tests

```
npm test
```

The tests need MongoDB. They use separate databases named `keepclose_test_*`,
never your real data. Set `TEST_MONGODB_URI` to use a different server.

They cover login, validation, timers (including time zones and clock changes),
the reply queue, follow-ups, deletion, and that users can't reach each other's
data. The screens were checked by running the main workflows in a real browser.

## Architecture

```mermaid
flowchart LR
  A[React pages] -->|/api, login cookie| B[Express routes]
  B --> C[Login check and validation]
  C --> D[Controllers]
  D --> E[Services]
  E --> F[(MongoDB)]
```

```
client/src/
  api/          requests to the backend
  components/   reusable interface parts
  context/      the logged-in user
  hooks/        loading data, forms and buttons
  pages/        one file per screen
server/src/
  routes/       URLs and their checks
  middleware/   login, validation, rate limit, errors
  controllers/  read the request, send the response
  services/     the app's rules, such as timers and replies
  models/       MongoDB collections
  validators/   rules for incoming data
```

Some decisions worth knowing:

- **Status is calculated, not stored,** so it can't go stale. See
  `server/src/services/timerService.js`.
- **One open reply per person** is enforced by a database index, so repeated or
  simultaneous taps never create duplicates.
- **Every lookup includes the user's id.** Someone else's record returns the same
  404 as one that doesn't exist.
- **The login token is in an httpOnly cookie,** which page scripts can't read.

### API

All routes start with `/api`. Everything except `/health`, register, login and
logout requires login. Errors look like `{ "error": { "message", "fields" } }`.

| Method and path | Purpose |
| --- | --- |
| `GET /health` | Check the API and database |
| `POST /auth/register`, `/auth/login`, `/auth/logout` | Manage the session |
| `GET /auth/me` | The logged-in user |
| `PATCH /settings` | Time zone and quiet hours |
| `GET /today` | Everyone who needs attention |
| `GET /people?search=`, `POST /people` | List, search and add |
| `GET`, `PATCH`, `DELETE /people/:id` | View with history, edit, delete |
| `POST /people/:id/interactions` | Log contact |
| `POST /people/:id/reply` | Add to the reply queue |
| `POST /people/:id/notes`, `DELETE /people/:id/notes/:noteId` | Notes |
| `POST /people/:id/follow-ups` | Add a follow-up |
| `DELETE /interactions/:id` | Remove a logged contact |
| `PATCH /replies/:id` | Mark replied or dismissed, or snooze |
| `PATCH`, `DELETE /follow-ups/:id` | Complete or delete |

## Known limitations

- Reminders appear inside the app. There are no push notifications or emails yet.
- WhatsApp has no official way to read personal chats, so you add owed replies
  yourself. The WhatsApp button only opens the chat.
- There is no password reset or email verification.
- Logging out clears the cookie, but a copied token would work until it expires
  after 7 days.
- Related changes are not wrapped in a database transaction, because a standalone
  local MongoDB does not support them.
- There are no automated tests for the React screens.
- The setup above is for local use. Hosting it needs the website and API served
  from the same address over HTTPS.

## AI development experience

I used two AI tools.

**Code0 (VS Code extension)** was used for the People feature. Its first draft
(model, validators and routes) is in the commit "Add first draft of People model,
routes and validators". I then reviewed and corrected it, and added the controller
and tests. Details are in [docs/code0-log.md](docs/code0-log.md).

Planned Code0 tasks. These are not done yet; they are waiting for the daily free
limit on OpenRouter to reset:

1. **Code review:** ask Code0 to review the timer and contact logic, then apply only
   the changes I choose.
2. **Tests:** ask Code0 to add unit tests for the date and people helper functions.
3. **Birthdays:** ask Code0 to add birthdays and show upcoming ones on the Today page.

**Claude Code** planned and built most of the app, including login, timers, the
screens and most of the tests. Its commits list it as co-author.
