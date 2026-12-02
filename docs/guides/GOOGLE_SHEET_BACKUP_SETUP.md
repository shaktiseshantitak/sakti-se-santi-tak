# Google Sheet Backup — poora process (1 file me)

**Kya milega:** Supabase ki **saari tables** (abhi 33; **naye tables bhi apne-aap judte hain**) ek Google Sheet me — har table ka alag tab.
- ✅ **Auto:** roz raat ~1:30 AM (IST) apne-aap.
- ✅ **Manual:** Control Panel → Dashboard → **Backup Now** (progress bar ke saath).
- 🔒 `password / secret / token / otp / hash / api key` jaise columns Sheet me `[hidden]` likhe jaate hain.
- Badi tables (1000+ rows) tukdon me likhi jaati hain, isliye kabhi time-out nahi hota.
- Photos/files tables nahi hain (wo Supabase Storage me hain); Sheet me unke links aate hain.

---

## Step 1 — Naya Google Sheet
Google Drive → **New → Google Sheets → Blank spreadsheet**. Naam: `Shakti Se Shanti Tak Backup`.

## Step 2 — Script paste karein
Sheet me **Extensions → Apps Script**. Editor ka **sab kuch delete** karke neeche ka poora script paste karein, aur sirf **`SHARED_SECRET`** wali line badlein (apna lamba random text, 32+ akshar, **sirf English akshar/number**, bina space). **Ye text kahin note kar lein** (Step 5 me chahiye).

```javascript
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
```

Upar **💾 Save** dabayein.

## Step 3 — Deploy karein
1. Upar-daayein **Deploy → New deployment**.
2. ⚙️ (gear) → **Web app** chunein.
3. **Execute as: Me**
4. **Who has access: Anyone**  ← zaroori (warna backup nahi chalega)
5. **Deploy** → permissions maange to **Authorize access → apna Google account → Advanced → Go to … (unsafe) → Allow**.
6. Jo **Web app URL** mile use copy karein. Wo `https://script.google.com/macros/s/…/exec` jaisa hona chahiye (**`/exec`** par khatam).

**Check:** Deploy hone ke baad Web app URL ko browser me kholein — `{"status":"ok","version":3,...}` dikhna chahiye. Agar `version` 3 nahi hai ya kuch aur dikhe to purana script chal raha hai (Step 2 dobara + New version deploy).

## Step 4 — Netlify me 2 variables
Netlify → Site → **Site configuration → Environment variables → Add a variable**:

| Name | Value |
|---|---|
| `GOOGLE_APPS_SCRIPT_WEBHOOK_URL` | Step 3 ka `/exec` link |
| `GOOGLE_APPS_SCRIPT_SHARED_SECRET` | Step 2 wala **bilkul wahi** random text |

(`SUPABASE_SERVICE_ROLE_KEY` aur `VITE_SUPABASE_URL` pehle se hone chahiye.) Phir **Deploys → Trigger deploy → Deploy site**.

## Step 5 — Supabase: naye tables apne-aap judne ke liye (ek baar)
Supabase → **SQL Editor** → `supabase/migrations/029_backup_table_list.sql` ka poora text paste → **Run**.
(Ye sirf tables ke *naam* batata hai, data nahi. Sirf server chala sakta hai. Na chalayein to bhi 33 pehchaani tables ka backup hota hai.)

## Step 6 — Test karein
1. Website → Admin login → **Dashboard → Google Sheets Backup → Backup Now**.
2. Progress bar 100% par **"✅ N tabs … save ho gaye"** aana chahiye.
3. Google Sheet kholein: neeche tabs dikhenge (Orders, Books, Customers… aur **Backup Log**).
4. Agli subah **Backup Log** ki tareekh dekhein — Auto backup bhi chal raha hai.

---

## Dikkat aaye to (Backup Now ka laal sandesh)
| Code | Matlab / Kya karein |
|---|---|
| `NOT_CONFIGURED`, `SECRET_MISSING` | Step 4 ke 2 variables daalein, phir Trigger deploy |
| `SIGNATURE_REJECTED` | Script ka `SHARED_SECRET` aur Netlify ka secret **alag** hain — same karein (sirf English akshar/number), script ko **New version** deploy karein |
| `SECRET_INVALID` | Secret me Hindi/emoji/space hai — naya English secret banakar dono jagah daalein |
| `PAYLOAD_ALTERED` | Data raaste me badal/kat gaya — dobara Backup Now; baar-baar aaye to code mujhe bhej dein |
| `NOT_JSON` | Link `/exec` par ho, access **Anyone** ho. Script badli ho to: Deploy → **Manage deployments** → ✏️ Edit → Version: **New version** → Deploy |
| `SCRIPT_OLD` | Purana script (version 3 se kam) chal raha hai — Step 2 ka naya script paste karke **New version** deploy karein |
| `HTTP_ERROR` | Step 3 dobara karke naya link Netlify me daalein |
| `TIMEOUT`, `NETWORK`, `HTTP_502/504` | Thodi der baad dobara Backup Now |
| `TAB_FAILED` | Neeche likhe tab ka naam dekhein; Sheet bhar gayi ho sakti hai (limit 10 million cells) — purane tabs ya nayi Sheet |

**Signature fail ho to:** Apps Script me left menu → **Executions** kholein; "Rejected: bad signature. payloadLength=… secretLength=…" dikhega. `secretLength` wahi hona chahiye jitne akshar aapke secret me hain (Netlify wale me bhi utne hi).

**Script badalne par hamesha:** Deploy → Manage deployments → ✏️ → **New version** → Deploy (warna purana script chalta rehta hai).
**Secret leak ho jaaye:** Step 2 me naya `SHARED_SECRET` + Netlify me naya value + New version deploy.
