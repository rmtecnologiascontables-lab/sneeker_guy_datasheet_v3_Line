/**
 * THE SNEAKER GUYS - LOGISTICS BACKEND v3 (FULL)
 * ID de Spreadsheet: 1yTp-53mSv89l3LALHDlYevqeYk2AqhwUc8CiCBEN7ss
 */

const CONFIG = {
  SPREADSHEET_ID: '1yTp-53mSv89l3LALHDlYevqeYk2AqhwUc8CiCBEN7ss',
  EMAIL_FROM: 'nrmtecnologiascontables@gmail.com',
  EMAIL_REPLY_TO: 'nrmtecnologiascontables@gmail.com'
};

const MASTER_SHEET = "MASTER_DATA";

function doGet(e) {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('The Sneaker Guys | Logistics v3')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setSandboxMode(HtmlService.SandboxMode.NATIVE);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// --- CORE DATA FUNCTIONS ---

function obtenerArticulosV3() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(MASTER_SHEET);
    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return { success: true, data: [] };

    const hdrs = data[0];
    const colIdx = (name) => hdrs.indexOf(name);

    if (colIdx("NUMERO_PEDIDO") === -1) {
      throw new Error("No se encontró la columna NUMERO_PEDIDO. ¿Ejecutaste el setup del spreadsheet?");
    }

    const results = data.slice(1).map(row => ({
      id: String(row[colIdx("NUMERO_PEDIDO")]).trim() || '—',
      fecha: String(row[colIdx("FECHA_REGISTRO")]).trim() || '',
      desc: String(row[colIdx("ARTICULO_DETALLE")]).trim() || 'Sin descripción',
      marca: String(row[colIdx("CATEGORIA")]).trim() || '',
      boutique: String(row[colIdx("BOUTIQUE_ORIGEN")]).trim() || '',
      talla: String(row[colIdx("TALLA")]).trim() || '',
      cliente: String(row[colIdx("CLIENTE")]).trim() || 'STOCK',
      email: String(row[colIdx("CLIENTE_EMAIL")]).trim() || '',
      destino: String(row[colIdx("TIPO_COMPRA")]).trim() || '',
      telefono: String(row[colIdx("CLIENTE_TELEFONO")]).trim() || '',
      direccion: String(row[colIdx("CLIENTE_DIRECCION")]).trim() || '',
      usd: Number(row[colIdx("COSTO_USD")]) || 0,
      mxn: Number(row[colIdx("COSTO_MXN")]) || 0,
      pventa: Number(row[colIdx("PRECIO_VENTA_MXN")]) || 0,
      tarjeta: String(row[colIdx("METODO_PAGO_CLIENTE")]).trim() || '',
      status: String(row[colIdx("UBICACION_ACTUAL")]).trim() || 'COMPRADO',
      imgLink: String(row[colIdx("LINK DE IMAGENES")] || row[colIdx("LINK_CARPETA_IMAGENES")]).trim() || '',
      notas: String(row[colIdx("OBSERVACIONES_NOTAS")]).trim() || ''
    }));

    return { success: true, data: results };
  } catch (error) {
    console.error("error en obtenerArticulosV3:", error);
    return { success: false, error: error.toString() };
  }
}

function testConnection() {
  return { success: true, message: "Conexión OK", timestamp: new Date().toISOString() };
}

function obtenerOpcionesFormulario() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(MASTER_SHEET);
    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return { success: true, opciones: {} };
    const hdrs = data[0];
    const colIdx = (name) => hdrs.indexOf(name);
    const opciones = { categorias: [], boutiques: [], tarjetas: [], articulos: [] };
    data.slice(1).forEach(row => {
      const cat = String(row[colIdx("CATEGORIA")] || '').trim() || '';
      const bot = String(row[colIdx("BOUTIQUE_ORIGEN")] || '').trim() || '';
      const tar = String(row[colIdx("METODO_PAGO_CLIENTE")] || '').trim() || '';
      const art = String(row[colIdx("ARTICULO_DETALLE")] || '').trim() || '';
      if (cat && !opciones.categorias.includes(cat)) opciones.categorias.push(cat);
      if (bot && !opciones.boutiques.includes(bot)) opciones.boutiques.push(bot);
      if (tar && !opciones.tarjetas.includes(tar)) opciones.tarjetas.push(tar);
      if (art && !opciones.articulos.includes(art)) opciones.articulos.push(art);
    });
    opciones.categorias.sort();
    opciones.boutiques.sort();
    opciones.tarjetas.sort();
    return { success: true, opciones };
  } catch(e) {
    return { success: false, error: e.toString() };
  }
}

