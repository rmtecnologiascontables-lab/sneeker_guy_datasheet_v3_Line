function testConnection() {
  var ss = SpreadsheetApp.openById("1yTp-53mSv89l3LALHDlYevqeYk2AqhwUc8CiCBEN7ss");
  var sheet = ss.getSheetByName("MASTER_DATA");
  var data = sheet.getDataRange().getValues();
  
  Logger.log("Filas: " + data.length);
  Logger.log("Columna A: " + data[0][0]);
  Logger.log("Columna C: " + data[0][2]);
  
  return { success: true, rows: data.length };
}