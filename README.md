# UC Home Planner

**Discover, plan and manage your home service needs.**

Concept mobile web prototype for **UC Home Planner** featuring Home Planner discovery swipe cards, multilingual voice & text input (English, Hindi, Hinglish), Gemini-powered service matching, simulated scheduling, and `.ics` calendar reminders.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your server-side Gemini API key:
   ```bash
   GEMINI_API_KEY=your_key_here
   ```
3. Run the development server on port `3000`:
   ```bash
   npm run dev
   ```

## Production Build & Start (Render)

- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Environment variable:** Set `GEMINI_API_KEY` in the Render service environment settings (server-side only; never exposed to the client bundle).