function buscarArticulosV3(query, filtros) {
  try {
    const all = obtenerArticulosV3();
    if (!all.success) return all;
    
    const q = (query || '').toLowerCase().trim();
    const filtrados = all.data.filter(p => {
      if (filtros && filtros.status && p.status !== filtros.status) return false;
      if (!q) return true;
      const h = `${p.id} ${p.desc} ${p.cliente} ${p.email}`.toLowerCase();
      return h.includes(q);
    });
    
    return { success: true, data: filtrados, total: filtrados.length };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

function actualizarStatusV3(pedidoNum, nuevoStatus, notas) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(MASTER_SHEET);
    const data = sheet.getDataRange().getValues();
    const hdrs = data[0];
    
    const colPedido = hdrs.indexOf("NUMERO_PEDIDO");
    const colStatus = hdrs.indexOf("UBICACION_ACTUAL");
    const colNotas  = hdrs.indexOf("OBSERVACIONES_NOTAS");

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][colPedido]) === String(pedidoNum)) {
        sheet.getRange(i + 1, colStatus + 1).setValue(nuevoStatus);
        if (notas) {
          const oldNotas = sheet.getRange(i + 1, colNotas + 1).getValue();
          sheet.getRange(i + 1, colNotas + 1).setValue((oldNotas ? oldNotas + "\n" : "") + notas);
        }
        return { success: true };
      }
    }
    return { success: false, error: "Pedido no encontrado" };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

function obtenerMétricasNegocioV3() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(MASTER_SHEET);
    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return { success: true, stats: { ventaTotal:0, utilidadTotal:0, saldoPendiente:0, inversionUSD:0, totalItems:0, conteoHoka:0 } };

    const hdrs = data[0];
    const colIdx = (n) => hdrs.indexOf(n);

    let totalVenta = 0, totalUtilidad = 0, totalSaldo = 0, totalUSD = 0, totalHoka = 0;

    data.slice(1).forEach(row => {
      totalVenta += Number(row[colIdx("PRECIO_VENTA_MXN")]) || 0;
      totalUtilidad += Number(row[colIdx("UTILIDAD_BRUTA")]) || 0;
      totalSaldo += Number(row[colIdx("SALDO_PENDIENTE")]) || 0;
      totalUSD += Number(row[colIdx("COSTO_USD")]) || 0;
      
      const desc = String(row[colIdx("ARTICULO_DETALLE")] || "").toLowerCase();
      if (desc.includes("hoka")) totalHoka++;
    });

    return {
      success: true,
      stats: {
        ventaTotal: totalVenta,
        utilidadTotal: totalUtilidad,
        saldoPendiente: totalSaldo,
        inversionUSD: totalUSD,
        totalItems: data.length - 1,
        conteoHoka: totalHoka
      }
    };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

function crearArticuloV3(datos) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(MASTER_SHEET);
    
    let tipoCambio = 18.5;
    try {
      const cfgSheet = ss.getSheetByName("CONFIG");
      if (cfgSheet) tipoCambio = Number(cfgSheet.getRange(2, 2).getValue()) || 18.5;
    } catch(e) {}

    Logger.log("Recibido datos.img length: " + (datos.img ? datos.img.length : 0));
    
    let linkImagen = "";
    if (datos.img && datos.img.length > 100) {
      Logger.log("Intentando guardar imagen en Drive...");
      const imgResult = guardarImagenEnDrive(datos.img, datos.id);
      Logger.log("Resultado: " + JSON.stringify(imgResult));
      if (imgResult.success) {
        linkImagen = imgResult.url;
      } else {
        linkImagen = "[Imagen no guardada - error: " + imgResult.error + "]";
      }
    }

    const row = new Array(35).fill("");
    const ahora = new Date();
    const fechaStr = ahora.toISOString().split('T')[0];

    row[0]  = datos.id;
    row[1]  = fechaStr;
    row[2]  = datos.id;
    row[3]  = datos.cliente;
    row[4]  = datos.email;
    row[9]  = datos.desc;
    row[10] = datos.marca || '';
    row[11] = datos.boutique;
    row[12] = linkImagen; // LINK DE IMAGENES
    row[13] = datos.usd;
    row[14] = tipoCambio;
    row[15] = datos.usd * tipoCambio;
    row[16] = datos.pventa;
    row[17] = datos.pventa - (datos.usd * tipoCambio);
    row[19] = "Pagado";
    row[21] = "COMPRADO";
    row[24] = "Pendiente";
    row[28] = datos.pventa;
    row[31] = "NO";
    row[32] = datos.notas;

    sheet.appendRow(row);
    
    // Enviar email de confirmación
    if (datos.email && datos.email.includes("@")) {
      enviarEmailConfirmacion(datos);
    }
    
    return { success: true, id: datos.id };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

