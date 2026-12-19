var SHEET = 'Leads';
var HEAD = ['Date (Dubai)', 'Name', 'WhatsApp', 'Project', 'Deal Score', 'Verdict', 'Price / sq ft (AED)',
            'Area average (AED)', 'Price rating', 'Result link', 'Send result', 'Status',
            'Checks by this number', 'Access', 'I am', 'Device'];
// Free full reports per WhatsApp number before the paywall. Existing clients (tab "Customers") are never asked to pay.
// Premium members (tab "Premium") get 10 different projects a month (PREMIUM_LIMIT), then AED 19 each.
var FREE_REPORTS = 3;
var PRICE_ONE = 19, PRICE_MONTH = 49, PREMIUM_LIMIT = 10;   // Premium (AED 49) = 10 different projects a month; more = AED 19 each
// Agent Pro (portal: samsuryarealty.com/agent/). Pro = AGENT_PRO_LIMIT projects a month (+ AED 19 top-ups), Unlimited = no limit.
var PRICE_AGENT = 199, PRICE_AGENT_UNL = 299, AGENT_PRO_LIMIT = 30, AGENT_TRIAL = 3;   // AGENT_TRIAL: free projects after sign-up, reports carry Sam's name + a trial watermark
var AGP_TAB = 'Agent Pro', AGP_HEAD = ['Token (keep private)', 'Name', 'Agency', 'BRN', 'WhatsApp', 'Email', 'Plan', 'Status', 'Paid until', 'Top-up credits', 'Signed up', 'Send link', 'Note', 'Photo', 'Public ID',
                'Email verified', 'Password (scrambled)', 'Salt', 'Email code', 'Code valid until', 'Code tries'];
var AGR_TAB = 'Agent reports', AGR_HEAD = ['Date (Dubai)', 'Token', 'Agent', 'Project', 'Month', 'Client'];
var SITE = 'https://samsuryarealty.com', AGENT_SITE = 'https://dealproagent.com';
// Broker filter: a number in tab "Agents" only ever gets the score, never the full report.
// A number that checks AGENT_LIMIT or more different projects within AGENT_DAYS days is flagged
// "Possible agent": the full-report link is held back until Sam approves it from the menu.
// Numbers in tab "Verified buyers" are never flagged.
var AGENT_LIMIT = 5, AGENT_DAYS = 30;
// DLD broker register (Dubai Pulse open data "dld_brokers-open"), refreshed weekly by refreshBrokerList()
// into the hidden tab "DLD brokers" of THIS private sheet (never on the public website or GitHub).
var BROKER_TAB = 'DLD brokers';
var BROKER_SOURCES = [
  'https://www.dubaipulse.gov.ae/api/3/action/package_show?id=dld_brokers-open',
  'https://gslb.dubaipulse.gov.ae/api/3/action/package_show?id=dld_brokers-open'
];

function book() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('BOOK_ID');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (!ss) ss = SpreadsheetApp.create('Stress Test Leads');
  props.setProperty('BOOK_ID', ss.getId());
  return ss;
}

function leadsSheet() {
  var ss = book();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) sh.appendRow(HEAD);
  if (sh.getRange(1, HEAD.length).getValue() !== HEAD[HEAD.length - 1]) sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
  sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#0B1F3A').setFontColor('#E8CF8E');
  sh.setFrozenRows(1);
  return sh;
}

// tabs for free access
function listSheet(name, head) {
  var ss = book();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#0B1F3A').setFontColor('#E8CF8E');
    sh.setFrozenRows(1);
  }
  return sh;
}
function customersSheet() { return listSheet('Customers', ['WhatsApp', 'Name', 'Note']); }
function premiumSheet() { return listSheet('Premium', ['WhatsApp', 'Name', 'Plan (monthly / single)', 'Paid until (yyyy-mm-dd)', 'Note']); }
function agentsSheet() { return listSheet('Agents', ['WhatsApp', 'Name', 'Note']); }
function agentNote(digits) { var k = key9(digits), v = agentsSheet().getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (key9(v[i][0]) === k) return (v[i][1] ? '\nName in list: ' + v[i][1] : '') + (v[i][2] ? '\nNote: ' + v[i][2] : ''); return ''; }
// ---- DLD broker register ----
function brokerCsvUrl() {
  for (var i = 0; i < BROKER_SOURCES.length; i++) {
    try {
      var r = UrlFetchApp.fetch(BROKER_SOURCES[i], { muteHttpExceptions: true, followRedirects: true });
      if (r.getResponseCode() !== 200) { Logger.log(BROKER_SOURCES[i] + ' -> HTTP ' + r.getResponseCode()); continue; }
      var res = (JSON.parse(r.getContentText()).result || {}).resources || [];
      for (var j = 0; j < res.length; j++) if (/csv/i.test(res[j].format || res[j].url || '')) return res[j].url;
    } catch (e) { Logger.log(BROKER_SOURCES[i] + ' -> ' + e); }
  }
  return '';
}
// Run once by hand (Apps Script ▶ Run), then it runs itself every Monday
function refreshBrokerList() {
  var url = brokerCsvUrl();
  if (!url) throw new Error('Could not reach the DLD broker register on Dubai Pulse. Kept the old list.');
  var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  if (r.getResponseCode() !== 200) throw new Error('Broker file download failed: HTTP ' + r.getResponseCode());
  saveBrokerRows(Utilities.parseCsv(r.getContentText('UTF-8')), 'DLD via Dubai Pulse');
}
// Import the broker CSV you downloaded from data.dubai (Real Estate Brokers) and saved anywhere in Google Drive.
// Picks the newest file whose name starts with "brokers". Menu: Stress Test > Import DLD broker list from Drive.
function importBrokerListFromDrive() {
  var it = DriveApp.searchFiles("title contains 'brokers' and trashed = false"), best = null;
  while (it.hasNext()) { var f = it.next(); if (!/^brokers.*\.csv$/i.test(f.getName())) continue; if (!best || f.getLastUpdated() > best.getLastUpdated()) best = f; }
  if (!best) throw new Error('No brokers….csv found in your Google Drive. Download the CSV from data.dubai (Real Estate Brokers) and upload it to Drive first.');
  var n = saveBrokerRows(Utilities.parseCsv(best.getBlob().getDataAsString('UTF-8')), 'data.dubai file ' + best.getName());
  SpreadsheetApp.getActive().toast('DLD broker list imported: ' + n + ' phone numbers from ' + best.getName());
}
function saveBrokerRows(rows, source) {
  var h = rows[0].map(function (x) { return String(x).toLowerCase().replace(/^\ufeff/, '').trim(); });
  var col = function (re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; };
  var cPh = [], cBrn = col(/broker_number|^brn|card/), cName = col(/broker_name_en|name_en|broker_name/), cOff = col(/real_estate_name_en|office_name_en|real_estate_name|office/), cEnd = col(/license_end|end_date|expiry/);
  h.forEach(function (x, i) { if (/phone|mobile/.test(x)) cPh.push(i); });
  if (!cPh.length) throw new Error('The broker file has no phone column. Columns: ' + h.join(', '));
  var out = [];
  for (var k = 1; k < rows.length; k++) {
    var x = rows[k];
    cPh.forEach(function (c) { var key = key9(x[c]); if (key.length >= 8) out.push([key, cBrn >= 0 ? x[cBrn] : '', cName >= 0 ? x[cName] : '', cOff >= 0 ? x[cOff] : '', cEnd >= 0 ? x[cEnd] : '']); });
  }
  if (out.length < 500) throw new Error('Only ' + out.length + ' broker numbers found, kept the old list.');
  var ss = book(), sh = ss.getSheetByName(BROKER_TAB) || ss.insertSheet(BROKER_TAB);
  sh.clear();
  sh.getRange(1, 1, 1, 5).setValues([['Phone (last 9 digits)', 'BRN', 'Broker', 'Agency', 'Licence end']]).setFontWeight('bold');
  sh.getRange(2, 1, out.length, 5).setNumberFormat('@').setValues(out);
  sh.getRange(1, 7).setValue('Updated ' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm') + ' · ' + out.length + ' numbers · source: ' + source);
  sh.hideSheet();
  Logger.log('Broker list saved: ' + out.length + ' numbers');
  return out.length;
}
function setupWeeklyBrokerRefresh() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'refreshBrokerList') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('refreshBrokerList').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(5).inTimezone('Asia/Dubai').create();
  refreshBrokerList();
}
// [BRN, broker, agency, licence end] if this number is in the DLD register, else null
function dldBroker(digits) {
  var k = key9(digits); if (k.length < 8) return null;
  var sh = book().getSheetByName(BROKER_TAB); if (!sh || sh.getLastRow() < 2) return null;
  var f = sh.getRange(2, 1, sh.getLastRow() - 1, 1).createTextFinder(k).matchEntireCell(true).findNext();
  if (!f) return null;
  return sh.getRange(f.getRow(), 2, 1, 4).getValues()[0];
}
function buyersSheet() { return listSheet('Verified buyers', ['WhatsApp', 'Name', 'Note']); }
function inList(sh, digits) { var k = key9(digits); if (k.length < 8) return false; var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (key9(v[i][0]) === k) return true; return false; }
// different projects checked by this number in the last `days` days (this check included)
function recentChecks(sh, digits, project, days) {
  var k = key9(digits), seen = {}, cut = new Date(Date.now() - days * 864e5), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (key9(v[i][2]) !== k) continue;
    var d = v[i][0] instanceof Date ? v[i][0] : new Date(String(v[i][0]).replace(' ', 'T') + ':00+04:00');
    if (!isNaN(d) && d < cut) continue;
    seen[String(v[i][3] || '').trim().toLowerCase()] = 1;
  }
  seen[String(project || '').trim().toLowerCase()] = 1;
  return Object.keys(seen).filter(function (x) { return x; }).length;
}
// other names used with this number, and other numbers sent from this device (this lead not yet in the sheet)
function otherNames(sh, digits, name) {
  var k = key9(digits), nz = function (x) { return String(x || '').toLowerCase().replace(/[^a-z\u0600-\u06ff]+/g, ' ').trim(); }, me = nz(name), seen = {}, v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (key9(v[i][2]) === k) { var x = nz(v[i][1]); if (x && x !== me && x.split(' ')[0] !== me.split(' ')[0]) seen[v[i][1]] = 1; }
  return Object.keys(seen);
}
function otherNumbers(sh, dev, digits) {
  if (!dev) return [];
  var k = key9(digits), seen = {}, v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][15] || '') === dev && key9(v[i][2]) !== k && key9(v[i][2]).length >= 8) seen[v[i][2]] = 1;
  return Object.keys(seen);
}
function key9(v) { var d = String(v || '').replace(/[^0-9]/g, ''); return d.slice(-9); }

// "Customer", "Premium" or "" for this number
function accessFor(digits) {
  var k = key9(digits);
  if (k.length < 8) return '';
  var c = customersSheet().getDataRange().getValues();
  for (var i = 1; i < c.length; i++) if (key9(c[i][0]) === k) return 'Customer';
  var p = premiumSheet().getDataRange().getValues(), today = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  for (var j = 1; j < p.length; j++) {
    if (key9(p[j][0]) !== k) continue;
    var until = p[j][3] instanceof Date ? Utilities.formatDate(p[j][3], 'Asia/Dubai', 'yyyy-MM-dd') : String(p[j][3] || '');
    if (!until || until >= today) return 'Premium';
  }
  return '';
}

// different projects this number checked in this calendar month (Dubai), this one included
function monthChecksFor(sh, digits, project) {
  var k = key9(digits), seen = {}, rows = sh.getLastRow(), month = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM');
  if (rows > 1) {
    var v = sh.getRange(2, 1, rows - 1, 4).getValues();
    for (var i = 0; i < v.length; i++) {
      var d = v[i][0] instanceof Date ? Utilities.formatDate(v[i][0], 'Asia/Dubai', 'yyyy-MM') : String(v[i][0] || '').slice(0, 7);
      if (d === month && key9(v[i][2]) === k) seen[String(v[i][3]).toLowerCase().trim()] = 1;
    }
  }
  seen[String(project || '').toLowerCase().trim()] = 1;
  return Object.keys(seen).length;
}

// how many different projects this number has checked (this one included)
function checksFor(sh, digits, project) {
  var k = key9(digits), seen = {}, rows = sh.getLastRow();
  if (rows > 1) {
    var v = sh.getRange(2, 3, rows - 1, 2).getValues();
    for (var i = 0; i < v.length; i++) if (key9(v[i][0]) === k) seen[String(v[i][1]).toLowerCase().trim()] = 1;
  }
  seen[String(project || '').toLowerCase().trim()] = 1;
  return Object.keys(seen).length;
}

