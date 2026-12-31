/**
 * Doorman waitlist. Deploy as an Apps Script web app, executing as the owner.
 * Replace the placeholder only in the private script editor. Never publish
 * subscriber data, a sheet link or an OAuth access token in a response.
 */
const WAITLIST_ID = 'REPLACE_IN_PRIVATE_EDITOR';

function reply_(result) {
  return ContentService.createTextOutput(JSON.stringify({ result: result }))
    .setMimeType(ContentService.MimeType.JSON);
}

function parseSignup_(body) {
  if (typeof body !== 'string' || body.length > 1024) return null;
  let input;
  try { input = JSON.parse(body); } catch (_) { return null; }
  if (!input || input.form !== 'doorman-v1' || input.website !== '' ||
      typeof input.email !== 'string') return null;
  const email = input.email.trim().toLowerCase();
  if (email.length > 254 || email.indexOf('..') !== -1) return null;
  const parts = email.split('@');
  if (parts.length !== 2 || parts[0].length > 64 ||
      !/^[a-z0-9_][a-z0-9_.+%'-]*$/i.test(parts[0]) || parts[0].endsWith('.')) return null;
  const labels = parts[1].split('.');
  if (labels.length < 2 || !/^[a-z]{2,63}$/.test(labels[labels.length - 1])) return null;
  if (!labels.every(function (label) {
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label);
  })) return null;
  return email;
}

function doPost(e) {
  const email = parseSignup_(e && e.postData && e.postData.contents);
  if (!email) return reply_('invalid');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(6000)) return reply_('retry');
  try {
    const cache = CacheService.getScriptCache();
    const bucket = 'minute:' + Math.floor(Date.now() / 60000);
    const count = Number(cache.get(bucket) || 0);
    if (count >= 60) return reply_('retry');
    cache.put(bucket, String(count + 1), 90);

    const sheet = SpreadsheetApp.openById(WAITLIST_ID).getSheetByName('Waitlist');
    if (!sheet || sheet.getRange('A1').getValue() !== 'Email address') return reply_('retry');
    const last = sheet.getLastRow();
    if (last > 1) {
      const found = sheet.getRange(2, 1, last - 1, 1).createTextFinder(email)
        .matchEntireCell(true).matchCase(false).useRegularExpression(false).findNext();
      if (found) return reply_('saved');
    }
    if (last >= sheet.getMaxRows()) sheet.insertRowsAfter(last, 100);
    const row = sheet.getRange(last + 1, 1, 1, 2);
    row.setNumberFormats([['@', 'yyyy-mm-dd hh:mm:ss']]);
    row.setValues([[email, new Date()]]);
    SpreadsheetApp.flush();
    return reply_('saved');
  } catch (_) {
    return reply_('retry');
  } finally {
    lock.releaseLock();
  }
}
