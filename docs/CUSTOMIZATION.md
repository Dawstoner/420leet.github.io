# Game Portfolio Registration Guide

This is a game-themed portfolio site where users **register and create their own profiles**. Profiles are stored locally in the browser (localStorage), so each visitor gets their own private profile. There is no public player directory — each person creates and manages their own profile.

## 1. How Registration Works

1. Visitors go to the home page and click "Create Profile"
2. They fill out the registration form (name, title, avatar initials, bio)
3. The profile is saved to `localStorage` in their browser
4. They can view and edit their profile anytime from the navigation menu
5. Profiles persist across page reloads but are specific to each browser/device

## 2. Change Colors

Edit the CSS variables at the top of **`docs/css/style.css`**:

```css
:root {
    --bg-dark: #0a0a0c;        /* Main background */
    --bg-card: #16161e;        /* Card background */
    --primary: #00d2ff;        /* Main brand color (cyan) */
    --primary-glow: rgba(0, 210, 255, 0.4);
    --accent: #ff00ff;         /* Accent color (magenta) */
    --accent-glow: rgba(255, 0, 255, 0.3);
    --success: #00ff88;        /* Success/XP color (green) */
    --warning: #ffaa00;        /* Warning color (orange) */
    --text: #e0e0e0;           /* Main text color */
    --text-dim: #888;          /* Secondary text color */
    --border: #333;            /* Border color */

    /* Fluid typography */
    --fs-h1: clamp(2rem, 5vw + 1rem, 3.5rem);
    --fs-h2: clamp(1.5rem, 4vw + 0.5rem, 2.5rem);
    --fs-h3: clamp(1.125rem, 3vw + 0.25rem, 1.5rem);
    --fs-body: clamp(0.875rem, 1.5vw + 0.5rem, 1.125rem);
    --fs-small: clamp(0.75rem, 1vw + 0.5rem, 0.875rem);
}
```

## 3. Game Mechanics

The JavaScript in `docs/js/main.js` handles:
- **Registration** — Save player profile to localStorage
- **Profile viewing** — Display saved profile with stats (level, XP, quests, skills)
- **Profile editing** — Re-register to update profile information
- **XP system** — Clicking quest cards awards XP (on profile pages with quests)
- **Leveling up** — XP accumulates and triggers level-up notifications
- **Skill bar animation** — Progress bars animate when scrolled into view

## 4. Data Storage

Player profiles are stored in `localStorage` under the key `420leet_player`. The registration count is stored under `420leet_registered_count`. Data is private to each browser and is not sent to any server.

## 5. Deploy

This is a static site — you can host it on GitHub Pages, Netlify, Vercel, or any static hosting service.

The `docs/CNAME` file is configured for `420leet.cz` — update or remove it if using a different domain.