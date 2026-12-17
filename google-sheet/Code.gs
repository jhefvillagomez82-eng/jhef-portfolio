/**
 * Website enquiries -> Google Sheet
 *
 * Paste this into the sheet's Extensions > Apps Script (or a new project at script.google.com), then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Each quiz answer from the website becomes one row in the "Enquiries" tab.
 */

// The "Website enquiries" sheet. With this ID the script also works as a standalone project at script.google.com.
const SHEET_ID = '1vQv9ILTk8h5pb-ShSGbnyZBE1d9k43mcUzLeUJf3Maw';
const SHEET_NAME = 'Enquiries';
const EMAIL_ME = true; // set to false to stop the email alert for each new enquiry

const COLUMNS = [
  ['Submitted', null],
  ['Name', 'name'],
  ['Email', 'email'],
  ['Who they are', 'who'],
  ['Needs help with', 'need'],
  ["What's slowing them down", 'pain'],
  ['Timeline', 'when'],
  ['Support type', 'type'],
  ['Budget', 'budget'],
  ['Country', 'country'],
  ['Additional notes', 'notes'],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS.map(c => c[0]));
      sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    // Write each answer under the header with its name, so columns can be moved or added in the sheet.
    let header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    COLUMNS.forEach(([label]) => {
      if (header.indexOf(label) < 0) {
        sheet.getRange(1, header.length + 1).setValue(label).setFontWeight('bold');
        header.push(label);
      }
    });
    const byLabel = {};
    COLUMNS.forEach(([label, key]) => { byLabel[label] = key ? clean(data[key]) : new Date(); });
    const row = COLUMNS.map(([label]) => byLabel[label]);
    sheet.appendRow(header.map(h => (h in byLabel ? byLabel[h] : '')));

    if (EMAIL_ME) {
      const lines = COLUMNS.slice(1).map(([label], i) => label + ': ' + row[i + 1]);
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: 'New website enquiry from ' + (row[1] || 'someone'),
        body: lines.join('\n') + '\n\nOpen the sheet: ' + ss.getUrl(),
        replyTo: isEmail(row[2]) ? row[2] : undefined,
      });
    }
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// Plain text only, capped in length; a leading = + - @ is escaped so nothing runs as a formula.
function clean(v) {
  const s = String(v == null ? '' : v).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function isEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s));
}

// Optional: run this once from the editor to check the sheet and email work.
function testRow() {
  doPost({ postData: { contents: JSON.stringify({
    name: 'Test enquiry', email: 'test@example.com', who: 'Brokerage',
    need: 'Listings and portals', pain: 'Just testing', when: 'Just exploring',
    type: 'Part-time, ongoing', budget: '$10 to $15 per hour',
    country: 'Philippines', notes: 'Optional notes go here',
  }) } });
}
