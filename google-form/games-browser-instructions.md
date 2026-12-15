# Instructions for browser control: create the Games Registration Google Form

Copy everything below the line and give it to Claude's browser control.

---

You are creating one simple Google Form where people register for two games at an event. Every piece of text is in **Tamil first, then English**. Work in the browser, in the Google account that is already signed in. Do the steps in order. When you finish, report the items in **Step 8**.

## Ground rules

- If the browser is not signed in to Google, **stop and ask me to sign in**. Never type a password.
- Do not share the form or sheet with any email address.
- Do not delete any existing forms or sheets.
- Copy all text exactly as written here, including the Tamil, the ` / ` between Tamil and English, and the capital letters. Paste the Tamil text rather than retyping it.
- If a menu or button looks different from what is described, use the closest equivalent and tell me what you did.

## Step 1 – Create the form

1. Go to https://forms.google.com and create a **Blank form**.
2. Form title:
   ```
   விளையாட்டுப் போட்டிகள் பதிவு / Games Registration
   ```
3. Form description (copy all 7 lines exactly):
   ```
   ATS முப்பெரும் விழா · ஞாயிறு, 20 டிசம்பர் 2026 · New Dawn Private School, Muhaisnah 4, Dubai
   ATS Muperum Vizha · Sunday, 20 December 2026

   🎵 இசைக் கூம்பு (பெரியவர்கள்) / Music with Cone (Adults) – ஒருங்கிணைப்பாளர் / Coordinator: Donald
   💞 துணையைக் கண்டுபிடி (தம்பதிகள்) / Find the Partner (Couples) – ஒருங்கிணைப்பாளர் / Coordinator: Lily

   ஒன்று அல்லது இரண்டு விளையாட்டுகளிலும் கலந்துகொள்ளலாம். / You can join one game or both.
   ```

## Step 2 – Add the questions

Delete the default "Untitled question" if it is empty. Add these 4 questions in this order:

**Question 1**
- Title: `முழுப் பெயர் / Full name`
- Type: **Short answer**
- Required: **On**

**Question 2**
- Title: `கைபேசி எண் / Mobile number`
- Type: **Short answer**
- Required: **On**
- Description (⋮ menu → Description): `WhatsApp எண் / WhatsApp number, e.g. 050 123 4567`
- Response validation (⋮ menu → Response validation): **Regular expression → Matches** `^[+0-9 ()-]{8,20}$`, error text: `சரியான கைபேசி எண்ணை உள்ளிடவும் / Please enter a valid mobile number`

**Question 3**
- Title: `எந்த விளையாட்டில் கலந்துகொள்கிறீர்கள்? / Which game will you join?`
- Type: **Checkboxes** (so people can pick both)
- Required: **On**
- Options, exactly these two:
  1. `இசைக் கூம்பு (பெரியவர்கள்) / Music with Cone (Adults)`
  2. `துணையைக் கண்டுபிடி (தம்பதிகள்) / Find the Partner (Couples)`
- Do not add an "Other" option.

**Question 4**
- Title: `துணைவரின் பெயர் / Partner's name`
- Type: **Short answer**
- Required: **Off**
- Description: `"துணையைக் கண்டுபிடி" விளையாட்டுக்கு மட்டும் / Only for Find the Partner`

Do not add any other questions.

## Step 3 – Form settings (Settings tab)

Under **Responses**:
- Collect email addresses: **Do not collect**
- Send responders a copy of their response: **Off**
- Allow response editing: **Off**
- Limit to 1 response: **Off** (otherwise people must sign in to Google)

Under **Presentation**:
- Show progress bar: **Off**
- Confirmation message (copy both lines):
  ```
  நன்றி! உங்கள் பதிவு முடிந்தது. விளையாட்டு நேரத்தில் ஒருங்கிணைப்பாளரைச் சந்திக்கவும்.
  Thank you, you're registered! Please meet the game coordinator at game time.
  ```
- Show link to submit another response: **On** (so one phone can register a family member too)
- View results summary: **Off**

## Step 4 – Theme (optional, only if easy)

Click the palette icon (Customize theme). Set the colour to a **dark purple** and keep the default font. Skip this step if the menu is different.

## Step 5 – Publish the form

1. If there is a **Publish** button at the top, click it and confirm.
2. Set responders to **Anyone with the link**.
3. Click **Send** (or the link icon), choose the link tab, tick **Shorten URL**, and copy the link. This is the **public form link**.

## Step 6 – Link a response sheet

1. Go to the **Responses** tab of the form.
2. Click **Link to Sheets** → **Create a new spreadsheet** → name it `ATS Games Registration – Responses` → **Create**.
3. In the sheet, check that row 1 has these headers: Timestamp, Full name, Mobile number, Which game, Partner's name (each with its Tamil text in front).
4. Select row 1, make it bold, and choose **View → Freeze → 1 row**.

## Step 7 – Test it

1. Open the public form link in a new tab.
2. Submit one test response: Full name `TEST ENTRY`, Mobile number `0500000000`, tick **both** games, Partner's name `TEST PARTNER`.
3. Check the confirmation message shows in Tamil and English.
4. Check the test row appears in the sheet, then delete it: right-click row 2 → **Delete row**.

## Step 8 – Report back to me

Give me these, each on its own line:

1. Public form link (short link from Step 5)
2. Form edit link (the URL of the form editor)
3. Response sheet link
4. The header row of the sheet
5. Anything that did not work as described, and what you did instead
