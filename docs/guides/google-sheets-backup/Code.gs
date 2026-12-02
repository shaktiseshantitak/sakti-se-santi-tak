// ============================================================================
//  Shakti Se Shanti Tak — Google Sheet BACKUP script (version 3)
//  Paste this WHOLE file into: Google Sheet -> Extensions -> Apps Script.
//  Then change ONLY the SHARED_SECRET line below.
// ============================================================================

// 1) Put a long random text here (32+ letters/numbers, ENGLISH letters/numbers only, no spaces).
//    Use the EXACT same text as GOOGLE_APPS_SCRIPT_SHARED_SECRET in Netlify. It stops strangers who
//    find your Web App link from writing into your backup sheet.
var SHARED_SECRET = 'REPLACE_WITH_YOUR_OWN_LONG_RANDOM_SECRET';

var SCRIPT_VERSION = 3;

// Open the Web App link in a browser to check it is deployed: it shows {"status":"ok","version":3,...}
function doGet() {
  return out({ status: 'ok', version: SCRIPT_VERSION, message: 'Backup script is running. Use Backup Now in the Control Panel.' });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return out({ status: 'error', version: SCRIPT_VERSION, reason: 'bad request' });
  }

  // The data arrives as ONE text (payload) that the website signed. We check the signature on exactly
  // that text, character for character, and only then read it. (The old way re-created the text from
  // the parsed data, which could differ for Hindi/emoji and made the signature "not verify".)
  var payload = body && body.payload;
  var secret = String(SHARED_SECRET).replace(/^\s+|\s+$/g, '');
  if (typeof payload !== 'string' || !body.signature || String(body.signature) !== hmacHex(payload, secret)) {
    console.error('Rejected: bad signature. payloadLength=' + (typeof payload === 'string' ? payload.length : -1) + ' secretLength=' + secret.length);
    return out({ status: 'rejected', version: SCRIPT_VERSION, reason: 'bad signature', payloadLength: typeof payload === 'string' ? payload.length : -1 });
  }

  var tabs;
  try {
    tabs = JSON.parse(payload);
  } catch (err) {
    return out({ status: 'error', version: SCRIPT_VERSION, reason: 'bad payload' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var failed = [];
  (tabs || []).forEach(function (t) {
    try {
      if (!t.tab || !t.rows || t.rows.length === 0) return;
      var sheet = ss.getSheetByName(t.tab) || ss.insertSheet(t.tab);
      var cols = t.rows[0].length;
      var startRow;
      if (t.mode === 'append') {
        startRow = Math.max(sheet.getLastRow(), 0) + 1;   // add below what is already there
      } else {
        sheet.clearContents();                            // normal: replace the whole tab
        startRow = 1;
      }
      ensureSize(sheet, startRow + t.rows.length - 1, cols);
      sheet.getRange(startRow, 1, t.rows.length, cols).setValues(t.rows);
    } catch (err) {
      failed.push(t.tab + ': ' + err.message);
    }
  });
  SpreadsheetApp.flush();
  return out({ status: 'ok', version: SCRIPT_VERSION, failed: failed });
}

// A new tab only has 1000 rows x 26 columns — grow it before writing.
function ensureSize(sheet, rows, cols) {
  var maxRows = sheet.getMaxRows();
  if (maxRows < rows) sheet.insertRowsAfter(maxRows, rows - maxRows);
  var maxCols = sheet.getMaxColumns();
  if (maxCols < cols) sheet.insertColumnsAfter(maxCols, cols - maxCols);
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function hmacHex(message, secret) {
  var raw = Utilities.computeHmacSha256Signature(message, secret);
  return raw.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}
