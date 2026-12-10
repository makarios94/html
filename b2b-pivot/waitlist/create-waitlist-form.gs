/**
 * The B2B Pivot: waitlist form builder (Google Apps Script).
 *
 * What it does, in one run of setUp():
 *   1. Creates the Google Form with the 8 fields from waitlist/SPEC.md.
 *   2. Creates one Google Sheet and links the form to it.
 *   3. Adds the tracking columns: Status, Amount received (NGN), Verified in bank app, Notes.
 *   4. Makes Status a dropdown and sets every new sign-up to "Waitlist" automatically.
 *   5. Logs the form link (to share) and the sheet link (to work from).
 *
 * Then run addTwoTestEntries() once, check both rows land with Status "Waitlist",
 * and delete the two test rows.
 *
 * See waitlist/SETUP.md for the click-by-click steps.
 */

const FORM_TITLE = 'The B2B Pivot: join the waitlist';
const FORM_INTRO =
  "6 live sessions, 12 to 28 January 2027. Fill this in and I'll send you details and the early-bird price first.";
const CONFIRMATION =
  "Thanks. I'll send you the details on WhatsApp within a few hours. Ayo";
const SHEET_TITLE = 'The B2B Pivot: waitlist responses';

const HEARD_FROM = ['Marketing for Geeks', 'Digital Planet', 'Instagram', 'LinkedIn', 'WhatsApp', 'A friend', 'Other'];
const EXPERIENCE = ['Less than 1', '1 to 2', '3 to 5', '5+'];
const GOALS = [
  'A B2B role in Nigeria',
  'A remote B2B role',
  'B2B clients',
  'Understanding B2B for my current job',
];
const SEATS = ['Early bird NGN 80,000', 'Standard NGN 100,000', 'Pro NGN 150,000', 'Not sure yet'];

const STATUSES = ['Waitlist', 'Details sent', 'Deposit paid', 'Paid in full', 'Declined'];
const TRACKING_COLUMNS = ['Status', 'Amount received (NGN)', 'Verified in bank app', 'Notes'];

function setUp() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID')) {
    throw new Error('setUp() has already run. Run showLinks() to see the links, or delete the FORM_ID script property to start again.');
  }

  // 1. Form
  const form = FormApp.create(FORM_TITLE);
  form
    .setDescription(FORM_INTRO)
    .setConfirmationMessage(CONFIRMATION)
    .setCollectEmail(false) // email is asked as a field, so nobody has to sign in to Google
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setAcceptingResponses(true);

  form.addTextItem().setTitle('Full name').setRequired(true);
  form
    .addTextItem()
    .setTitle('WhatsApp number')
    .setHelpText('With country code, for example +234 803 000 0000')
    .setRequired(true);
  form
    .addTextItem()
    .setTitle('Email')
    .setHelpText('For the welcome pack and recordings')
    .setRequired(true)
    .setValidation(
      FormApp.createTextValidation().setHelpText('Enter a valid email address').requireTextIsEmail().build()
    );
  form.addListItem().setTitle('Where did you hear about this?').setChoiceValues(HEARD_FROM).setRequired(true);
  form.addListItem().setTitle('Years of marketing experience').setChoiceValues(EXPERIENCE).setRequired(true);
  form
    .addTextItem()
    .setTitle('What kind of marketing do you do now?')
    .setHelpText('For example: social media for a fashion brand, content writing for an agency')
    .setRequired(true);
  form
    .addCheckboxItem()
    .setTitle('What do you want from the pivot?')
    .setHelpText('Tick all that apply')
    .setChoiceValues(GOALS)
    .setRequired(true);
  form.addListItem().setTitle('Which seat interests you?').setChoiceValues(SEATS).setRequired(false);

  // Forms made after Google's 2025 publishing change start unpublished. Publish if this account supports it.
  if (typeof form.setPublished === 'function') {
    form.setPublished(true);
  }

  // 2. Sheet, linked to the form
  const ss = SpreadsheetApp.create(SHEET_TITLE);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  const sheet = findResponseSheet_(ss);
  // Remove the empty default tab so there is only one place to look.
  ss.getSheets().forEach(function (s) {
    if (s.getSheetId() !== sheet.getSheetId() && s.getLastRow() === 0) ss.deleteSheet(s);
  });
  sheet.setName('Waitlist');

  // 3. Tracking columns after the form's columns
  const firstTrackingCol = sheet.getLastColumn() + 1;
  sheet.getRange(1, firstTrackingCol, 1, TRACKING_COLUMNS.length).setValues([TRACKING_COLUMNS]);
  sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2); // timestamp and name stay visible while scrolling

  // 4. Status dropdown, colours, and number format
  const statusCol = firstTrackingCol;
  const statusRange = sheet.getRange(2, statusCol, 999, 1);
  statusRange.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build()
  );
  sheet.getRange(2, statusCol + 1, 999, 1).setNumberFormat('#,##0');
  sheet.getRange(2, statusCol + 2, 999, 1).setNumberFormat('d mmm yyyy, h:mm am/pm');

  const colours = {
    'Details sent': '#FFF4CC',
    'Deposit paid': '#FCE5B0',
    'Paid in full': '#D4EDDA',
    Declined: '#E0E0E0',
  };
  const rules = Object.keys(colours).map(function (status) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(status)
      .setBackground(colours[status])
      .setRanges([statusRange])
      .build();
  });
  sheet.setConditionalFormatRules(rules);

  // Every new sign-up starts as "Waitlist"
  ScriptApp.newTrigger('onWaitlistSubmit').forSpreadsheet(ss).onFormSubmit().create();

  props.setProperties({ FORM_ID: form.getId(), SHEET_ID: ss.getId() });
  showLinks();
}

