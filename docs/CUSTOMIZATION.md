# Game Portfolio Registry Customization Guide

This is a game-themed portfolio registry where **each player has their own separate profile page**. The main `index.html` is a hub that links to individual profiles in the `profiles/` folder. Here's how to customize it:

## 1. Add a New Player Profile

1. Copy `docs/profiles/profile-template.html` to `docs/profiles/your-name.html`
2. Open the new file and replace all "Your Name" placeholders with your information:
   - `<title>` — Your name
   - `#player-name` and `#display-name` — Your display name
   - `.avatar-placeholder` — Your initials or avatar icon
   - `.subtitle` — Your role/title
   - About section text — Your bio
   - Quest cards — Your projects (update titles, descriptions, tags, XP values)
   - Skill items — Your skills (update names, levels, progress bar widths)
   - Footer copyright — Your name
3. Add your player to the registry in `docs/js/main.js` — add an entry to the `players` array with your name, title, level, XP, avatar, and URL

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
}
```

## 3. Game Mechanics

The JavaScript in `docs/js/main.js` handles:
- **Player registry** — Populates the hub page with player cards and list
- **XP system** — Clicking quest cards on individual profiles awards XP
- **Leveling up** — XP accumulates and triggers level-ups with notifications
- **Skill bar animation** — Progress bars animate when scrolled into view
- **Quest completion** — Cards mark as completed when clicked

## 4. Deploy

This is a static site — you can host it on GitHub Pages, Netlify, Vercel, or any static hosting service.

The `docs/CNAME` file is configured for `420leet.cz` — update or remove it if using a different domain.