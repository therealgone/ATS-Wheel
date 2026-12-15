# Instructions for browser control: create the Lucky Draw raffle Google Form

Copy everything below the line and give it to Claude's browser control.
Change the values in **Settings to fill in** first if anything is different.

---

You are setting up a Google Form and its response Google Sheet for a paid raffle. Work in the browser, in the Google account that is already signed in. Do these steps in order. Do not skip steps. When you finish, report the items listed in **Step 9**.

## Ground rules

- If the browser is not signed in to Google, **stop and ask me to sign in**. Never type a password.
- Do not share the form or sheet with any email address unless these instructions say so.
- Do not delete any existing forms or sheets.
- Use the exact question titles and column names below, including capitals. The lucky-draw app finds columns by these names.
- If a menu or button looks different from what is described here, find the closest equivalent and tell me what you did.

## Settings to fill in

- Form title: `ATS Muperum Vizha – Lucky Draw Raffle`
- Event line: `Sunday, 20 December 2026 · New Dawn Private School, Muhaisnah 4, Dubai`
- Entry fee: `AED 5`

## Step 1 – Create the form

1. Go to https://forms.google.com and create a **Blank form**.
2. Set the form title to the **Form title** above.
3. Set the form description to exactly this (3 lines):
   ```
   Sunday, 20 December 2026 · New Dawn Private School, Muhaisnah 4, Dubai
   Entry fee: AED 5 per entry, paid at the raffle booth.
   Your entry joins the draw only after payment at the booth. Give your mobile number at the booth.
   ```

## Step 2 – Add the questions

Delete the default "Untitled question" if it is empty. Then add these questions in this order:

| # | Title (exact) | Type | Required | Extra settings |
|---|---|---|---|---|
| 1 | `Full name` | Short answer | On | none |
| 2 | `Mobile number` | Short answer | On | Description: `WhatsApp number, e.g. 050 123 4567`. Add response validation (⋮ menu → Response validation): **Regular expression → Matches** `^[+0-9 ()-]{8,20}$`, error text `Please enter a valid mobile number.` |
| 3 | `Email` | Short answer | Off | Response validation: **Text → Email address**, error text `Please enter a valid email.` |

Do not add any other questions.

## Step 3 – Form settings (Settings tab)

Under **Responses**:
- Collect email addresses: **Do not collect**
- Send responders a copy of their response: **Off**
- Allow response editing: **Off**
- Limit to 1 response: **Off** (otherwise people must sign in to Google)

Under **Presentation**:
- Show progress bar: Off
- Confirmation message:
  ```
  Thank you, you're registered! Go to the raffle booth, pay AED 5 and give your mobile number. Your entry joins the draw once it is marked as paid.
  ```
- Show link to submit another response: **On** (so one person can buy more entries)
- View results summary: **Off**

Under **Defaults**: leave as is.

## Step 4 – Publish the form

1. If there is a **Publish** button at the top, click it and confirm.
2. Under responder settings, set responders to **Anyone with the link**.
3. Click **Send** (or the link icon), choose the link tab, tick **Shorten URL**, and copy the link. This is the **public form link**.

## Step 5 – Link a response sheet

1. Go to the **Responses** tab of the form.
2. Click **Link to Sheets** → **Create a new spreadsheet** → name it `ATS Lucky Draw Raffle – Responses` → **Create**.
3. The sheet opens in a new tab. The first tab is called `Form responses 1`, with headers in row 1:
   `A: Timestamp · B: Full name · C: Mobile number · D: Email`
4. Submit **one test response** through the public form link (Full name `TEST ENTRY`, Mobile number `0500000000`) so the sheet has a row to check against. You will delete it in Step 8.

## Step 6 – Add the admin columns (in the sheet)

Work in the `Form responses 1` tab.

1. **Entry ID (column E).** Click cell **E1** and enter this formula exactly:
   ```
   ={"Entry ID";ARRAYFORMULA(IF(A2:A="","","R"&TEXT(ROW(A2:A)-1,"000")))}
   ```
   Check that E2 shows `R001` for the test row. New responses get an ID automatically (R002, R003, …).
2. **Paid (column F).** Click cell **F1** and type `Paid`.
3. Select **F2:F1000**, then choose **Insert → Checkbox**. All boxes should be unticked.
4. Make row 1 bold, and freeze it with **View → Freeze → 1 row**.

Do not type anything else into columns A–D. Google Forms writes those.

## Step 7 – Protect the sheet so only the admin can edit

1. Choose **Data → Protect sheets and ranges** → **Add a sheet or range**.
2. Choose the **Sheet** tab, select `Form responses 1`.
3. Tick **Except certain cells** and enter `F2:F1000` (the Paid checkboxes).
4. Click **Set permissions** → **Restrict who can edit this range** → **Only you** → **Done**.

Result: only the owner can edit names, numbers and IDs. Anyone added later as an editor (booth volunteers) can only tick the Paid boxes.

## Step 8 – Sharing for the lucky-draw app

1. Click **Share** in the sheet.
2. Under General access, choose **Anyone with the link** and set the role to **Viewer**. Do not choose Editor.
3. Close the dialog.
4. Delete the test row: right-click row 2 → **Delete row**. Check that the formula in E1 is still there and that F1 still says `Paid`.

## Step 9 – Report back to me

Give me these, each on its own line:

1. Public form link (short link from Step 4)
2. Form edit link (the URL of the form editor)
3. Response sheet link
4. The sheet ID (the long code in the sheet URL between `/d/` and `/edit`)
5. The `gid` number of the `Form responses 1` tab (in the URL after `#gid=` when that tab is open)
6. The final header row of the sheet, A1 to F1
7. Anything that did not work as described, and what you did instead