function payLink(link, n) { return link ? link.replace('#', '?pay=1&n=' + n + '#') : link; }
function freeLink(link) { return String(link || '').replace(/\?pay=1&n=\d+/, '').replace(/\?pm=1/, ''); }
// Premium members get ?pm=1: the report then opens the Premium market dashboard
function premLink(link) { link = freeLink(link); return link ? link.replace('#', '?pm=1#') : link; }

function resultMessage(first, project, score, verdict, link, locked, n) {
  return 'Hi ' + first + ', this is Sam Surya. Here is your Off-Plan Deal Stress Test result' +
    (project ? ' for ' + project : '') + ': ' + (score || '') + '/100, ' + (verdict || '') + '.\n\n' +
    (locked ? '🔒 You have checked ' + n + ' projects with this number, and the first ' + FREE_REPORTS +
              ' full reports are free. Unlock this one for AED ' + PRICE_ONE + ', or go Premium for AED ' + PRICE_MONTH +
              '/month (' + PREMIUM_LIMIT + ' full reports a month): ' + link
            : (link ? '📊 Your full report: ' + link : '')) +
    '\n\nHappy to go through it with you. When suits you for a quick call?';
}

function premOverMessage(first, project, score, verdict, link) {
  return 'Hi ' + first + ', this is Sam Surya. Here is your Off-Plan Deal Stress Test result' + (project ? ' for ' + project : '') + ': ' + (score || '') + '/100, ' + (verdict || '') + '.\n\n' +
    '⭐ You have used your ' + PREMIUM_LIMIT + ' Premium reports this month. Unlock this one for AED ' + PRICE_ONE + ' (your Premium resets on the 1st): ' + link +
    '\n\nHappy to go through it with you. When suits you for a quick call?';
}

function setSend(sh, row, digits, msg) {
  if (digits.length < 8) return;
  var url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(msg);
  sh.getRange(row, 11).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('📲 Send result').setLinkUrl(url).build());
}

