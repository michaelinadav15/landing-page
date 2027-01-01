/*
  ================================================================
  GOOGLE APPS SCRIPT — שמירת לידים ושאלונים מדף הנחיתה לגוגל שיטס
  ================================================================

  הקוד הזה יוצר אוטומטית שני טאבים בגיליון: "לידים" ו-"שאלונים",
  וגם יוצר את הכותרות (שמות העמודות) לבד, לפי השדות שמגיעים מהדף.
  אין צורך להכין כותרות מראש.

  הוראות הגדרה (פעם אחת בלבד):
  ─────────────────────────────
  1. פתח את הגיליון שיצרת ב-sheets.google.com

  2. מהתפריט העליון: Extensions → Apps Script
     (או: תוספים → Apps Script)

  3. מחק את כל הקוד הקיים בעורך, ו-הדבק את הקוד הבא:
  ─────────────────────────────────────────────────
*/

// ← העתק מכאן

const LEAD_SHEET_NAME = 'לידים';
const QUIZ_SHEET_NAME = 'שאלונים';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const isQuiz = !!data['סוג התהליך המבוקש'] || data['מקור הפנייה'] === 'שאלון התאמה';
    const sheetName = isQuiz ? QUIZ_SHEET_NAME : LEAD_SHEET_NAME;

    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) sheet = ss.insertSheet(sheetName);

    let headers = sheet.getLastColumn() > 0
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      : [];

    Object.keys(data).forEach(key => {
      if (headers.indexOf(key) === -1) headers.push(key);
    });

    if (headers.length > 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }

    const row = headers.map(h => (data[h] !== undefined && data[h] !== null ? data[h] : ''));
    sheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// GET handler — לבדיקה שהסקריפט פועל
function doGet() {
  return ContentService
    .createTextOutput('Script is running OK')
    .setMimeType(ContentService.MimeType.TEXT);
}

// ← עד כאן

/*
  ─────────────────────────────────────────────────
  4. לחץ Save (Ctrl+S) - ייתכן שיבקש שם לפרויקט, תן כל שם.

  5. לחץ "Deploy" (כחול, למעלה מימין) → "New deployment"
     - ליד "Select type" תלחץ על גלגל השיניים ותבחר "Web app"
     - Execute as: Me
     - Who has access: Anyone
     → לחץ Deploy
     (ייתכן שתתבקש לאשר הרשאות - תאשר הכל)

  6. יופיע URL שנראה כך:
     https://script.google.com/macros/s/XXXXXXXX/exec
     העתק אותו ושלח אותו ל-Claude כדי לחבר את הדף אליו.

  ─────────────────────────────────────────────────
  שים לב: אם בעתיד תשנה את הקוד הזה, צריך Deploy חדש
  (Deploy → Manage deployments → עריכה → Version: New → Deploy)
  עריכה רגילה בלי Deploy חדש לא נכנסת לתוקף.
  ─────────────────────────────────────────────────
*/