/** Trigger: runs on every form submission. */
function onWaitlistSubmit(e) {
  const sheet = e.range.getSheet();
  const statusCol = findColumn_(sheet, 'Status');
  const cell = sheet.getRange(e.range.getRow(), statusCol);
  if (!cell.getValue()) cell.setValue('Waitlist');
}

/** Submits two clearly marked test sign-ups. Delete both rows afterwards. */
function addTwoTestEntries() {
  const form = FormApp.openById(getProp_('FORM_ID'));
  const entries = [
    ['TEST Adaeze Okafor', '+234 800 000 0001', 'test1@example.com', 'Marketing for Geeks', '1 to 2',
      'Social media for a fashion brand', ['A remote B2B role', 'B2B clients'], 'Early bird NGN 80,000'],
    ['TEST Tunde Bello', '+234 800 000 0002', 'test2@example.com', 'Digital Planet', '3 to 5',
      'Content writing for an agency', ['A B2B role in Nigeria'], ''],
  ];
  const items = form.getItems();
  entries.forEach(function (values) {
    const response = form.createResponse();
    items.forEach(function (item, i) {
      const v = values[i];
      if (v === '' || v === undefined) return;
      switch (item.getType()) {
        case FormApp.ItemType.TEXT:
          response.withItemResponse(item.asTextItem().createResponse(v));
          break;
        case FormApp.ItemType.LIST:
          response.withItemResponse(item.asListItem().createResponse(v));
          break;
        case FormApp.ItemType.CHECKBOX:
          response.withItemResponse(item.asCheckboxItem().createResponse(v));
          break;
      }
    });
    response.submit();
  });
  Logger.log('Two test entries submitted. Open the sheet, check both rows show Status "Waitlist", then delete them.');
  showLinks();
}

function showLinks() {
  const form = FormApp.openById(getProp_('FORM_ID'));
  Logger.log('SHARE THIS form link: ' + form.getPublishedUrl());
  Logger.log('Edit the form: ' + form.getEditUrl());
  Logger.log('Work from this sheet: https://docs.google.com/spreadsheets/d/' + getProp_('SHEET_ID'));
}

// ---------- helpers ----------

function findResponseSheet_(ss) {
  for (let attempt = 0; attempt < 10; attempt++) {
    SpreadsheetApp.flush();
    const linked = ss.getSheets().filter(function (s) {
      return s.getFormUrl();
    });
    if (linked.length) return linked[0];
    Utilities.sleep(1000);
  }
  throw new Error('The form response tab did not appear. Run setUp() again after deleting the FORM_ID script property.');
}

function findColumn_(sheet, header) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const i = headers.indexOf(header);
  if (i === -1) throw new Error('No "' + header + '" column found.');
  return i + 1;
}

function getProp_(key) {
  const v = PropertiesService.getScriptProperties().getProperty(key);
  if (!v) throw new Error('Run setUp() first.');
  return v;
}