// Sheet menu: unlock a report after payment, or mark a number as an existing client
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Stress Test')
    .addItem('🔓 Unlock full report (selected row)', 'unlockSelected')
    .addItem('🤝 Mark selected number as existing client (always free)', 'markCustomer')
    .addItem('⭐ Add selected number to Premium (1 month)', 'markPremium')
    .addSeparator()
    .addItem('🚫 Mark selected number as agent / broker (score only)', 'markAgent')
    .addItem('✅ Not an agent: approve and send full report', 'approveBuyer')
    .addSeparator()
    .addItem('📥 Import DLD broker list from Drive', 'importBrokerListFromDrive')
    .addSeparator()
    .addItem('👑 Create my master agent access (Sam)', 'agpMaster')
    .addItem('🏢 Agent Pro: activate / renew 1 month (selected row)', 'agpActivate')
    .addItem('➕ Agent Pro: add 1 top-up project (selected row)', 'agpTopup')
    .addToUi();
}
function selectedLead() {
  var sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== SHEET) throw new Error('Select a row in the Leads tab first.');
  var row = sh.getActiveRange().getRow();
  if (row < 2) throw new Error('Select a lead row (not the header).');
  return { sh: sh, row: row, v: sh.getRange(row, 1, 1, HEAD.length).getValues()[0] };
}
function unlockSelected() {
  var L = selectedLead(), v = L.v, link = freeLink(v[9]), digits = String(v[2]).replace(/[^0-9]/g, '');
  L.sh.getRange(L.row, 10).setValue(link);
  L.sh.getRange(L.row, 14).setValue('Unlocked (paid)');
  setSend(L.sh, L.row, digits, resultMessage(String(v[1]).split(/\s+/)[0] || 'there', v[3], v[4], v[5], link, false, 0));
  SpreadsheetApp.getActive().toast('Unlocked. Tap "📲 Send result" in this row to send the full report.');
}
function markAgent() {
  var L = selectedLead(), v = L.v, digits = String(v[2]).replace(/[^0-9]/g, '');
  if (!inList(agentsSheet(), digits)) agentsSheet().appendRow([String(v[2]), String(v[1]), 'Added ' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd')]);
  L.sh.getRange(L.row, 14).setValue('🚫 Agent (score only)');
  L.sh.getRange(L.row, 3).setNote('🚫 AGENT / BROKER: marked by Sam on ' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd') + '. Score only, no full report.');
  L.sh.getRange(L.row, 1, 1, HEAD.length).setBackground('#F8D7D3');
  setSend(L.sh, L.row, digits, resultMessage(String(v[1]).split(/\s+/)[0] || 'there', v[3], v[4], v[5], '', false, 0));
  SpreadsheetApp.getActive().toast('Marked as agent. This number will only get the score, never the full report.');
}
function approveBuyer() {
  var L = selectedLead(), v = L.v, digits = String(v[2]).replace(/[^0-9]/g, '');
  if (!inList(buyersSheet(), digits)) buyersSheet().appendRow([String(v[2]), String(v[1]), 'Approved ' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd')]);
  var link = freeLink(v[9]);
  L.sh.getRange(L.row, 10).setValue(link);
  L.sh.getRange(L.row, 14).setValue('✅ Verified buyer');
  L.sh.getRange(L.row, 3).setNote('✅ Verified buyer (approved by Sam). Never flagged again.');
  L.sh.getRange(L.row, 1, 1, HEAD.length).setBackground(null);
  setSend(L.sh, L.row, digits, resultMessage(String(v[1]).split(/\s+/)[0] || 'there', v[3], v[4], v[5], link, false, 0));
  SpreadsheetApp.getActive().toast('Approved. Tap "📲 Send result" in this row to send the full report.');
}
function markCustomer() {
  var L = selectedLead(), v = L.v, link = premLink(v[9]), digits = String(v[2]).replace(/[^0-9]/g, '');
  customersSheet().appendRow([String(v[2]), String(v[1]), 'Added ' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd')]);
  L.sh.getRange(L.row, 10).setValue(link);
  L.sh.getRange(L.row, 14).setValue('Free (existing client)');
  setSend(L.sh, L.row, digits, resultMessage(String(v[1]).split(/\s+/)[0] || 'there', v[3], v[4], v[5], link, false, 0));
  SpreadsheetApp.getActive().toast('Marked as existing client. Tap "📲 Send result" in this row to send the full report.');
}
function markPremium() {
  var L = selectedLead(), until = new Date(); until.setMonth(until.getMonth() + 1);
  premiumSheet().appendRow([String(L.v[2]), String(L.v[1]), 'monthly', Utilities.formatDate(until, 'Asia/Dubai', 'yyyy-MM-dd'), 'Added from menu']);
  var v = L.v, link = premLink(v[9]), digits = String(v[2]).replace(/[^0-9]/g, '');
  L.sh.getRange(L.row, 10).setValue(link);
  L.sh.getRange(L.row, 14).setValue('Premium');
  setSend(L.sh, L.row, digits, resultMessage(String(v[1]).split(/\s+/)[0] || 'there', v[3], v[4], v[5], link, false, 0));
  SpreadsheetApp.getActive().toast('Premium added for 1 month. Tap "📲 Send result" in this row to send the Premium report.');
}

function setup() {
  var sh = leadsSheet();
  Logger.log('Leads go to: ' + sh.getParent().getUrl());
}

function clean(v) {
  v = String(v == null ? '' : v).slice(0, 300);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  if (e && e.parameter && e.parameter.a === 'agent_ask') return agpAsk(e.parameter);   // AI answers run outside the lock (they take a few seconds)
  if (e && e.parameter && e.parameter.a === 'st_idea') return stIdea(e.parameter);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = (e && e.parameter) || {};
    if (p.a === 'agent_signup') return agpSignup(p);
    if (/^agent_(verify|resend|login|forgot|reset)$/.test(p.a || '')) return agpAuth(p);
    if (p.a === 'agent_photo') return agpPhoto(p);
    if (p.a === 'agent_profile') return agpProfile(p);
  if (p.a === 'agent_contact') return agpContact(p);
    if (p.a === 'callback') return ssCallback(p);
    if (p.a === 'pl_signup') return plSignup(p);
    if (/^pl_(login|verify|resend|forgot|reset)$/.test(p.a || '')) return plAuth(p);
    if (p.a === 'pl_save') return plSave(p);
    if (p.a === 'pl_load') return plLoad(p);
    if (/^pl_admin_(list|get|note|studio)$/.test(p.a || '')) return plAdminAct(p);
    if (/^st_(reg|open|switch|ai_ok|ilog)$/.test(p.a || '')) return stAct(p);
    var sh = leadsSheet();
    var digits = String(p.phone || '').replace(/[^0-9]/g, '');
    var name = String(p.name || '').trim();
    var first = name.split(/\s+/)[0] || 'there';
    var link = String(p.link || '');
    if (!/^https:\/\/((www\.)?samsuryarealty\.com|changeitsam\.github\.io)\//.test(link)) link = '';
    var n = checksFor(sh, digits, p.project), acc = accessFor(digits);
    var verified = !acc && inList(buyersSheet(), digits);
    var agent = !acc && !verified && inList(agentsSheet(), digits), dld = null;
    if (!acc && !agent && !verified) {
      dld = dldBroker(digits);
      if (dld) { agent = true; agentsSheet().appendRow([clean(p.phone), clean(name), 'DLD register: BRN ' + dld[0] + ', ' + dld[1] + ', ' + dld[2] + ' (auto ' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd') + ')']); }
    }
    var role = clean(p.role), dev = String(p.dev || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
    if (!acc && !verified && !agent && /agent|broker/i.test(role)) {   // said so on the form
      agent = true; agentsSheet().appendRow([clean(p.phone), clean(name), 'Chose "Agent / broker" on the form (' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd') + ')']);
    }
    var rc = acc || agent || verified ? 0 : recentChecks(sh, digits, p.project, AGENT_DAYS);
    var why = [];
    if (!acc && !agent && !verified) {
      if (rc >= AGENT_LIMIT) why.push(rc + ' different projects in ' + AGENT_DAYS + ' days');
      var on = otherNames(sh, digits, name); if (on.length) why.push('this number also used the name(s): ' + on.slice(0, 4).join(', '));
      var od = otherNumbers(sh, dev, digits); if (od.length >= 2) why.push('this device also sent ' + od.length + ' other numbers: ' + od.slice(0, 4).join(', '));
    }
    var maybe = !agent && why.length > 0;
    var mn = acc === 'Premium' ? monthChecksFor(sh, digits, p.project) : 0, premOver = mn > PREMIUM_LIMIT && !!link;
    var locked = (!acc && !agent && !maybe && n > FREE_REPORTS && !!link) || premOver;
    if (locked) link = payLink(link, n);
    else if (acc) link = premLink(link);   // Premium members and existing clients get everything
    var access = premOver ? 'Premium: ' + PREMIUM_LIMIT + ' of ' + PREMIUM_LIMIT + ' used this month · AED ' + PRICE_ONE + ' for this one' :
      acc ? (acc === 'Customer' ? 'Free (existing client)' : 'Premium (' + mn + ' of ' + PREMIUM_LIMIT + ' this month)') :
      agent ? (dld ? '🚫 Registered broker (DLD) · score only' : '🚫 Agent (score only)') :
      maybe ? '⚠️ Possible agent: ' + why.join('; ') + '. Check, then use the menu' :
      (locked ? 'Payment needed (AED ' + PRICE_ONE + ' / ' + PRICE_MONTH + ' monthly)' : 'Free (' + Math.min(n, FREE_REPORTS) + ' of ' + FREE_REPORTS + ')');
    // agents and possible agents: the message carries the score only; the link stays in the sheet for Sam
    var msg = premOver ? premOverMessage(first, p.project, p.score, p.verdict, link) : resultMessage(first, p.project, p.score, p.verdict, agent || maybe ? '' : link, locked, n);
    if (agent) msg += '\n\nAre you an agent? Get full reports with your own name, photo and BRN for your clients: ' + AGENT_SITE;
    var when = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm');
    sh.appendRow([when, clean(name), clean(p.phone), clean(p.project), Number(p.score) || 0, clean(p.verdict),
                  Number(p.psf) || '', Number(p.avg) || '', clean(p.rating), link, '', 'New', n, access, role, dev]);
    var row = sh.getLastRow();
    setSend(sh, row, digits, msg);
    if (agent || maybe) sh.getRange(row, 1, 1, HEAD.length).setBackground(agent ? '#F8D7D3' : '#FFF1C2');
    if (agent) sh.getRange(row, 3).setNote((dld ? '🚫 REGISTERED BROKER (DLD register): BRN ' + dld[0] + ' · ' + dld[1] + ' · ' + dld[2] + (dld[3] ? ' · licence until ' + dld[3] : '') + '\n' : '🚫 AGENT / BROKER: this number is in your Agents list.\n') + 'Score only, no full report sent. Wrong? Use the menu: Not an agent (approve).' + (dld ? '' : agentNote(digits)));
    else if (maybe) sh.getRange(row, 3).setNote('⚠️ POSSIBLE AGENT:\n• ' + why.join('\n• ') + '\nFull report held back. Use the Stress Test menu: Mark as agent, or Not an agent (approve).');
    alertSam(clean(name), clean(p.phone), clean(p.project), p.score, clean(p.verdict), access, n, digits, sh);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {}, cb = String(p.callback || '').replace(/[^\w$]/g, '').slice(0, 60);
  if (p.a === 'pl_ics') return ContentService.createTextOutput(plIcs(p.k)).setMimeType(ContentService.MimeType.ICAL);
  if (p.a) {
    var out, lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (p.a === 'use') out = agpUse(p.t, p.p, p.c);
      else if (p.a === 'me') { var f = agpFind(p.t); out = f ? agpState(f) : { ok: false, st: 'unknown' }; if (f) { out.pid = String(f.v[14] || ''); out.img = agpImg(f.v[13]); } }
      else if (p.a === 'pic') out = agpPic(p.id);
      else out = { ok: false };
    } catch (err) { out = { ok: false, err: String(err) }; }
    finally { lock.releaseLock(); }
    var js = JSON.stringify(out);
    return cb ? ContentService.createTextOutput(cb + '(' + js + ');').setMimeType(ContentService.MimeType.JAVASCRIPT)
              : ContentService.createTextOutput(js).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput('Stress Test lead sheet is running. Leads go to: ' + book().getUrl());
}

// ---------------- Agent Pro ----------------
function agpSheet() {
  var sh = listSheet(AGP_TAB, AGP_HEAD);
  if (sh.getLastColumn() < AGP_HEAD.length) {   // tab made by an older version: add the new column titles
    sh.getRange(1, 1, 1, AGP_HEAD.length).setValues([AGP_HEAD]).setFontWeight('bold').setBackground('#0B1F3A').setFontColor('#E8CF8E');
  }
  return sh;
}
function agrSheet() { return listSheet(AGR_TAB, AGR_HEAD); }
function dstr(d) { return d instanceof Date ? Utilities.formatDate(d, 'Asia/Dubai', 'yyyy-MM-dd') : String(d || '').trim(); }
function mstr(d) { return d instanceof Date ? Utilities.formatDate(d, 'Asia/Dubai', 'yyyy-MM') : String(d || '').trim(); }
function agpTok(t) { t = String(t || '').replace(/[^A-Za-z0-9]/g, ''); return t.length >= 12 ? t.slice(0, 40) : ''; }
function agpFind(t) {
  t = agpTok(t); if (!t) return null;
  var sh = agpSheet(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]) === t) return { sh: sh, row: i + 1, v: v[i] };
  return null;
}
function agpUsed(t, month) {
  var v = agrSheet().getDataRange().getValues(), seen = {};
  for (var i = 1; i < v.length; i++) if (String(v[i][1]) === t && mstr(v[i][4]) === month && !/\(trial\)$/.test(String(v[i][2]))) seen[String(v[i][3]).toLowerCase().trim()] = 1;
  return Object.keys(seen);
}
function agpUsedAll(t) {   // every different project this agent ever ran (for the free trial)
  var v = agrSheet().getDataRange().getValues(), seen = {};
  for (var i = 1; i < v.length; i++) if (String(v[i][1]) === t) seen[String(v[i][3]).toLowerCase().trim()] = 1;
  return Object.keys(seen);
}
function agpState(f) {
  var v = f.v, today = dstr(new Date()), until = dstr(v[8]), st = String(v[7] || '');
  var plan = /unl/i.test(String(v[6])) ? 'unlimited' : 'pro';
  var isAct = /active/i.test(st), live = isAct && until && until >= today;
  if (!isAct && /yes/i.test(String(v[15])) && !/block|cancel/i.test(st)) {   // verified, not paid yet: free trial
    var tu = agpUsedAll(String(v[0])).length;
    return { ok: true, st: tu < AGENT_TRIAL ? 'trial' : 'pending', trial: 1, n: String(v[1]), ag: String(v[2]), brn: String(v[3]), ph: String(v[4]),
             plan: plan, until: '', used: tu, limit: AGENT_TRIAL, cr: 0 };
  }
  return { ok: true, st: live ? 'active' : (isAct ? 'expired' : 'pending'), n: String(v[1]), ag: String(v[2]), brn: String(v[3]), ph: String(v[4]),
           plan: plan, until: until, used: agpUsed(String(v[0]), today.slice(0, 7)).length, limit: plan === 'pro' ? AGENT_PRO_LIMIT : 0, cr: Number(v[9]) || 0 };
}
// one full report: counts each different project once per month; Pro stops at the limit unless top-up credits are left
function agpUse(t, project, client) {
  var f = agpFind(t); if (!f) return { ok: false, st: 'unknown' };
  var s = agpState(f);
  if (s.trial) {   // free trial: 3 different projects in total
    var key0 = String(project || '').toLowerCase().trim(), all = agpUsedAll(String(f.v[0])), seen0 = all.indexOf(key0) >= 0;
    if (!seen0 && all.length >= AGENT_TRIAL) { s.ok = false; s.st = 'pending'; s.need = 'pay'; return s; }
    if (!seen0) { agrSheet().appendRow([Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), String(f.v[0]), String(f.v[1]) + ' (trial)', clean(project), "'" + dstr(new Date()).slice(0, 7), clean(client)]); s.used = all.length + 1; }
    s.st = 'trial'; s.counted = !seen0; return s;
  }
  if (s.st !== 'active') return s;
  var month = dstr(new Date()).slice(0, 7), key = String(project || '').toLowerCase().trim();
  var used = agpUsed(String(f.v[0]), month), already = used.indexOf(key) >= 0;
  if (!already) {
    if (s.plan === 'pro' && used.length >= AGENT_PRO_LIMIT) {
      if (s.cr > 0) { s.cr -= 1; f.sh.getRange(f.row, 10).setValue(s.cr); }
      else { s.ok = false; s.need = 'topup'; return s; }
    }
    agrSheet().appendRow([Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), String(f.v[0]), String(f.v[1]), clean(project), "'" + month, clean(client)]);
    s.used = used.length + 1;
  }
  s.counted = !already;
  return s;
}
function agpOut(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function agpMail(e) { e = String(e || '').trim().toLowerCase(); return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length < 120 ? e : ''; }
function agpFindMail(e) {
  e = agpMail(e); if (!e) return null;
  var sh = agpSheet(), v = sh.getRange(1, 1, sh.getLastRow(), AGP_HEAD.length).getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][5]).trim().toLowerCase() === e) return { sh: sh, row: i + 1, v: v[i] };
  return null;
}
// passwords are never stored: only a salted SHA-256 (repeated 2,000 times)
function agpHash(pw, salt) {
  var h = salt + '|' + pw;
  for (var i = 0; i < 2000; i++) h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h, Utilities.Charset.UTF_8));
  return h;
}
function agpSetPw(f, pw) {
  var salt = Utilities.getUuid().replace(/-/g, '');
  f.sh.getRange(f.row, 17, 1, 2).setValues([[agpHash(pw, salt), salt]]);
}
function agpCode(f, why) {
  var code = String(Math.floor(100000 + Math.random() * 900000)), until = new Date(Date.now() + 30 * 60000).toISOString();
  f.sh.getRange(f.row, 19, 1, 3).setValues([["'" + code, until, 0]]);
  var e = String(f.v[5]).trim(), first = String(f.v[1]).split(/\s+/)[0] || 'there';
  var link = AGENT_SITE + '/?verify=' + code + '&e=' + encodeURIComponent(e);
  var title = why === 'reset' ? 'Reset your DealPro Agent password' : 'Verify your email for DealPro Agent';
  var html = '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1B2433">' +
    '<div style="background:#081830;color:#fff;padding:18px 22px;border-radius:14px 14px 0 0;font-size:20px;font-weight:bold">DealPro <span style="color:#E8CF8E">Agent</span></div>' +
    '<div style="border:1px solid #E6E1D6;border-top:0;padding:22px;border-radius:0 0 14px 14px">' +
    '<p>Hi ' + first + ',</p><p>' + (why === 'reset' ? 'Use this code to set a new password:' : 'Use this code to verify your email:') + '</p>' +
    '<p style="font-size:34px;font-weight:bold;letter-spacing:8px;color:#081830;margin:10px 0">' + code + '</p>' +
    (why === 'reset' ? '' : '<p><a href="' + link + '" style="display:inline-block;background:#C9A24A;color:#081830;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:30px">Verify my email</a></p>') +
    '<p style="color:#5B6678;font-size:13px">The code works for 30 minutes. If you didn\'t ask for this, ignore this email.</p></div></div>';
  MailApp.sendEmail({ to: e, name: 'DealPro Agent', subject: title + ': ' + code, htmlBody: html,
    body: title + '\n\nYour code: ' + code + (why === 'reset' ? '' : '\n\nOr open: ' + link) + '\n\nThe code works for 30 minutes.' });
}
function agpCodeOk(f, code) {
  var want = String(f.v[18] || '').replace(/^'/, ''), until = String(f.v[19] || ''), tries = Number(f.v[20]) || 0;
  if (!want || tries >= 5 || !until || new Date(until) < new Date()) return 'expired';
  if (String(code || '').replace(/\D/g, '') !== want) { f.sh.getRange(f.row, 21).setValue(tries + 1); return tries + 1 >= 5 ? 'expired' : 'wrong'; }
  f.sh.getRange(f.row, 19, 1, 3).setValues([['', '', 0]]);
  return 'ok';
}
function agpSession(f) {
  var v = f.sh.getRange(f.row, 1, 1, AGP_HEAD.length).getValues()[0], st = agpState({ sh: f.sh, row: f.row, v: v });
  st.t = String(v[0]); st.pid = String(v[14] || ''); st.img = agpImg(v[13]); st.em = String(v[5] || '');
  return st;
}
function agpAuth(p) {
  var a = p.a, f = agpFindMail(p.email);
  if (a === 'agent_login') {
    if (!f || !f.v[16] || agpHash(String(p.password || ''), String(f.v[17])) !== String(f.v[16])) return agpOut({ ok: false, err: 'login' });
    if (!/yes/i.test(String(f.v[15]))) { agpCode(f, 'verify'); return agpOut({ ok: false, need: 'verify' }); }
    return agpOut({ ok: true, s: agpSession(f) });
  }
  if (!f) return agpOut({ ok: false, err: a === 'agent_forgot' ? 'sent' : 'nouser' });   // forgot: don't reveal who has an account
  if (a === 'agent_verify') {
    var r = agpCodeOk(f, p.code); if (r !== 'ok') return agpOut({ ok: false, err: r });
    f.sh.getRange(f.row, 16).setValue('yes');
    return agpOut({ ok: true, s: agpSession(f) });
  }
  if (a === 'agent_resend' || a === 'agent_forgot') {
    var until = String(f.v[19] || '');
    if (until && new Date(until).getTime() - Date.now() > 29 * 60000) return agpOut({ ok: true, err: 'wait' });   // one email a minute
    agpCode(f, a === 'agent_forgot' ? 'reset' : 'verify');
    return agpOut({ ok: true });
  }
  if (a === 'agent_reset') {
    if (String(p.password || '').length < 8) return agpOut({ ok: false, err: 'short' });
    var r2 = agpCodeOk(f, p.code); if (r2 !== 'ok') return agpOut({ ok: false, err: r2 });
    agpSetPw(f, String(p.password)); f.sh.getRange(f.row, 16).setValue('yes');
    return agpOut({ ok: true, s: agpSession(f) });
  }
  return agpOut({ ok: false });
}
function agpSignup(p) {
  var t = agpTok(p.t), em = agpMail(p.email), pw = String(p.password || '');
  if (!t) return agpOut({ ok: false });
  if (agpFind(t)) return agpOut({ ok: true, need: 'verify' });
  if (!em) return agpOut({ ok: false, err: 'email' });
  if (pw.length < 8) return agpOut({ ok: false, err: 'short' });
  if (agpFindMail(em)) return agpOut({ ok: false, err: 'exists' });
  var unl = /unl/i.test(String(p.plan || '')), plan = unl ? 'Unlimited (AED ' + PRICE_AGENT_UNL + '/month)' : 'Pro (AED ' + PRICE_AGENT + '/month, ' + AGENT_PRO_LIMIT + ' projects)';
  var when = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm');
  var sh = agpSheet();
  sh.appendRow([t, clean(p.name), clean(p.agency), clean(p.brn), clean(p.phone), em, plan, 'Awaiting payment', '', 0, when, '', '', agpImg(p.photo),
                agpTok(p.pid) || Utilities.getUuid().replace(/-/g, '').slice(0, 12), '', '', '', '', '', 0]);
  var f = { sh: sh, row: sh.getLastRow() };
  f.v = sh.getRange(f.row, 1, 1, AGP_HEAD.length).getValues()[0];
  agpSetPw(f, pw);
  try { agpCode(f, 'verify'); } catch (err) { Logger.log('verify mail failed: ' + err); }
  try {
    var to = PropertiesService.getScriptProperties().getProperty('ALERT_TO') || Session.getEffectiveUser().getEmail();
    if (to) MailApp.sendEmail({ to: to, name: 'Stress Test Leads', subject: '🏢 New Agent Pro sign-up: ' + clean(p.name) + ' · ' + plan,
      body: 'New Agent Pro sign-up\n\nName: ' + clean(p.name) + '\nAgency: ' + clean(p.agency) + '\nBRN: ' + clean(p.brn) + '\nWhatsApp: ' + clean(p.phone) + '\nEmail: ' + em + '\nPlan: ' + plan +
            '\n\nWhen the Ziina payment arrives: open the sheet, tab "' + AGP_TAB + '", select the row, menu Stress Test → Agent Pro: activate / renew 1 month. They log in with their email and password.\n' + book().getUrl() });
  } catch (err) { Logger.log('agent alert failed: ' + err); }
  return agpOut({ ok: true, need: 'verify' });
}
// agent photo: a small JPEG (data URL) kept in the 'Photo' column; shown on the agent's reports
function agpImg(d) { d = String(d || ''); return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d) && d.length < 48000 ? d : ''; }
function agpPhoto(p) {
  var f = agpFind(p.t), img = agpImg(p.photo);
  if (f && img) f.sh.getRange(f.row, 14).setValue(img);
  return ContentService.createTextOutput(JSON.stringify({ ok: !!(f && img) })).setMimeType(ContentService.MimeType.JSON);
}
// the agent edits their own name, agency, BRN and WhatsApp from the portal (the token proves it's them)
function agpProfile(p) {
  var f = agpFind(p.t); if (!f) return agpOut({ ok: false });
  var n = String(p.name || '').trim(), ag = String(p.agency || '').trim(), brn = String(p.brn || '').replace(/[^0-9]/g, ''), ph = String(p.phone || '').trim();
  if (n.length < 3 || ag.length < 2 || brn.length < 3 || ph.replace(/[^0-9]/g, '').length < 8) return agpOut({ ok: false, err: 'fields' });
  var old = [String(f.v[1]), String(f.v[2]), String(f.v[3]), String(f.v[4])];
  f.sh.getRange(f.row, 2, 1, 4).setValues([[clean(n), clean(ag), clean(brn), clean(ph)]]);
  if (old[3] !== brn && old[3] !== '') {   // a BRN change is worth a note for Sam
    var note = String(f.v[12] || ''); f.sh.getRange(f.row, 13).setValue((note ? note + ' | ' : '') + 'BRN changed ' + old[3] + ' → ' + brn + ' (' + dstr(new Date()) + ')');
  }
  return agpOut({ ok: true, s: agpSession(f) });
}
// ---------- Ask DealPro AI: agents' technical questions about Dubai off-plan, answered through the OpenAI API ----------
// Setup (once): Apps Script > Project Settings > Script properties > add OPENAI_API_KEY = your key from platform.openai.com
// Optional: OPENAI_MODEL (default gpt-4o-mini), ASK_DAILY_LIMIT (default 30 a day; 5 a day on the free trial).
var ASK_TAB = 'Agent questions', ASK_HEAD = ['Date (Dubai)', 'Token', 'Agent', 'Question', 'Source', 'Question ID', 'Answer (start)'];
// Source: "Library qNNN" = answered instantly from the Q&A library (checklist/data/faq.json); "New" = not in the library yet.
// Every week the "New" questions are answered and added to the library; agents see "Your question has been answered" by Question ID.
var ASK_SYSTEM = [
  'You are the AI Expert Broker inside DealPro Agent, a tool for licensed real estate agents in Dubai.',
  'Answer technical questions about Dubai OFF-PLAN real estate: DLD and RERA rules and fees, Oqood and title deeds, escrow accounts,',
  'payment plans, post-handover plans, mortgages for off-plan, golden visa through property, assignment / resale before handover and NOC fees,',
  'service charges, handover and snagging, developer track records, yields and how to present data to clients, objection handling and closing.',
  'Rules: answer for an agent, practical and concise (short paragraphs or bullets, under 250 words unless asked for more).',
  'If DealPro library notes are given, prefer them; they are verified. Give figures only when they are well established (for example the 4% DLD fee),',
  'and say when a rule or fee may have changed and should be confirmed on the official source (dubailand.gov.ae, the Dubai REST app, the developer or the bank).',
  'Never invent project-specific facts (prices, completion %, escrow numbers): tell the agent to run the project in DealPro or check DLD.',
  'You are not a lawyer or financial adviser: for legal disputes or tax, say a specialist should confirm.',
  'If the question is not about real estate, politely say you only answer Dubai property questions.'
].join(' ');
function askSheet() { return listSheet(ASK_TAB, ASK_HEAD); }
function askId() { var c = 'abcdefghjkmnpqrstuvwxyz23456789', s = ''; for (var i = 0; i < 8; i++) s += c.charAt(Math.floor(Math.random() * c.length)); return s; }
function agpAsk(p) {
  var f = agpFind(p.t); if (!f) return agpOut({ ok: false, err: 'login' });
  var st = agpState(f); if (st.st !== 'active' && st.st !== 'trial') return agpOut({ ok: false, err: 'plan' });
  var q = String(p.q || '').trim().slice(0, 1200); if (q.length < 3) return agpOut({ ok: false, err: 'empty' });
  var now = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), sh = askSheet();
  if (p.lib) { sh.appendRow([now, String(f.v[0]), String(f.v[1]), clean(q), 'Library ' + clean(String(p.lib).slice(0, 10)), '', '']); return agpOut({ ok: true, lib: 1 }); }
  var props = PropertiesService.getScriptProperties(), key = props.getProperty('OPENAI_API_KEY');
  var limit = st.st === 'trial' ? 5 : (Number(props.getProperty('ASK_DAILY_LIMIT')) || 30);
  var day = now.slice(0, 10), v = sh.getDataRange().getValues(), used = 0;
  for (var i = 1; i < v.length; i++) if (String(v[i][1]) === String(f.v[0]) && String(v[i][0]).slice(0, 10) === day && String(v[i][4]) === 'New') used++;
  if (used >= limit) return agpOut({ ok: false, err: 'limit', limit: limit });
  var qid = askId(), a = '';
  if (key) {
    var msgs = [{ role: 'system', content: ASK_SYSTEM }];
    var ctx = String(p.ctx || '').slice(0, 4000); if (ctx) msgs.push({ role: 'system', content: 'DealPro library notes (verified, may be only partly related):\n' + ctx });
    try { (JSON.parse(p.h || '[]') || []).slice(-6).forEach(function (m) { if (m && (m.r === 'user' || m.r === 'assistant')) msgs.push({ role: m.r, content: String(m.c || '').slice(0, 1500) }); }); } catch (x) {}
    msgs.push({ role: 'user', content: q });
    try {
      var r = UrlFetchApp.fetch('https://api.openai.com/v1/chat/completions', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + key }, payload: JSON.stringify({ model: props.getProperty('OPENAI_MODEL') || 'gpt-4o-mini', messages: msgs, max_tokens: 700, temperature: 0.3 }) });
      var j = {}; try { j = JSON.parse(r.getContentText()); } catch (x) {}
      if (r.getResponseCode() === 200 && j.choices && j.choices[0]) a = String(j.choices[0].message.content || '').trim();
    } catch (x) {}
  }
  sh.appendRow([now, String(f.v[0]), String(f.v[1]), clean(q), 'New', qid, clean(a.slice(0, 280))]);
  return agpOut({ ok: true, a: a, qid: qid, pending: true, left: Math.max(0, limit - used - 1), limit: limit });
}
// public photo lookup for a client opening a shared report (by Public ID, never by the private token)
function agpPic(id) {
  id = agpTok(id); if (!id) return { ok: false };
  var v = agpSheet().getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][14]) === id) return { ok: true, img: agpImg(v[i][13]), act: agpState({ sh: null, row: i + 1, v: v[i] }).st === 'active' };
  return { ok: false };
}
function agpSelected() {
  var sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== AGP_TAB) throw new Error('Open the "' + AGP_TAB + '" tab and select the agent\'s row first.');
  var row = sh.getActiveRange().getRow();
  if (row < 2) throw new Error('Select an agent row (not the header).');
  return { sh: sh, row: row, v: sh.getRange(row, 1, 1, AGP_HEAD.length).getValues()[0] };
}
function agpActivate() {
  var f = agpSelected(), today = dstr(new Date()), cur = dstr(f.v[8]);
  // Renewal discount for agents who paid before: renew on/before the end date = 50% off, within 7 days after = 25% off, later = full.
  var unl0 = /unl/i.test(String(f.v[6])), full = unl0 ? PRICE_UNL : PRICE_PRO, tier = 0;
  if (cur && /active|expired/i.test(String(f.v[7])) && cur < '2090') {
    var g = new Date(cur + 'T12:00:00'); g.setDate(g.getDate() + 7);
    tier = today <= cur ? 50 : today <= dstr(g) ? 25 : 0;
  }
  var amt = tier === 50 ? (unl0 ? 149 : 99) : tier === 25 ? (unl0 ? 224 : 149) : full;
  try {
    var ui = SpreadsheetApp.getUi(), ans = ui.prompt('Amount paid (AED)', (tier ? tier + '% renewal discount applies (plan ended ' + cur + '). ' : 'Full price. ') +
      'Change it if the agent paid a different amount (e.g. paid on time but you activate late).', ui.ButtonSet.OK_CANCEL);
    if (ans.getSelectedButton() !== ui.Button.OK) return;
    var typed = Number(String(ans.getResponseText()).replace(/[^0-9.]/g, '')); if (typed > 0) amt = typed;
  } catch (err) { /* no UI (run from the editor): use the computed amount */ }
  var base = cur && cur > today && /active/i.test(String(f.v[7])) ? new Date(cur + 'T12:00:00') : new Date();
  base.setMonth(base.getMonth() + 1);
  var until = Utilities.formatDate(base, 'Asia/Dubai', 'yyyy-MM-dd');
  f.sh.getRange(f.row, 8).setValue('Active');
  f.sh.getRange(f.row, 9).setValue("'" + until);
  var digits = String(f.v[4]).replace(/[^0-9]/g, ''), first = String(f.v[1]).split(/\s+/)[0] || 'there';
  var msg = 'Hi ' + first + ', your ' + (/unl/i.test(String(f.v[6])) ? 'Agent Unlimited' : 'Agent Pro') + ' is active until ' + until + '. ✅\n\n' +
    'Log in at ' + AGENT_SITE + ' with your email and password.\n\n' +
    'Type any project and the full report opens with your name, agency and BRN, ready to send to your client.';
  if (digits.length >= 8) f.sh.getRange(f.row, 12).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('📲 Send link').setLinkUrl('https://wa.me/' + digits + '?text=' + encodeURIComponent(msg)).build());
  f.sh.getRange(f.row, 1, 1, AGP_HEAD.length).setBackground('#E8F8EE');
  var unl = unl0, disc = amt < full ? ' · renewal discount ' + Math.round(100 - amt / full * 100) + '% (full price AED ' + full + ')' : '';
  var rn = agpReceipt(f, (unl ? 'Agent Unlimited, 1 month' : 'Agent Pro, 1 month (30 projects)') + disc, amt, 'Valid until ' + until);
  SpreadsheetApp.getActive().toast('Active until ' + until + '. ' + (rn ? 'Receipt ' + rn + ' emailed. ' : 'No email on file: no receipt sent. ') + 'Tap "📲 Send link" in this row to send the portal link.');
}
// Sam's own master access: Agent Unlimited, active until 2099, on his number. Running it again re-sends the same link.
var MASTER_PHONE = '+971528728248', MASTER_NAME = 'Sam Surya Tamang', MASTER_AGENCY = 'SamSurya Realty';
function agpMaster() {
  var sh = agpSheet(), v = sh.getDataRange().getValues(), row = 0, t = '';
  for (var i = 1; i < v.length; i++) if (key9(v[i][4]) === key9(MASTER_PHONE) && /master/i.test(String(v[i][6]))) { row = i + 1; t = String(v[i][0]); break; }
  if (!row) {
    t = (Utilities.getUuid() + Utilities.getUuid()).replace(/[^A-Za-z0-9]/g, '').slice(0, 28);
    sh.appendRow([t, MASTER_NAME, MASTER_AGENCY, '', "'" + MASTER_PHONE, '', 'Unlimited (master)', 'Active', "'2099-12-31", 0,
                  Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), '', 'Master access for Sam: never expires, no limits. Put your BRN in column D if you want it on reports.', '',
                  Utilities.getUuid().replace(/-/g, '').slice(0, 12)]);
    row = sh.getLastRow();
  } else {
    sh.getRange(row, 8).setValue('Active'); sh.getRange(row, 9).setValue("'2099-12-31");
  }
  var me = ''; try { me = Session.getEffectiveUser().getEmail(); } catch (err) {}
  if (me && !sh.getRange(row, 6).getValue()) sh.getRange(row, 6).setValue(me.toLowerCase());
  sh.getRange(row, 16).setValue('yes');
  try { sh.getRange(row, 1, 1, AGP_HEAD.length).setBackground('#FFF4D6'); } catch (err) {}
  if (!inList(customersSheet(), MASTER_PHONE)) customersSheet().appendRow(["'" + MASTER_PHONE, MASTER_NAME, 'Master (Sam): full reports, no limits']);
  var link = AGENT_SITE + '/?t=' + t;
  sh.getRange(row, 12).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('📲 Send link').setLinkUrl('https://wa.me/' + MASTER_PHONE.replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent('👑 My DealPro Agent master access (keep private): ' + link)).build());
  Logger.log('👑 YOUR MASTER LINK (keep private): ' + link + '  ·  or log in at ' + AGENT_SITE + ' with ' + sh.getRange(row, 6).getValue() + ' (first time: tap "Forgot password" to set one)');
  try { SpreadsheetApp.getUi().alert('👑 Master agent access', 'Your private link (open it once on each phone/laptop you use):\n\n' + link + '\n\nUnlimited projects, never expires. Tap "📲 Send link" in your row to WhatsApp it to yourself. Keep it private: it works like a password.', SpreadsheetApp.getUi().ButtonSet.OK); } catch (err) { /* run from the editor: the link is in the Execution log */ }
  return link;
}
function agpTopup() {
  var f = agpSelected(), n = (Number(f.v[9]) || 0) + 1;
  f.sh.getRange(f.row, 10).setValue(n);
  var rn = agpReceipt(f, 'Agent Pro top-up: 1 extra project', PRICE_ONE, 'Added to this month\'s allowance');
  SpreadsheetApp.getActive().toast('Top-up added. ' + n + ' extra project' + (n === 1 ? '' : 's') + ' available.' + (rn ? ' Receipt ' + rn + ' emailed.' : ''));
}

