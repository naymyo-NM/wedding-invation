# Myanmar Traditional Wedding Invitation

A responsive digital wedding invitation inspired by the ivory paper, gold corner ornaments, Burmese typography, and open two-page composition of a traditional Myanmar printed invitation.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Customize the invitation

Edit [`src/data/weddingConfig.ts`](src/data/weddingConfig.ts) to change:

- Couple names and Burmese names
- Wedding date, Myanmar calendar date, and time
- Venue, address, directions link, and invitation copy
- RSVP deadline and maximum guest count
- Event schedule and couple/gallery photo URLs

Use publicly accessible image URLs for photos. The included sample photos are hosted by Unsplash; replace them with the couple’s own images before sharing the final invitation.

## Connect RSVP responses to Google Sheets

The RSVP form posts through the Google Apps Script endpoint in [`google-apps-script/Code.gs`](google-apps-script/Code.gs). To connect your own sheet:

1. Create or open a Google Sheet. Copy its ID from the URL (`/spreadsheets/d/<ID>/`).
2. In the sheet, open **Extensions → Apps Script** and paste the contents of `google-apps-script/Code.gs`.
3. In Apps Script, open **Project Settings → Script properties** and add `SPREADSHEET_ID` with the copied sheet ID as its value. The script creates an `RSVP Responses` tab and its column headers on the first submission.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account and **Who has access** to **Anyone**, then deploy and copy the web-app URL ending in `/exec`. Google may ask you to authorize the script.
5. Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_SHEETS_WEB_APP_URL` to that deployment URL. Restart the dev server; for a hosted site, set the same environment variable in its build settings and rebuild.

The sheet ID stays in Apps Script properties rather than being exposed in the website. The web-app URL is public, so keep the spreadsheet itself private and monitor submissions. The script validates values, limits fields, and rejects formula-like cell values. If you change the RSVP maximum in `src/data/weddingConfig.ts`, update `MAX_GUESTS` in `google-apps-script/Code.gs` to match.

The form only confirms an RSVP after the Apps Script endpoint reports that the sheet write succeeded. If the endpoint is not configured, submissions show a clear error instead of appearing to save.

## Sharing

The share dialog creates a QR code for the current page URL. The share action uses the device share sheet when available and otherwise copies the invitation URL. The optional ambient melody is generated in the browser and only starts after the guest presses **Play music**.

## Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, and `qrcode`.