function enviarEmailConfirmacion(datos) {
  try {
    var destinatario = datos.email;
    var asunto = "📦 Nuevo Pedido #" + datos.id + " - The Sneaker Guys";
    
    var cuerpo = `
<html>
<body style="font-family: Arial, sans-serif; padding: 20px;">
<div style="background: linear-gradient(135deg, #7c6af5, #f472b6); padding: 20px; border-radius: 10px;">
  <h1 style="color: white; margin: 0;">👟 The Sneaker Guys</h1>
</div>

<div style="padding: 20px; background: #f5f5f5; margin-top: 10px;">
  <h2 style="color: #333;">✅ Pedido Confirmado</h2>
  
  <p style="font-size: 16px;"><strong>Pedido #:</strong> ${datos.id}</p>
  <p style="font-size: 16px;"><strong>Artículo:</strong> ${datos.desc}</p>
  <p style="font-size: 16px;"><strong>Categoría:</strong> ${datos.marca}</p>
  <p style="font-size: 16px;"><strong>Boutique:</strong> ${datos.boutique || 'N/A'}</p>
  <p style="font-size: 16px;"><strong>Costo USD:</strong> $${datos.usd}</p>
  <p style="font-size: 16px;"><strong>Precio Venta:</strong> $${datos.pventa}</p>
  <p style="font-size: 16px;"><strong>Destino:</strong> ${datos.destino}</p>
  
  <hr style="border: 1px solid #ddd; margin: 15px 0;">
  
  <p style="color: #666; font-size: 14px;">
    Gracias por tu compra.<br>
    Te mantendráemos informado del estado de tu pedido.
  </p>
</div>

<div style="padding: 10px; background: #333; color: white; text-align: center; font-size: 12px;">
  © 2026 The Sneaker Guys | Logistics v3
</div>
</body>
</html>
    `;
    
    GmailApp.sendEmail(destinatario, asunto, "", {
      htmlBody: cuerpo,
      name: "The Sneaker Guys"
    });
    
    Logger.log("Email enviado a: " + destinatario);
    return { success: true };
  } catch(e) {
    Logger.log("Error email: " + e.toString());
    return { success: false, error: e.toString() };
  }
}

const DRIVE_FOLDER_ID = "1TD5U7TbiNtWAhI8WEYnIdWd_hDTmkZcc";

function testDrive() {
  try {
    var folderId = "1TD5U7TbiNtWAhI8WEYnIdWd_hDTmkZcc";
    var folder = DriveApp.getFolderById(folderId);
    var files = folder.getFiles();
    var fileList = [];
    while (files.hasNext()) {
      var file = files.next();
      fileList.push(file.getName() + " -> " + file.getUrl());
    }
    return { success: true, files: fileList, message: "Drive OK, " + fileList.length + " files" };
  } catch(e) {
    return { success: false, error: e.toString() };
  }
}

function guardarImagenEnDrive(base64Data, pedidoId) {
  try {
    Logger.log("Guardando imagen en Drive...");
    
    if (!base64Data || base64Data.length < 100) {
      return { success: false, error: "No image data" };
    }
    
    var folderId = "1TD5U7TbiNtWAhI8WEYnIdWd_hDTmkZcc";
    var folder = DriveApp.getFolderById(folderId);
    Logger.log("Folder found: " + folder.getName());
    
    var matches = base64Data.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) return { success: false, error: "Invalid base64 format" };
    
    var contentType = matches[1];
    var byteCharacters = Utilities.base64Decode(matches[2]);
    var blob = Utilities.newBlob(byteCharacters, contentType, pedidoId + ".jpg");
    var file = folder.createFile(blob);
    file.setName(pedidoId + "_img");
    
    var url = file.getUrl();
    Logger.log("File created: " + url);
    
    return { success: true, url: url, id: file.getId() };
  } catch(e) {
    Logger.log("Error Drive: " + e.toString());
    return { success: false, error: e.toString() };
  }
}

function generarPedidoID() {

  try {
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    const sheet = ss.getSheetByName(MASTER_SHEET);
    const yr = new Date().getFullYear().toString().slice(-2);
    // Buscamos el último ID para incrementar
    const lastRow = sheet.getLastRow();
    return `TSG${yr}-${String(lastRow).padStart(5, '0')}`;
  } catch(e) {
    return "TSG-ERR-01";
  }
}