// ---------- Receipts: a dated receipt emailed to the agent after every payment you record from the menu ----------
// Seller details and prices. Prices must match checklist/data/pay.json. Not VAT-registered yet: when you register, set
// Script property VAT_TRN = your TRN and the receipt switches to a tax invoice showing 5% VAT included.
var SELLER = 'SURYA TAMANG Marketing Management', SELLER_LIC = 'Trader Licence 1661461 · Department of Economy and Tourism, Dubai';
var PRICE_PRO = 199, PRICE_UNL = 299, PRICE_ONE = 19;
var RCPT_TAB = 'Receipts', RCPT_HEAD = ['Receipt no.', 'Date (Dubai)', 'Token', 'Agent', 'Email', 'Item', 'Amount (AED)', 'VAT (AED)', 'Note'];
function agpReceipt(f, item, amount, note) {
  var to = agpMail(f.v[5]); if (!to) return '';
  var sh = listSheet(RCPT_TAB, RCPT_HEAD), now = new Date(), yr = Utilities.formatDate(now, 'Asia/Dubai', 'yyyy');
  var n = 0, v = sh.getDataRange().getValues(); for (var i = 1; i < v.length; i++) if (String(v[i][0]).indexOf('DPA-' + yr + '-') === 0) n++;
  var no = 'DPA-' + yr + '-' + ('0000' + (n + 1)).slice(-4), date = Utilities.formatDate(now, 'Asia/Dubai', 'd MMMM yyyy');
  var trn = PropertiesService.getScriptProperties().getProperty('VAT_TRN') || '', vat = trn ? Math.round(amount * 5 / 105 * 100) / 100 : 0;
  var row = function (a, b) { return '<tr><td style="padding:6px 0;color:#5B6678">' + a + '</td><td style="padding:6px 0;text-align:right;font-weight:700">' + b + '</td></tr>'; };
  var html = '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1B2433">' +
    '<div style="background:#081830;color:#fff;padding:18px 20px;border-radius:14px 14px 0 0"><b style="font-size:20px">DealPro <span style="color:#E8CF8E">Agent</span></b><br><span style="color:#B9C4D6">' + (trn ? 'Tax invoice' : 'Payment receipt') + '</span></div>' +
    '<div style="border:1px solid #E6E1D6;border-top:0;padding:18px 20px;border-radius:0 0 14px 14px"><table style="width:100%;border-collapse:collapse;font-size:14px">' +
    row('Receipt no.', no) + row('Date', date) + row('Billed to', clean(f.v[1]) + (f.v[2] ? ' · ' + clean(f.v[2]) : '') + (f.v[3] ? ' · BRN ' + clean(f.v[3]) : '')) +
    row('Item', item) + row('Note', note) + (trn ? row('VAT 5% (included)', 'AED ' + vat.toFixed(2)) : '') +
    '<tr><td style="padding:10px 0;border-top:2px solid #081830;font-weight:700">Total paid</td><td style="padding:10px 0;border-top:2px solid #081830;text-align:right;font-weight:900;font-size:18px">AED ' + amount.toFixed(2) + '</td></tr></table>' +
    '<p style="font-size:13px;color:#5B6678">Paid by card / Apple Pay through Ziina. ' + (trn ? 'TRN ' + trn + '.' : 'The seller is not registered for VAT: no VAT was charged.') + '</p>' +
    '<p style="font-size:12px;color:#8A93A3;border-top:1px solid #EEE;padding-top:10px">' + SELLER + ' · ' + SELLER_LIC + '<br>' + AGENT_SITE.replace('https://', '') + ' · Terms, refunds and contact: ' + AGENT_SITE + '/legal/</p></div></div>';
  try {
    MailApp.sendEmail({ to: to, name: 'DealPro Agent', subject: 'Your DealPro Agent receipt ' + no, htmlBody: html,
      body: 'DealPro Agent receipt ' + no + '\nDate: ' + date + '\nItem: ' + item + '\nTotal paid: AED ' + amount.toFixed(2) + '\n' + (trn ? 'TRN ' + trn : 'Not VAT-registered: no VAT charged.') + '\n' + SELLER + ' · ' + SELLER_LIC });
  } catch (err) { Logger.log('receipt failed: ' + err); return ''; }
  sh.appendRow([no, Utilities.formatDate(now, 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), String(f.v[0]), String(f.v[1]), to, item, amount, vat, note]);
  return no;
}

