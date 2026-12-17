# 15 உறவுகளின் சங்கமம் – Lucky Draw

Google Form → Google Sheet (live) → CSV export → this app (Contacts + Spin wheel).
Static Vite site plus one Vercel function (`api/sheet.js`) that reads the Sheet's CSV.

- Form: https://docs.google.com/forms/d/e/1FAIpQLSffrNPmVdRQ82L_vqte3YPm3Wvgq_0KRfQ260ksLdmhp28bBA/viewform
- Sheet: shared as "Anyone with the link → Viewer" so the app can read it.

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel (Vite is detected automatically).
2. Under Settings → Environment Variables, add the two values from `.env.local`:
   - `SHEET_CSV_URL` = `https://docs.google.com/spreadsheets/d/<SHEET_ID>/export?format=csv` (exact value is in `.env.local`, not committed)
   - `VITE_FORM_URL` = the form link above
3. Deploy. If you add or change a variable later, redeploy.

## Local
```
npm install
npm run dev     # http://localhost:5173 (reads .env.local)
npm run build
```
Press **Refresh** in the app to pull the newest registrations.

Do not rename the sheet headers (Team name, Proof photo, Phone number, Team leader name, Photo display link, Member 1 … Member 15). The app finds the columns by those names.
