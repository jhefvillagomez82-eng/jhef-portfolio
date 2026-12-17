# Quiz answers to Google Sheets

`Code.gs` receives the website quiz and adds one row per enquiry to the **Enquiries** tab of the Google Sheet it is attached to, and emails the sheet owner.

1. Create a blank Google Sheet (sheets.new) and name it, for example, "Website enquiries".
2. Extensions → Apps Script (or a new project at script.google.com, signed in as the sheet owner). Delete what is there, paste all of `Code.gs`, and save.
3. Deploy → New deployment → gear icon → Web app. Execute as: **Me**. Who has access: **Anyone**. Deploy, and allow access when Google asks.
4. Copy the Web app URL (ends in `/exec`) and set it as `SHEET_URL` in `index.html`.

Until `SHEET_URL` is set, the quiz falls back to a pre-filled email.
