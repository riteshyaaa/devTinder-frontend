# DevTinder · Frontend

DevTinder helps developers find collaborators by skill, experience, and location. Browse profiles, send a connection request, then start a conversation or video call once the other developer accepts.

[Backend and API](https://github.com/riteshyaaa/dev-tinder-backend) · [Engineering guide](https://github.com/riteshyaaa/dev-tinder-backend/blob/main/docs/DevTinder.md) · [Design system](DESIGN.md) · [Product notes](PRODUCT.md)

## Run locally

Use Node.js 20 or newer and npm. Start the [backend](https://github.com/riteshyaaa/dev-tinder-backend#run-locally) first. In a second terminal, run the following from a new checkout.

```sh
git clone https://github.com/riteshyaaa/devTinder-frontend.git
cd devTinder-frontend
npm ci
npm run dev -- --strictPort
```

Open [localhost:5173](http://localhost:5173). The default configuration connects to the API and Socket.IO at `http://localhost:3000`. No frontend environment file is required with these defaults.

To use another backend, set its origin in `.env.local` and restart Vite.

```dotenv
VITE_BASE_URL=http://localhost:3000
```

Use the same hostname throughout. The backend's `CORS_ORIGIN` must match the frontend URL including its port. Keep database credentials and signing secrets on the server. Vite exposes `VITE_*` values to browsers.

## Try the complete connection flow

1. Open the app in two separate browser profiles, or use a regular window and a private window. Two regular tabs share a login.
2. Create a different account in each window. Complete onboarding and add a few skills.
3. In the first account, open **Discover** and send interest to the second account. In the second account, open **Requests** and accept.
4. Open **Connections** in both windows and select the other developer. Send a message and react to it. **Sent** means the server saved it, **Delivered** means the recipient's chat received it, and **Read** means it appeared in the visible conversation.
5. Try a call from the conversation. Allow camera and microphone access. For a call between devices, use a secure browser context. The current WebRTC configuration uses STUN only, so some networks may prevent a direct connection.

## Explore the app

| Screen | What you can do |
| --- | --- |
| [Home](http://localhost:5173/) | Explore the illustrated journey, sample profiles and Gig Atlas demonstration. These examples do not create real connections. |
| `/login`, `/onboarding`, `/profile` | Register, sign in, edit your profile and goals, add portfolio projects, and import public GitHub details. |
| `/feed` | Filter profiles, send interest, skip, undo recent skips, or start a 30-minute boost. Daily quotas are 50 regular swipes and three Super Likes, resetting at midnight UTC. |
| `/requests`, `/connections` | Review incoming requests and find accepted contacts. |
| `/chat/:targetId` | Load older messages, send text or images, react, see typing and read indicators, and start calls. JPEG, PNG, WebP and GIF images are limited to 600 KB. |
| `/projects`, `/activity` | Post open projects, apply to join a team, publish updates, and like or unlike posts. |
| `/challenges` | Submit a solution to an open challenge. The server stores submissions without executing or grading them. |
| `/analytics` | Review incoming interest, matches, answered chats, lifetime feed appearances and recent activity. |

## How the frontend works

React 18 and React Router render the application. Redux Toolkit holds shared account and feed state. Tailwind CSS, custom stylesheets, local fonts and Framer Motion provide the visual system. The app respects the browser's reduced-motion preference.

| Start here | Responsibility |
| --- | --- |
| [App.jsx](src/App.jsx) and [Body.jsx](src/components/Body.jsx) | Routes, shared layout, account changes and incoming calls |
| [useAuth.js](src/hooks/useAuth.js) and [appStore.jsx](src/utils/appStore.jsx) | Restore the cookie session, reset account data and coordinate logout across tabs |
| [api.js](src/services/api.js) | Credentialed Axios requests, CSRF header, cancellation and HTTP errors |
| [useFeed.js](src/hooks/useFeed.js) | Filter requests, server quotas, boost timing and undo history |
| [socket.js](src/utils/socket.js), [Chat.jsx](src/components/Chat.jsx) and [VideoCall.jsx](src/components/VideoCall.jsx) | Shared Socket.IO connection, message reconciliation, receipts and browser WebRTC |
| [LandingPage.jsx](src/components/LandingPage.jsx) and [landing/](src/components/landing/) | Interactive demonstrations, motion and pixel artwork |

## Commands and troubleshooting

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with hot reload |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production bundle in `dist/` |
| `npm run preview` | Serve the most recent build locally. Set the backend origin allowlist to match the preview URL. |

- **Login keeps redirecting** — Check [backend health](http://localhost:3000/health), then compare the browser origin with `CORS_ORIGIN`. An initial 401 from `/profile/view` is expected before signing in.
- **No profiles appear** — Clear filters and check that another account exists without a previous request or connection. The [backend fixture guide](https://github.com/riteshyaaa/dev-tinder-backend#optional-test-data) explains how to create a test network.
- **A message is unconfirmed** — Keep the draft and retry after reconnecting. An unchanged retry uses the same client message ID to avoid duplicate saves.

See the [browser and concurrency results](https://github.com/riteshyaaa/dev-tinder-backend/blob/main/docs/DevTinder.md#runtime-verification-on-26-december-2026) for the tested scenarios and coverage limits.
