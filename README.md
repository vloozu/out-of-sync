# OUT OF SYNC — Two-Player Cooperative Party Game

**Tagline:** *How well do you really think alike?*

## Project Structure

- `server.ts` — Authoritative Express + WebSocket (`ws`) multiplayer backend (handles room creation, 2-player limits, private answer isolation, round resolution, reconnection, and room expiration).
- `src/shared/gameTypes.ts` — Shared TypeScript contracts for rooms, rounds, challenges, and WebSocket events.
- `src/data/challenges.ts` — Expandable challenge bank (18 sets for Round 1, 18 prompts for Round 2, 18 ordering sets for Round 3).
- `src/hooks/useMultiplayerGame.ts` — Resilient WebSocket client with auto-reconnect and `sessionStorage` browser-refresh recovery.
- `src/components/PierStage.tsx` — Animated SVG stage of the evil fish in a wheelchair, fishing rod, Wendy the worm (4 drop positions), and Planaria Port water.
- `src/components/ComicIntro.tsx` — Pop-up starter comic sequence using all 7 story panels.
- `src/components/MainMenu.tsx`, `LobbyRoom.tsx`, `RoundChallenge.tsx` — Menu, room lobby, interactive challenges (choice cards, fill-in-the-blank, drag-and-drop + arrow ordering), and result/end screens.
- `firebase-template/` — Production-ready Firebase Realtime Database rules (`database.rules.json`), Cloud Functions (`functions/src/index.ts`), and `firebase.json` for optional standalone Firebase deployment.

---

## Live Multiplayer Architecture Note

The running application uses an **authoritative Node.js + WebSocket (`ws`) server (`server.ts`)** so that two players on separate computers can play together **immediately with zero external setup**, while preserving strict server-side answer privacy (neither client ever receives the other player's answer until both have submitted).

If you wish to deploy a serverless **Firebase Realtime Database + Anonymous Auth + Cloud Functions + Firebase Hosting** stack externally, complete reference files are included in `firebase-template/` along with the steps below.

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the full-stack server (Express + WebSockets + Vite):
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

---

## Testing With Two Separate Computers (or Two Browser Sessions)

1. **Same computer (two sessions):** Open `http://localhost:3000` in a normal browser window and a second **Incognito/Private** window (or a second browser tab, since session tokens are isolated per tab via `sessionStorage`).
2. **Two separate computers:**
   - Open the deployed/preview URL (`APP_URL`) on Computer A and Computer B.
   - On Computer A, click **CREATE A ROOM** and copy the 5-character room code (or click **Copy Invite Link**).
   - On Computer B, click **JOIN A ROOM** and enter the room code (or open the invite link).
   - Verify that submitting an answer on Computer A shows *"Your answer is locked in! Waiting for your partner..."* without revealing it to Computer B until Computer B also submits.
   - Refresh either browser tab mid-game to verify automatic reconnection without losing your seat or resetting Wendy's position.

---

## Deploying Online (Node.js Full-Stack)

1. Build the frontend bundle:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   NODE_ENV=production npm start
   ```
   (Listens on `process.env.PORT || 3000`.)

---

## Optional: Setting Up & Deploying to Firebase (RTDB + Anonymous Auth + Cloud Functions)

> Note: Cloud Functions and Realtime Database require manual configuration in the Firebase Console and the Firebase Blaze (pay-as-you-go) plan for Cloud Functions v2.

1. **Create a Firebase Project:**
   - Visit [console.firebase.google.com](https://console.firebase.google.com) and create a new project.
2. **Enable Anonymous Authentication:**
   - Go to **Build -> Authentication -> Sign-in method** and enable **Anonymous**.
3. **Create Realtime Database:**
   - Go to **Build -> Realtime Database -> Create Database**.
4. **Add Firebase Web Config:**
   - Register a Web App in Project Settings and copy the `firebaseConfig` object into your client initialization (`initializeApp`, `getAuth`, `getDatabase`).
5. **Deploy Rules, Functions, and Hosting:**
   ```bash
   npm install -g firebase-tools
   firebase login
   npm run build
   cd firebase-template
   npm --prefix functions install
   firebase deploy
   ```
