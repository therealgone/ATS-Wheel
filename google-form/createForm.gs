/**
 * 15 உறவுகளின் சங்கமம் – creates the registration Google Form + linked responses Sheet,
 * and prints the live CSV link the app reads (SHEET_CSV_URL).
 *
 * Run once: script.google.com → New project → paste → Run createForm → read the Execution log.
 */
function createForm() {
  var form = FormApp.create('15 உறவுகளின் சங்கமம் – Team Registration');
  form.setDescription(
    'ATS Muperum Vizha · Sunday, 20 December 2026 · New Dawn Private School, Muhaisnah 4, Dubai\n' +
    'One entry per team. Only the team leader registers.\n' +
    'Minimum 15 members, no upper limit. All members must attend in traditional attire.'
  );

  form.addTextItem().setTitle('Team name').setRequired(true);
  form.addTextItem().setTitle('Team leader name').setRequired(true);
  form.addTextItem().setTitle('Phone number').setRequired(true);

  // At least 15 non-empty lines (one member name per line).
  var atLeast15 = FormApp.createParagraphTextValidation()
    .requireTextMatchesPattern('^(\\s*\\S.*\\n){14,}\\s*\\S.*\\s*$')
    .setHelpText('Please enter at least 15 member names, one per line.')
    .build();
  form.addParagraphTextItem()
    .setTitle('Member names')
    .setHelpText('One name per line. Minimum 15 members, no upper limit.')
    .setValidation(atLeast15)
    .setRequired(true);

  var ss = SpreadsheetApp.create('15 உறவுகளின் சங்கமம் – Responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000);

  // Find the "Form Responses 1" tab and remove the empty default tab.
  ss = SpreadsheetApp.openById(ss.getId());
  var sheets = ss.getSheets();
  var responses = sheets.filter(function (s) { return /^Form/i.test(s.getName()); })[0];
  if (responses) {
    sheets.forEach(function (s) { if (s.getSheetId() !== responses.getSheetId()) ss.deleteSheet(s); });
  } else {
    responses = sheets[0];
  }

  // Anyone with the link can view, so the app can read the CSV (link is long and unlisted).
  DriveApp.getFileById(ss.getId()).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var csvUrl = 'https://docs.google.com/spreadsheets/d/' + ss.getId() +
    '/export?format=csv&gid=' + responses.getSheetId();

  Logger.log('FORM_URL=' + form.getPublishedUrl());
  Logger.log('SHEET_CSV_URL=' + csvUrl);
  Logger.log('Form edit link: ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + ss.getUrl());
}
