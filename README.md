# Review Assistant - multi-business (QR -> rating -> suggestions -> customer khud Google par post)

## Pages
| File | Kaam |
|---|---|
| `public/create.html` | Owner yahan business ka naam, Google review link, services, social links (Instagram, YouTube, WhatsApp, Website, Facebook), brand color daalta hai. Review page link, QR (PNG), print poster, WhatsApp share milta hai. Businesses is browser mein save hote hain. |
| `public/r.html` | Customer ka review page. Link se business ka config padhta hai. |
| `public/data/businesses.json` | (Optional) chhote links ke liye: `r.html?b=sharma-salon` |
| `api/suggest.js` | Free backend. Gemini key ho to AI, warna template. |
| `public/lib.js` | Validation (sirf allowed Google/social domains), encode/decode. |

## Naya business add karna (1 minute)
1. `create.html` kholein, details bhariye, "Page aur QR banayein" dabayein.
2. Link copy karein ya QR download/print karein. Koi database ya paisa nahi lagta, config link ke andar hi hota hai.
3. Chhota QR chahiye to "chhota link naam" daalein, save karein, neeche ka Export `public/data/businesses.json` mein paste karke GitHub par push karein.

## Free deploy
GitHub repo -> vercel.com (free) se import -> Deploy. AI ke liye optional `GEMINI_API_KEY` (aistudio.google.com/apikey) environment variable. Model badalna ho to `GEMINI_MODEL`.

## Policy-safe rules
Har rating ko same Google link (gating nahi). Koi incentive nahi. Keywords inject nahi hote. Auto-post nahi. Customer khud edit karke post karta hai.

## Extra features
- Sirf business name aur Google review link se QR banayein; baaki fields optional hain.
- Builder dashboard mein device-local QR/page opens aur Google link clicks, saved business edit/delete, aur QR/poster dobara kholne ke options hain. Analytics isi browser/device tak limited hain; customer ke devices se sync nahi hote aur personal review data store nahi hota.
- Optional poster logo (PNG/JPG/WebP, 300 KB tak), QR color aur poster text customization. Poster print dialog se print karein ya "Save as PDF" chunein.
- QR generator `public/vendor/` se locally load hota hai, isliye QR banane ke liye third-party CDN ki zaroorat nahi.
- QR scan karne par Google Review aur configured Instagram/Facebook/Website/WhatsApp links ka choice aata hai. Google Review button seedha saved Google review URL kholta hai; review helper optional hai.
- Review helper ka button prominent animated style mein hai. Service aur experience points select karte hi suggestions bante hain; suggestion chunne par text copy hota hai aur Google review link khulta hai. Google par paste aur submit customer khud karta hai.
- Review suggestions Hindi/Hinglish ya English mein; AI/API unavailable hone par templates kaam karte hain. Language options `public/template.js` ke `LANGUAGES` list se manage hote hain.
- Koi login, payment, subscription ya paid API required nahi.

## Performance Monitoring
Vercel Speed Insights is configured to track real-user Web Vitals metrics (LCP, FID, CLS, etc.) on all pages. See `SPEED_INSIGHTS_SETUP.md` for implementation details.

## Test: `npm test`
