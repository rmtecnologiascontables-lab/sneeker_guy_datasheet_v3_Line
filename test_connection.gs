// Script de prueba para verificar conexión con spreadsheet
// Copia y ejecuta este código en el editor de Google Apps Script (Extensions > Apps Script)

function testSpreadsheetConnection() {
  const CONFIG = {
    SPREADSHEET_ID: '1yTp-53mSv89l3LALHDlYevqeYk2AqhwUc8CiCBEN7ss'
  };
  const MASTER_SHEET = 'MASTER_DATA';
  
  try {
    // 1. Testear conexión al spreadsheet
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    if (!ss) {
      throw new Error('No se pudo abrir el spreadsheet');
    }
    Logger.log('✅ Spreadsheet abierto: ' + ss.getName());
    
    // 2. Testear hoja MASTER_DATA
    const sheet = ss.getSheetByName(MASTER_SHEET);
    if (!sheet) {
      throw new Error('No se encontró la hoja MASTER_DATA');
    }
    Logger.log('✅ Hoja encontrada: ' + sheet.getName());
    
    // 3. Obtener datos
    const data = sheet.getDataRange().getValues();
    Logger.log('✅ Filas de datos: ' + (data.length - 1));
    
    // 4. Mostrar encabezados
    const headers = data[0];
    Logger.log('📋 Encabezados (' + headers.length + '):');
    headers.forEach((h, i) => {
      Logger.log('  ' + String.fromCharCode(65 + i) + ': ' + h);
    });
    
    // 5. Mostrar primera fila de datos
    if (data.length > 1) {
      Logger.log('📝 Primera fila de datos:');
      Logger.log('  ID_UNICO: ' + data[1][0]);
      Logger.log('  NUMERO_PEDIDO: ' + data[1][2]);
      Logger.log('  CLIENTE: ' + data[1][3]);
      Logger.log('  ARTICULO_DETALLE: ' + data[1][9]);
      Logger.log('  CATEGORIA: ' + data[1][10]);
      Logger.log('  BOUTIQUE_ORIGEN: ' + data[1][11]);
      Logger.log('  COSTO_USD: ' + data[1][14]);
      Logger.log('  PRECIO_VENTA_MXN: ' + data[1][17]);
      Logger.log('  UBICACION_ACTUAL: ' + data[1][22]);
    }
    
    // 6. Obtener opciones únicas
    const opciones = { categorias: [], boutiques: [], tarjetas: [] };
    data.slice(1).forEach(row => {
      const cat = String(row[10]).trim();
      const bot = String(row[11]).trim();
      const tar = String(row[8]).trim();
      if (cat && !opciones.categorias.includes(cat)) opciones.categorias.push(cat);
      if (bot && !opciones.boutiques.includes(bot)) opciones.boutiques.push(bot);
      if (tar && !opciones.tarjetas.includes(tar)) opciones.tarjetas.push(tar);
    });
    
    Logger.log('📋 Opciones únicas encontradas:');
    Logger.log('  Categorias: ' + opciones.categorias.join(', '));
    Logger.log('  Boutiques: ' + opciones.boutiques.join(', '));
    Logger.log('  Metodos de pago: ' + opciones.tarjetas.join(', '));
    
    return {
      success: true,
      message: 'Conexión exitosa!',
      rows: data.length - 1,
      opciones: opciones
    };
    
  } catch (error) {
    Logger.log('❌ Error: ' + error.message);
    return { success: false, error: error.message };
  }
}

// Función para ejecutar desde el menú
function onTestConnection() {
  const result = testSpreadsheetConnection();
  if (result.success) {
    Logger.log('🎉 ' + result.message);
    Logger.log('📊 Total de pedidos: ' + result.rows);
  }
  SpreadsheetApp.getActiveSpreadsheet().toast(
    result.success ? '✅ Conexión exitosa! Ver Logs (View > Logs)' : '❌ Error: ' + result.error,
    'Test Result',
    10
  );
}