// ---------- Contact & complaints form (dealproagent.com/legal/contact/) ----------
var CONTACT_TAB = 'Contact & complaints', CONTACT_HEAD = ['Ref', 'Date (Dubai)', 'Name', 'Email', 'WhatsApp', 'Topic', 'Message', 'Status'];
function agpContact(p) {
  var msg = String(p.msg || '').trim().slice(0, 3000), mail = agpMail(p.email);
  if (msg.length < 5 || !mail) return agpOut({ ok: false, err: 'fields' });
  if (String(p.hp || '')) return agpOut({ ok: true, ref: 'OK' });   // honeypot: bots fill the hidden field
  var sh = listSheet(CONTACT_TAB, CONTACT_HEAD), v = sh.getDataRange().getValues(), today = dstr(new Date()), same = 0;
  for (var i = 1; i < v.length; i++) if (String(v[i][3]) === mail && String(v[i][1]).slice(0, 10) === today) same++;
  if (same >= 5) return agpOut({ ok: false, err: 'limit' });
  var ref = 'C' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyMMdd') + '-' + ('00' + v.length).slice(-3), topic = clean(String(p.topic || 'Question').slice(0, 40));
  sh.appendRow([ref, Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), clean(String(p.name || '').slice(0, 80)), mail, clean(String(p.ph || '').slice(0, 25)), topic, clean(msg), 'New']);
  try {
    var to = PropertiesService.getScriptProperties().getProperty('ALERT_TO') || Session.getEffectiveUser().getEmail();
    if (to) MailApp.sendEmail({ to: to, replyTo: mail, name: 'DealPro Agent', subject: '📩 ' + topic + ' ' + ref + ': ' + clean(String(p.name || mail)), body: 'Topic: ' + topic + '\nFrom: ' + clean(String(p.name || '')) + ' <' + mail + '> ' + clean(String(p.ph || '')) + '\n\n' + msg + '\n\nReply to this email to answer them. Logged in the "' + CONTACT_TAB + '" tab.' });
    MailApp.sendEmail({ to: mail, name: 'DealPro Agent', subject: 'We received your message (' + ref + ')', body: 'Hi ' + (clean(String(p.name || '')).split(' ')[0] || 'there') + ',\n\nThanks for contacting DealPro Agent. Your reference is ' + ref + '. We reply within 3 working days.\n\nYour message:\n' + msg + '\n\n' + SELLER + ' · ' + SELLER_LIC });
  } catch (err) { Logger.log('contact mail failed: ' + err); }
  return agpOut({ ok: true, ref: ref });
}

