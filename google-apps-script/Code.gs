const RESPONSE_SHEET_NAME = 'RSVP Responses';
const MAX_GUESTS = 6;

function doPost(event) {
  const parameters = event && event.parameter ? event.parameter : {};
  const requestId = String(parameters.requestId || '');
  let lock;

  try {
    if (!/^[A-Za-z0-9-]{1,80}$/.test(requestId)) {
      throw new Error('Invalid request.');
    }

    if (parameters.website) {
      throw new Error('Submission rejected.');
    }

    const guestName = cleanCell(parameters.guestName, 80);
    const attendance = String(parameters.attendance || '');
    const attendees = Number(parameters.attendees);
    const message = cleanCell(parameters.message, 300);

    if (!guestName) {
      throw new Error('Please enter your name.');
    }
    if (attendance !== 'accept' && attendance !== 'decline') {
      throw new Error('Please choose whether you can attend.');
    }
    if (!Number.isInteger(attendees) || attendees < 1 || attendees > MAX_GUESTS) {
      throw new Error('The guest count is invalid.');
    }

    const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    if (!spreadsheetId) {
      throw new Error('The RSVP spreadsheet has not been configured.');
    }

    lock = LockService.getScriptLock();
    lock.waitLock(10000);

    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(RESPONSE_SHEET_NAME) ||
      spreadsheet.insertSheet(RESPONSE_SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Submitted At', 'Guest Name', 'Attendance', 'Guests', 'Message']);
    }

    sheet.appendRow([
      new Date(),
      guestName,
      attendance === 'accept' ? 'Accept' : 'Decline',
      attendees,
      message,
    ]);

    return responsePage(requestId, true, 'Your RSVP has been saved.');
  } catch (error) {
    console.error(error);
    return responsePage(
      requestId,
      false,
      error instanceof Error ? error.message : 'The RSVP could not be saved.'
    );
  } finally {
    if (lock && lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

function cleanCell(value, maxLength) {
  const text = String(value || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);

  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

function responsePage(requestId, success, message) {
  const result = JSON.stringify({
    type: 'wedding-rsvp-result',
    requestId: requestId,
    success: success,
    message: message,
  });
  const html = '<!doctype html><html><body><script>' +
    'window.top.postMessage(' + result + ', "*");' +
    '</script></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
