# Happy New Year 2027 surprise

React + TypeScript + Tailwind (shadcn folder structure). Needs Node.js 20.19 or newer.

    npm install
    npm run dev      # preview on your computer
    npm run build    # creates the dist/ folder

## Deploy
- Netlify: drag the `dist` folder onto https://app.netlify.com/drop
- Vercel: run `npx vercel --prod` in this folder

The `dist` folder included here is already built. If you change anything, run `npm run build` again.

## What to edit
| What | Where |
| --- | --- |
| Photo titles and messages | `src/data/memories.ts` |
| Your letter | `src/App.tsx` |
| 3 reasons and 12 promises | `src/components/ui/love-story.tsx` |
| First screen text and photo | `src/components/ui/train-window-hero.tsx`, `public/hero.webp` |
| Colours and fonts | `src/index.css` |

## The countdown lock
The site stays locked until 1 January 2027, 00:00 Bangladesh time (`OPENS_AT` in `src/components/ui/welcome.tsx`).
To see inside before then, run `npm run dev` and open http://localhost:5173/?preview