// Buyer "Call me back" / "Keep me posted" forms on samsuryarealty.com (assets/site.js). Tab "Callbacks"; emails Sam.
var CB_TAB = 'Callbacks', CB_HEAD = ['Ref', 'Date (Dubai)', 'Name', 'WhatsApp', 'Email', 'Ready to buy', 'Interested in', 'Call on (date)', 'Time (Dubai)', 'Message', 'Page', 'Form', 'Status'];
function ssCallback(p) {
  if (String(p.hp || '')) return agpOut({ ok: true, ref: 'OK' });   // honeypot
  var name = clean(String(p.name || '').slice(0, 80)), phone = clean(String(p.phone || '').slice(0, 25)), digits = phone.replace(/[^0-9]/g, ''), mail = agpMail(p.email);
  if (name.length < 2 || (digits.length < 8 && !mail)) return agpOut({ ok: false, err: 'fields' });
  var sh = listSheet(CB_TAB, CB_HEAD), v = sh.getDataRange().getValues(), today = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd'), same = 0;
  for (var i = 1; i < v.length; i++) if (String(v[i][1]).slice(0, 10) === today && ((digits && String(v[i][3]).replace(/[^0-9]/g, '') === digits) || (mail && String(v[i][4]) === mail))) same++;
  if (same >= 5) return agpOut({ ok: false, err: 'limit' });
  var ref = 'CB' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyMMdd') + '-' + ('00' + v.length).slice(-3);
  var page = String(p.page || ''); if (!/^https:\/\/(www\.)?samsuryarealty\.com\//.test(page)) page = '';
  var f = { ready: clean(String(p.ready || '').slice(0, 60)), interest: clean(String(p.interest || '').slice(0, 160)), date: clean(String(p.date || '').slice(0, 10)), time: clean(String(p.time || '').slice(0, 20)), msg: clean(String(p.msg || '').slice(0, 800)), src: p.src === 'popup' ? 'Before-you-go box' : 'Call-me-back form' };
  sh.appendRow([ref, Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'), name, phone, mail, f.ready, f.interest, f.date, f.time, f.msg, page, f.src, 'New']);
  try {
    var to = PropertiesService.getScriptProperties().getProperty('ALERT_TO') || Session.getEffectiveUser().getEmail();
    var wa = digits.length >= 8 ? 'https://wa.me/' + digits : '';
    var o = { to: to, name: 'SamSurya Realty website', subject: '📞 Callback request ' + ref + ': ' + name + (f.ready ? ' · ready ' + f.ready : '') + (f.date ? ' · call ' + f.date + ' ' + f.time : ''),
      body: 'New ' + f.src + ' on samsuryarealty.com\n\nName: ' + name + '\nWhatsApp/phone: ' + (phone || '-') + (wa ? '  (' + wa + ')' : '') + '\nEmail: ' + (mail || '-') +
        '\nReady to buy: ' + (f.ready || '-') + '\nInterested in: ' + (f.interest || '-') + '\nCall on: ' + (f.date || '-') + ' ' + (f.time ? f.time + ' Dubai' : '') +
        '\nMessage: ' + (f.msg || '-') + '\nPage: ' + (page || '-') + '\n\nLogged in the "' + CB_TAB + '" tab (' + ref + ').' };
    if (mail) o.replyTo = mail;
    if (to) MailApp.sendEmail(o);
    if (mail) MailApp.sendEmail({ to: mail, name: 'Sam Surya · SamSurya Realty', subject: 'Got it, ' + (name.split(' ')[0] || 'there') + ': I\'ll be in touch (' + ref + ')',
      body: 'Hi ' + (name.split(' ')[0] || 'there') + ',\n\nThanks for leaving your details on samsuryarealty.com. ' + (f.date ? 'My team or I will call you on ' + f.date + (f.time ? ' (' + f.time + ' Dubai time)' : '') + '.' : 'I\'ll keep you posted with new Dubai off-plan launches and guides.') +
        '\n\nNeed me sooner? WhatsApp me: https://wa.me/971528728248\nFree tools: https://samsuryarealty.com/checklist/ (Off-Plan Stress Test) · https://samsuryarealty.com/picks/\n\nSam Surya Tamang\nPrincipal Property Advisor · Dubai broker BRN 58987 · @SamtheRealRealtor\n\nReply STOP to this email and I won\'t contact you again.' });
  } catch (err) { Logger.log('callback mail failed: ' + err); }
  return agpOut({ ok: true, ref: ref });
}

// Email alert to the sheet owner for every new lead (shows as a Gmail notification on the phone)
function alertSam(name, phone, project, score, verdict, access, n, digits, sh) {
  try {
    var to = PropertiesService.getScriptProperties().getProperty('ALERT_TO') || Session.getEffectiveUser().getEmail();
    if (!to) { Logger.log('alert: no email address. Run testAlert once in the editor.'); return; }
    var wa = digits.length >= 8 ? 'https://wa.me/' + digits : '';
    var subject = '🔔 New Stress Test lead: ' + (name || 'Someone') + ' · ' + (project || 'project') + ' · ' + (score || '?') + '/100';
    var body = 'New lead from the Off-Plan Stress Test\n\n' +
      'Name: ' + (name || '-') + '\nWhatsApp: ' + (phone || '-') + (wa ? '  (' + wa + ')' : '') +
      '\nProject: ' + (project || '-') + '\nScore: ' + (score || '-') + '/100 · ' + (verdict || '') +
      '\nAccess: ' + access + '\nProjects checked by this number: ' + n +
      '\n\nOpen the sheet: ' + sh.getParent().getUrl() + '\nTap "📲 Send result" in the new row to send the report.';
    MailApp.sendEmail({ to: to, subject: subject, body: body, name: 'Stress Test Leads' });
  } catch (err) { Logger.log('alert failed: ' + err); }
}

// Run this ONCE from the Apps Script editor (choose testAlert, press Run): it asks Google for the
// "send email" permission, remembers your address for the alerts and sends you a test email.
function testAlert() {
  var to = Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail();
  if (!to) throw new Error('Google did not give the script your email address.');
  PropertiesService.getScriptProperties().setProperty('ALERT_TO', to);
  MailApp.sendEmail({ to: to, subject: '🔔 Test: Stress Test lead alerts are on', body: 'Lead alerts are working. Every new Stress Test lead will email you like this.', name: 'Stress Test Leads' });
  Logger.log('Test alert sent. Emails left today: ' + MailApp.getRemainingDailyQuota());
}

// ---------------- Wealth Path Planner (free goal dashboard at planner.samsuryarealty.com) ----------------
// Accounts in tab "Planner users": email + password (salted hash), email codes for verify/reset, the user's
// dashboard data as JSON split over the Data 1–8 columns. Sam (ALERT_TO email, or "yes" in the Admin column)
// sees everyone in the Admin tab of the Planner and can leave each person a note.
var PL_TAB = 'Planner users', PL_SITE = 'https://planner.samsuryarealty.com', PL_CHUNK = 45000, PL_CHUNKS = 8;
var PL_HEAD = ['Token (keep private)', 'Name', 'Email', 'WhatsApp', 'Level', 'Stage', 'Goal', 'Signed up', 'Last active', 'Email verified',
               'Password (scrambled)', 'Salt', 'Email code', 'Code valid until', 'Code tries', 'Admin', "Sam's note", 'Progress',
               'Data 1', 'Data 2', 'Data 3', 'Data 4', 'Data 5', 'Data 6', 'Data 7', 'Data 8', 'Calendar key', 'Last reminder',
               'Studio', 'Studio device', 'Studio device name', 'Studio paid until', 'Studio company', 'Studio device changed', 'Studio AI writer', 'Studio AI terms accepted', 'Login issued'];
// Reels Studio (teleprompter + camera) access, per member: Studio = free | paid | off (blank = not registered).
// One device per member: the first device that opens the Studio is linked; the member can move it to a new phone
// once every STUDIO_SWITCH_DAYS days, Sam can reset it any time from the Admin tab.
var STUDIO_SWITCH_DAYS = 30;
function plSheet() {
  var sh = listSheet(PL_TAB, PL_HEAD);
  if (sh.getLastColumn() < PL_HEAD.length) sh.getRange(1, 1, 1, PL_HEAD.length).setValues([PL_HEAD]).setFontWeight('bold').setBackground('#0B1F3A').setFontColor('#E8CF8E');
  return sh;
}
function plRows() { var sh = plSheet(), n = sh.getLastRow(); return { sh: sh, v: n > 1 ? sh.getRange(1, 1, n, PL_HEAD.length).getValues() : [PL_HEAD] }; }
function plFindMail(e) {
  e = agpMail(e); if (!e) return null; var r = plRows();
  for (var i = 1; i < r.v.length; i++) if (String(r.v[i][2]).trim().toLowerCase() === e) return { sh: r.sh, row: i + 1, v: r.v[i] };
  return null;
}
// logins expire (audit H1, Sam 19 Dec 2026): members every 90 days, admins every 30; the next password login issues a new token
var PL_LIFE_DAYS = 90, PL_LIFE_ADMIN_DAYS = 30, PL_ISS_COL = 37;
function plIssued(f) { var v = f.v[PL_ISS_COL - 1], n = v instanceof Date ? v.getTime() : Number(v) || Date.parse(String(v || '')) || 0;
  if (!n) { n = Date.now(); f.sh.getRange(f.row, PL_ISS_COL).setValue(new Date(n)); f.v[PL_ISS_COL - 1] = new Date(n); } return n; }
function plExpired(f) { var life = (plAdmin(f) ? PL_LIFE_ADMIN_DAYS : PL_LIFE_DAYS) * 864e5; return Date.now() - plIssued(f) > life; }
function plRotate(f) { var t = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40);
  f.sh.getRange(f.row, 1).setValue(t); f.sh.getRange(f.row, PL_ISS_COL).setValue(new Date()); f.v[0] = t; f.v[PL_ISS_COL - 1] = new Date(); return t; }
function plFindTok(t, keepOld) {
  t = agpTok(t); if (!t) return null; var r = plRows();
  for (var i = 1; i < r.v.length; i++) if (String(r.v[i][0]) === t) { var f = { sh: r.sh, row: i + 1, v: r.v[i] }; if (!keepOld && plExpired(f)) return null; return f; }
  return null;
}
function plAdmin(f) {
  if (!f) return false; if (/yes/i.test(String(f.v[15]))) return true;
  var to = String(PropertiesService.getScriptProperties().getProperty('ALERT_TO') || '').toLowerCase();
  return !!to && String(f.v[2]).trim().toLowerCase() === to;
}
function plNow() { return Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm'); }
function plSetPw(f, pw) { var salt = Utilities.getUuid().replace(/-/g, ''); f.sh.getRange(f.row, 11, 1, 2).setValues([[agpHash(pw, salt), salt]]); }
function plCode(f, why) {
  var code = String(Math.floor(100000 + Math.random() * 900000)), until = new Date(Date.now() + 30 * 60000).toISOString();
  f.sh.getRange(f.row, 13, 1, 3).setValues([["'" + code, until, 0]]);
  var e = String(f.v[2]).trim(), first = String(f.v[1]).split(/\s+/)[0] || 'there';
  var link = PL_SITE + '/?verify=' + code + '&e=' + encodeURIComponent(e);
  var title = why === 'reset' ? 'Reset your Wealth Path Planner password' : 'Verify your email for your Wealth Path Planner';
  var html = '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1B2433">' +
    '<div style="background:#050B18;color:#fff;padding:18px 22px;border-radius:14px 14px 0 0;font-size:20px;font-weight:bold">🧭 Wealth Path <span style="color:#F3DC97">Planner</span></div>' +
    '<div style="border:1px solid #E6E1D6;border-top:0;padding:22px;border-radius:0 0 14px 14px">' +
    '<p>Hi ' + first + ',</p><p>' + (why === 'reset' ? 'Use this code to set a new password:' : 'Welcome! Use this code to verify your email:') + '</p>' +
    '<p style="font-size:34px;font-weight:bold;letter-spacing:8px;color:#0B1F3A;margin:10px 0">' + code + '</p>' +
    (why === 'reset' ? '' : '<p><a href="' + link + '" style="display:inline-block;background:#d4af37;color:#0B1F3A;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:30px">Verify my email</a></p>') +
    '<p style="color:#5B6678;font-size:13px">The code works for 30 minutes. If you didn\'t ask for this, ignore this email.</p>' +
    '<p style="color:#5B6678;font-size:13px">Sam Surya · SamSurya Realty · WhatsApp +971 52 872 8248</p></div></div>';
  MailApp.sendEmail({ to: e, name: 'Sam Surya · Wealth Path Planner', subject: title + ': ' + code, htmlBody: html,
    body: title + '\n\nYour code: ' + code + (why === 'reset' ? '' : '\n\nOr open: ' + link) + '\n\nThe code works for 30 minutes.' });
}
function plCodeOk(f, code) {
  var want = String(f.v[12] || '').replace(/^'/, ''), until = String(f.v[13] || ''), tries = Number(f.v[14]) || 0;
  if (!want || tries >= 5 || !until || new Date(until) < new Date()) return 'expired';
  if (String(code || '').replace(/\D/g, '') !== want) { f.sh.getRange(f.row, 15).setValue(tries + 1); return tries + 1 >= 5 ? 'expired' : 'wrong'; }
  f.sh.getRange(f.row, 13, 1, 3).setValues([['', '', 0]]);
  return 'ok';
}
function plData(v) { var s = ''; for (var i = 0; i < PL_CHUNKS; i++) s += String(v[18 + i] || ''); try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; } }
function plSession(f) {
  var v = f.sh.getRange(f.row, 1, 1, PL_HEAD.length).getValues()[0];
  f.sh.getRange(f.row, 9).setValue(plNow());
  var ck = String(v[26] || ''); if (!ck) { ck = Utilities.getUuid().replace(/-/g, '').slice(0, 24); f.sh.getRange(f.row, 27).setValue(ck); }
  plEnsureTrigger();
  return { t: String(v[0]), name: String(v[1]), em: String(v[2]), ph: String(v[3]), admin: plAdmin({ v: v }), note: String(v[16] || ''), ck: ck, d: plData(v), st: stInfo(v) };
}
function stInfo(v) { return { acc: String(v[28] || ''), dn: String(v[30] || ''), until: stDate(v[31]), co: String(v[32] || ''), ai: String(v[34] || ''), aiok: String(v[35] || '') }; }
function stDate(x) { if (!x) return ''; var d = x instanceof Date ? x : new Date(x); return isNaN(d) ? String(x) : Utilities.formatDate(d, 'Asia/Dubai', 'yyyy-MM-dd'); }
function stActive(v) {
  var acc = String(v[28] || '');
  if (acc === 'free') return 'ok';
  if (acc === 'paid') { var u = stDate(v[31]); return !u || u >= Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd') ? 'ok' : 'expired'; }
  return acc === 'off' ? 'off' : acc === 'pending' ? 'pending' : 'reg';   // pending = registered, waiting for Sam's approval (8 Dec 2026)
}
// Studio: idea -> reel script (up to 3 minutes) written by Claude (ANTHROPIC_API_KEY in Script properties; falls back to OPENAI_API_KEY).
// STUDIO_IDEAS_DAILY scripts per member per day; every request is logged in tab "Studio ideas".
var STUDIO_IDEAS_DAILY = 10;
var STUDIO_SYSTEM = [
  'You write short-form vertical video scripts (Instagram Reels, TikTok, YouTube Shorts) that a person reads to camera on a teleprompter.',
  'Most users are Dubai real estate agents and investors; frame property topics through what they mean for buyers and investors in Dubai and the UAE, unless the idea is clearly about something else.',
  'Rules:',
  '- Length: stay within the requested length at about 2.6 spoken words per second. Never longer than 3 minutes (about 450 words).',
  '- Write the way people talk, not read: short sentences, one short line per breath, an empty line between parts. A natural "I mean", "you know" or a pause (…) now and then is fine.',
  '- Open with a strong hook in the first 3 seconds, give real value in the middle, and end with a call to action that creates curiosity, asks the viewer\'s opinion, and asks them to save and share. The spoken CTA never asks people to comment a keyword.',
  '- Be accurate. Do not invent statistics, prices, dates, laws or project facts. If a number is needed and was not given, write [CHECK: what to confirm] so the user fills it in.',
  '- No guarantees of returns, no fake urgency, no misleading claims. Mention costs only briefly.',
  '- Also write 5 different hook lines (3 to 8 seconds each) the user can record as alternative openings.',
  'Reply with JSON only, no other text: {"title": "short title", "hooks": ["...", "...", "...", "...", "..."], "script": "the full spoken script with \\n line breaks", "notes": "one or two lines: what to show on screen or what to check"}'
].join('\n');
function stIdeaSheet() { return listSheet('Studio ideas', ['Date (Dubai)', 'Token', 'Name', 'Idea', 'Length', 'Type', 'Title', 'Used via']); }
function stIdea(p) {
  var f = plFindTok(p.t); if (!f) return agpOut({ ok: false, err: 'auth' });
  var adm = plAdmin(f); if (!adm) return agpOut({ ok: false, err: 'own' });   // members use their own Claude app / API key (external, their own cost)
  var idea = String(p.idea || '').trim().slice(0, 1500); if (idea.length < 5) return agpOut({ ok: false, err: 'empty' });
  var secs = Math.max(15, Math.min(180, Number(p.secs) || 60)), type = String(p.type || '').slice(0, 40), lang = String(p.lang || 'English').slice(0, 30);
  var now = plNow(), day = now.slice(0, 10), sh = stIdeaSheet(), v = sh.getDataRange().getValues(), used = 0;
  for (var i = 1; i < v.length; i++) if (String(v[i][1]) === String(f.v[0]) && String(v[i][0]).slice(0, 10) === day) used++;
  if (!adm && used >= STUDIO_IDEAS_DAILY) return agpOut({ ok: false, err: 'limit', limit: STUDIO_IDEAS_DAILY });
  var props = PropertiesService.getScriptProperties(), ak = props.getProperty('ANTHROPIC_API_KEY'), ok = props.getProperty('OPENAI_API_KEY');
  if (!ak && !ok) return agpOut({ ok: false, err: 'nokey' });
  var user = 'Idea: ' + idea + '\nVideo type: ' + (type || 'any') + '\nLength: about ' + secs + ' seconds (' + Math.round(secs * 2.6) + ' words at most)\nLanguage: ' + lang +
    '\nSpeaker: ' + String(f.v[1]) + (f.v[32] ? ' (' + String(f.v[32]) + ')' : '');
  var txt = '';
  try {
    if (ak) {
      var r = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { 'x-api-key': ak, 'anthropic-version': '2023-06-01' },
        payload: JSON.stringify({ model: props.getProperty('CLAUDE_MODEL') || 'claude-sonnet-5-5', max_tokens: 2000, system: STUDIO_SYSTEM, messages: [{ role: 'user', content: user }] }) });
      var j = {}; try { j = JSON.parse(r.getContentText()); } catch (x) {}
      if (r.getResponseCode() === 200 && j.content) txt = j.content.map(function (c) { return c.text || ''; }).join('');
      else Logger.log('studio claude ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 300));
    }
    if (!txt && ok) {
      var r2 = UrlFetchApp.fetch('https://api.openai.com/v1/chat/completions', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ok },
        payload: JSON.stringify({ model: props.getProperty('OPENAI_MODEL') || 'gpt-4o-mini', messages: [{ role: 'system', content: STUDIO_SYSTEM }, { role: 'user', content: user }], max_tokens: 2000, temperature: 0.6 }) });
      var j2 = {}; try { j2 = JSON.parse(r2.getContentText()); } catch (x) {}
      if (r2.getResponseCode() === 200 && j2.choices && j2.choices[0]) txt = String(j2.choices[0].message.content || '');
    }
  } catch (x) { Logger.log('studio idea ' + x); }
  var m = txt.match(/\{[\s\S]*\}/), out = null; try { out = m ? JSON.parse(m[0]) : null; } catch (x) { out = null; }
  if (!out || !out.script) return agpOut({ ok: false, err: 'ai' });
  sh.appendRow([now, String(f.v[0]), String(f.v[1]), clean(idea), secs + ' s', clean(type), clean(String(out.title || '')), 'planner key (admin)']);
  return agpOut({ ok: true, title: String(out.title || 'New reel').slice(0, 80), hooks: (out.hooks || []).slice(0, 5).map(function (h) { return String(h).slice(0, 300); }),
    script: String(out.script).slice(0, 4000), notes: String(out.notes || '').slice(0, 500), left: adm ? 99 : STUDIO_IDEAS_DAILY - used - 1 });
}
// Studio: register, open (one device), move to this device
function stAct(p) {
  var f = plFindTok(p.t); if (!f) return agpOut({ ok: false, err: 'auth' });
  var v = f.v, dev = String(p.dev || '').replace(/[^\w-]/g, '').slice(0, 40), dn = clean(String(p.dn || 'Device').slice(0, 60));
  if (p.a === 'st_ai_ok') {   // member accepted: external AI service, own account, own payments
    if (String(v[34]) !== 'on') return agpOut({ ok: false, err: 'ai' });
    f.sh.getRange(f.row, 36).setValue(plNow());
    return agpOut({ ok: true, st: stInfo(f.sh.getRange(f.row, 1, 1, PL_HEAD.length).getValues()[0]) });
  }
  if (p.a === 'st_ilog') {     // log only (no keys, no script text): who used the external writer
    if (String(v[34]) !== 'on') return agpOut({ ok: false });
    stIdeaSheet().appendRow([plNow(), String(v[0]), String(v[1]), clean(String(p.idea || '')), (Number(p.secs) || '') + ' s', clean(p.type), clean(p.title), clean(p.via)]);
    return agpOut({ ok: true });
  }
  if (p.a === 'st_reg') {
    if (!String(v[28] || '')) f.sh.getRange(f.row, 29).setValue('pending');   // the Reels Studio needs Sam's approval (8 Dec 2026)
    f.sh.getRange(f.row, 33).setValue(clean(p.co));
    if (p.ph && !String(v[3] || '')) f.sh.getRange(f.row, 4).setValue(clean(p.ph));
    try {
      var to = PropertiesService.getScriptProperties().getProperty('ALERT_TO') || Session.getEffectiveUser().getEmail();
      if (to) MailApp.sendEmail({ to: to, name: 'Wealth Path Planner', subject: '🎬 Approve Reels Studio request: ' + String(v[1]) + (p.co ? ' · ' + clean(p.co) : ''),
        body: String(v[1]) + ' (' + String(v[2]) + ', ' + clean(p.ph || v[3]) + ') asked for the Reels Studio' + (p.co ? ' from ' + clean(p.co) : '') + '.\n\nTo approve: open the Planner → 🛡️ Admin → Members → tap their name → Reels Studio → Free (one device) or Paid.\nChange it (free / paid / off) or reset their device in the Admin tab of the Planner: ' + PL_SITE });
    } catch (err) { Logger.log('studio alert failed: ' + err); }
    v = f.sh.getRange(f.row, 1, 1, PL_HEAD.length).getValues()[0]; f.v = v;
  }
  if (plAdmin(f)) return agpOut({ ok: true, st: stInfo(v) });
  var a = stActive(v); if (a !== 'ok') return agpOut({ ok: false, err: a, st: stInfo(v) });
  var cur = String(v[29] || '');
  if (p.a === 'st_switch') {
    var ch = v[33] ? new Date(v[33]) : null;
    if (cur && cur !== dev && ch && !isNaN(ch) && Date.now() - ch.getTime() < STUDIO_SWITCH_DAYS * 864e5)
      return agpOut({ ok: false, err: 'wait', next: Utilities.formatDate(new Date(ch.getTime() + STUDIO_SWITCH_DAYS * 864e5), 'Asia/Dubai', 'd MMM yyyy'), st: stInfo(v) });
    f.sh.getRange(f.row, 30, 1, 2).setValues([[dev, dn]]); f.sh.getRange(f.row, 34).setValue(plNow());
    return agpOut({ ok: true, st: stInfo(f.sh.getRange(f.row, 1, 1, PL_HEAD.length).getValues()[0]) });
  }
  if (!cur) { f.sh.getRange(f.row, 30, 1, 2).setValues([[dev, dn]]); return agpOut({ ok: true, st: stInfo(v) }); }
  if (cur !== dev) return agpOut({ ok: false, err: 'device', st: stInfo(v) });
  return agpOut({ ok: true, st: stInfo(v) });
}
function plSignup(p) {
  var em = agpMail(p.email), pw = String(p.password || ''), name = String(p.name || '').trim();
  if (name.length < 2) return agpOut({ ok: false, err: 'name' });
  if (!em) return agpOut({ ok: false, err: 'email' });
  if (pw.length < 8) return agpOut({ ok: false, err: 'short' });
  if (plFindMail(em)) return agpOut({ ok: false, err: 'exists' });
  var sh = plSheet(), t = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40);
  var row = [t, clean(name), em, clean(p.phone), clean(p.level), clean(p.stage), clean(p.goal), plNow(), plNow(), '', '', '', '', '', 0, '', '', ''];
  for (var i = 0; i < PL_CHUNKS; i++) row.push(i === 0 && p.d && String(p.d).length < PL_CHUNK ? "'" + String(p.d) : '');
  row.push(Utilities.getUuid().replace(/-/g, '').slice(0, 24), '');
  sh.appendRow(row);
  var f = { sh: sh, row: sh.getLastRow() }; f.v = sh.getRange(f.row, 1, 1, PL_HEAD.length).getValues()[0];
  plSetPw(f, pw);
  try { plCode(f, 'verify'); } catch (err) { Logger.log('planner verify mail failed: ' + err); }
  try {
    var to = PropertiesService.getScriptProperties().getProperty('ALERT_TO') || Session.getEffectiveUser().getEmail();
    if (to) MailApp.sendEmail({ to: to, name: 'Wealth Path Planner', subject: '🧭 New Planner member: ' + clean(name) + (p.level ? ' · ' + clean(p.level) : ''),
      body: 'New Wealth Path Planner member\n\nName: ' + clean(name) + '\nEmail: ' + em + '\nWhatsApp: ' + clean(p.phone) + '\nLevel: ' + clean(p.level) + ' · ' + clean(p.stage) + '\nGoal: ' + clean(p.goal) +
            '\n\nSee everyone in the Admin tab of the Planner (' + PL_SITE + ') or in the sheet tab "' + PL_TAB + '": ' + book().getUrl() });
  } catch (err) { Logger.log('planner alert failed: ' + err); }
  return agpOut({ ok: true, need: 'verify' });
}
function plAuth(p) {
  var a = p.a, f = plFindMail(p.email);
  if (a === 'pl_login') {
    // at most 8 wrong passwords per email in 15 minutes, here too: this address is public (audit WPP-H6, 19 Dec 2026)
    var cc = CacheService.getScriptCache(), ck = 'plf:' + String(p.email || '').trim().toLowerCase(), nf = Number(cc.get(ck) || 0);
    if (nf >= 8) return agpOut({ ok: false, err: 'login', wait: 1 });
    if (!f || !f.v[10] || agpHash(String(p.password || ''), String(f.v[11])) !== String(f.v[10])) { cc.put(ck, String(nf + 1), 900); return agpOut({ ok: false, err: 'login' }); }
    cc.remove(ck);
    if (!/yes/i.test(String(f.v[9]))) { plCode(f, 'verify'); return agpOut({ ok: false, need: 'verify' }); }
    var old = String(f.v[0]); if (String(p.rot || '') === '1' || plExpired(f)) plRotate(f);   // expired, or "log out all devices": a new login token
    var ses = plSession(f); if (ses.t !== old) ses.prev = old; return agpOut({ ok: true, s: ses });
  }
  if (!f) return agpOut({ ok: false, err: a === 'pl_forgot' ? 'sent' : 'nouser' });
  if (a === 'pl_verify') {
    var r = plCodeOk(f, p.code); if (r !== 'ok') return agpOut({ ok: false, err: r });
    f.sh.getRange(f.row, 10).setValue('yes');
    return agpOut({ ok: true, s: plSession(f) });
  }
  if (a === 'pl_resend' || a === 'pl_forgot') {
    var until = String(f.v[13] || '');
    if (until && new Date(until).getTime() - Date.now() > 29 * 60000) return agpOut({ ok: true, err: 'wait' });
    plCode(f, a === 'pl_forgot' ? 'reset' : 'verify');
    return agpOut({ ok: true });
  }
  if (a === 'pl_reset') {
    if (String(p.password || '').length < 8) return agpOut({ ok: false, err: 'short' });
    var r2 = plCodeOk(f, p.code); if (r2 !== 'ok') return agpOut({ ok: false, err: r2 });
    plSetPw(f, String(p.password)); f.sh.getRange(f.row, 10).setValue('yes');
    return agpOut({ ok: true, s: plSession(f) });
  }
  return agpOut({ ok: false });
}
function plSave(p) {
  var f = plFindTok(p.t); if (!f) return agpOut({ ok: false, err: 'auth' });
  var d = String(p.d || ''); if (d.length > PL_CHUNK * PL_CHUNKS) return agpOut({ ok: false, err: 'big' });
  try { JSON.parse(d || '{}'); } catch (e) { return agpOut({ ok: false, err: 'json' }); }
  var parts = []; for (var i = 0; i < PL_CHUNKS; i++) { var c = d.slice(i * PL_CHUNK, (i + 1) * PL_CHUNK); parts.push(c ? "'" + c : ''); }   // ' = keep as plain text
  f.sh.getRange(f.row, 5, 1, 3).setValues([[clean(p.level), clean(p.stage), clean(p.goal)]]);
  f.sh.getRange(f.row, 9).setValue(plNow());
  f.sh.getRange(f.row, 18).setValue(clean(p.sum));
  f.sh.getRange(f.row, 19, 1, PL_CHUNKS).setValues([parts]);
  return agpOut({ ok: true, at: plNow() });
}
function plLoad(p) { var f = plFindTok(p.t); if (f) return agpOut({ ok: true, s: plSession(f) }); return agpOut({ ok: false, err: plFindTok(p.t, true) ? 'expired' : 'auth' }); }   // 'expired': log in again (the data is kept)
function plAdminAct(p) {
  var me = plFindTok(p.t); if (!plAdmin(me)) return agpOut({ ok: false, err: 'auth' });
  var r = plRows();
  if (p.a === 'pl_admin_list') {
    var out = [];
    for (var i = 1; i < r.v.length; i++) { var v = r.v[i]; if (!v[2]) continue;
      out.push({ id: i + 1, name: String(v[1]), em: String(v[2]), ph: String(v[3]), lv: String(v[4]), st: String(v[5]), goal: String(v[6]),
                 since: String(v[7]), last: String(v[8]), ok: /yes/i.test(String(v[9])), note: String(v[16] || ''), sum: String(v[17] || ''), st: stInfo(v) }); }
    return agpOut({ ok: true, users: out });
  }
  var id = Number(p.id); if (!(id > 1 && id <= r.v.length)) return agpOut({ ok: false });
  var u = r.v[id - 1];
  if (p.a === 'pl_admin_get') { var ad = plData(u); if (ad && typeof ad === 'object') { delete ad.health; delete ad.fam; } return agpOut({ ok: true, name: String(u[1]), em: String(u[2]), ph: String(u[3]), note: String(u[16] || ''), d: ad, st: stInfo(u) }) }   // health answers never go to the admin view (Sam, 11 Dec 2026)
  if (p.a === 'pl_admin_studio') {
    if (/^(free|paid|off|pending|)$/.test(String(p.acc))) r.sh.getRange(id, 29).setValue(String(p.acc));
    if (p.until != null) r.sh.getRange(id, 32).setValue(String(p.until).replace(/[^0-9-]/g, '').slice(0, 10));
    if (p.reset) r.sh.getRange(id, 30, 1, 2).setValues([['', '']]);
    if (p.ai != null) r.sh.getRange(id, 35).setValue(p.ai === 'on' ? 'on' : '');
    return agpOut({ ok: true, st: stInfo(r.sh.getRange(id, 1, 1, PL_HEAD.length).getValues()[0]) });
  }
  if (p.a === 'pl_admin_note') { r.sh.getRange(id, 17).setValue(clean(String(p.note || '').slice(0, 290))); return agpOut({ ok: true }); }
  return agpOut({ ok: false });
}

