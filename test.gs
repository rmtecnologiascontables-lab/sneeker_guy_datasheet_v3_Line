function testSpreadsheet() {
  var ss = SpreadsheetApp.openById("1yTp-53mSv89l3LALHDlYevqeYk2AqhwUc8CiCBEN7ss");
  var sh = ss.getSheetByName("MASTER_DATA");
  var data = sh.getDataRange().getValues();
  Logger.log("Total rows: " + data.length);
  Logger.log("Headers: " + data[0].join(", "));
  Logger.log("First data row: " + data[1].join(", "));
  return "Rows: " + data.length;
}