// Calendar feed: the member's Planner tasks as an .ics calendar (Google Calendar / iPhone subscribe to it).
function plIcs(k) {
  k = String(k || '').replace(/[^a-f0-9]/gi, ''); var head = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SamSurya//Wealth Path Planner//EN\r\nX-WR-CALNAME:Wealth Path Planner\r\nX-WR-TIMEZONE:Asia/Dubai\r\n';
  if (k.length < 16) return head + 'END:VCALENDAR\r\n';
  var r = plRows(), d = null;
  for (var i = 1; i < r.v.length; i++) if (String(r.v[i][26]) === k) { d = plData(r.v[i]); break; }
  var out = head, esc = function (t) { return String(t || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ').slice(0, 200); };
  ((d && d.cal) || []).forEach(function (e) {
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')) return;
    var day = e.date.replace(/-/g, ''), tm = /^\d{2}:\d{2}$/.test(e.time || '') ? e.time.replace(':', '') + '00' : '';
    out += 'BEGIN:VEVENT\r\nUID:' + esc(e.id) + '@samsuryarealty.com\r\nDTSTAMP:' + day + 'T000000Z\r\n' +
      (tm ? 'DTSTART;TZID=Asia/Dubai:' + day + 'T' + tm + '\r\nDURATION:PT30M\r\n' : 'DTSTART;VALUE=DATE:' + day + '\r\n') +
      'SUMMARY:' + esc(e.title) + '\r\n' + (e.rep === 'd' ? 'RRULE:FREQ=DAILY\r\n' : e.rep === 'w' ? 'RRULE:FREQ=WEEKLY\r\n' : '') +
      'BEGIN:VALARM\r\nTRIGGER:-PT15M\r\nACTION:DISPLAY\r\nDESCRIPTION:' + esc(e.title) + '\r\nEND:VALARM\r\nEND:VEVENT\r\n';
  });
  return out + 'END:VCALENDAR\r\n';
}
// Reminder emails: an hourly trigger (created automatically the first time anyone logs in) sends each member
// their daily or weekly Planner reminder at the hour they chose (Dubai time). Gmail limits apply (about 100 a day on a free Gmail).
function plEnsureTrigger() {
  var pr = PropertiesService.getScriptProperties(); if (pr.getProperty('PL_TRIG') === '1') return;
  try {
    var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'plDigest'; });
    if (!has) ScriptApp.newTrigger('plDigest').timeBased().everyHours(1).create();
    pr.setProperty('PL_TRIG', '1');
  } catch (err) { Logger.log('planner trigger: ' + err); }
}
function plDigest() {
  var r = plRows(), now = new Date(), hour = Number(Utilities.formatDate(now, 'Asia/Dubai', 'H')), dow = Utilities.formatDate(now, 'Asia/Dubai', 'u');
  var today = Utilities.formatDate(now, 'Asia/Dubai', 'yyyy-MM-dd');
  var STG = ['Starting', 'Moving', 'Halfway', 'Almost there', 'Ready to level up'];
  for (var i = 1; i < r.v.length; i++) {
    var v = r.v[i]; if (!/yes/i.test(String(v[9])) || !v[2]) continue;
    if (String(v[27]) === today) continue;
    var d = plData(v), n = d.notif || {}, mode = n.email || 'daily', h = Number(n.hour); if (isNaN(h)) h = 7;
    if (mode === 'off' || hour !== h) continue;
    if (mode === 'weekly' && dow !== '7') continue;
    if (MailApp.getRemainingDailyQuota() < 3) { Logger.log('Planner reminders paused: Gmail quota used up for today'); return; }
    var first = String(v[1]).split(/\s+/)[0] || 'there', tasks = [];
    (d.cal || []).forEach(function (e) {
      var on = e.date === today || (e.rep === 'd' && e.date <= today) || (e.rep === 'w' && e.date <= today && new Date(e.date + 'T12:00:00').getDay() === new Date(today + 'T12:00:00').getDay());
      var done = e.rep ? (e.dl || {})[today] : e.done;
      if (on && !done) tasks.push((e.time ? e.time + ' · ' : '') + e.title);
    });
    var stage = String(v[5] || ''), sum = String(v[17] || ''), routine = ((d.routine || {}).items || []).length;
    var html = '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1B2433">' +
      '<div style="background:#050B18;color:#fff;padding:18px 22px;border-radius:14px 14px 0 0;font-size:19px;font-weight:bold">🧭 Wealth Path <span style="color:#F3DC97">Planner</span></div>' +
      '<div style="border:1px solid #E6E1D6;border-top:0;padding:22px;border-radius:0 0 14px 14px">' +
      '<p>Good morning ' + first + ' ☀️</p>' +
      (d.goal && d.goal.text ? '<p>🎯 <b>Your goal:</b> ' + String(d.goal.text).slice(0, 120) + (d.goal.year ? ' by ' + d.goal.year : '') + '</p>' : '') +
      (sum ? '<p>📍 <b>Where you are:</b> ' + sum + '</p>' : '') +
      '<p><b>📅 ' + (mode === 'weekly' ? 'This week' : 'Today') + ':</b></p>' +
      (tasks.length ? '<ul>' + tasks.slice(0, 8).map(function (t) { return '<li>' + String(t).slice(0, 140) + '</li>'; }).join('') + '</ul>' : '<p style="color:#5B6678">Nothing planned yet. Open your Planner and put your next step on the calendar.</p>') +
      (routine ? '<p>☀️ Your daily routine: ' + routine + ' small things. Tick them off today to keep your streak.</p>' : '') +
      '<p>✍️ Two minutes in your journal tonight: your win, your gratitude, your lesson.</p>' +
      '<p><a href="' + PL_SITE + '" style="display:inline-block;background:#d4af37;color:#0B1F3A;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:30px">Open my Planner</a></p>' +
      '<p style="color:#5B6678;font-size:12px">You get this ' + (mode === 'weekly' ? 'every Sunday' : 'every day') + ' at ' + h + ':00 (Dubai). Change or stop it in your Planner: 🔔 → Email reminders. For motivation and goal setting only, not financial advice.</p>' +
      '<p style="color:#5B6678;font-size:12px">Sam Surya · SamSurya Realty · WhatsApp +971 52 872 8248</p></div></div>';
    try {
      MailApp.sendEmail({ to: String(v[2]).trim(), name: 'Sam Surya · Wealth Path Planner', subject: (tasks.length ? '📅 ' + tasks.length + ' thing' + (tasks.length > 1 ? 's' : '') + ' for your goal ' + (mode === 'weekly' ? 'this week' : 'today') : '🧭 Your goal is waiting: one step today'),
        htmlBody: html, body: 'Open your Wealth Path Planner: ' + PL_SITE });
      r.sh.getRange(i + 1, 28).setValue(today);
    } catch (err) { Logger.log('planner reminder failed: ' + err); }
  }
}
