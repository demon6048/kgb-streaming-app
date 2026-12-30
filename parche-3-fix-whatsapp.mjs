// ============================================================================
// PARCHE 3: REPARACIÓN TOTAL DE ENVÍO DE CREDENCIALES Y BOTONES WHATSAPP
// ============================================================================
// Uso en la terminal de VS Code (en la raíz de KGBSTREAMING4.0):
//   node parche-3-fix-whatsapp.mjs
//   npm run build
//
// Problemas que resuelve de raíz:
// 1. Bloqueo de popups tras "await" en Firebase: ahora abre WhatsApp de forma
//    sincrónica en el instante del clic (antes de los await en segundo plano).
// 2. Crash silencioso con PINs o servicios numéricos: convierte todo a String
//    seguro antes de usar .includes() o .toLowerCase().
// 3. Teléfonos con formato irregular (+51, espacios, guiones o doble 51):
//    normaliza el número automáticamente antes de abrir wa.me.
// 4. Credenciales de Cuentas Máster incompletas: ahora busca automáticamente
//    el correo y contraseña de la Cuenta Máster al entregar credenciales.
// 5. Bloqueo estricto de navegador / móvil / vista previa: agrega un modal de
//    respaldo automático con enlace nativo <a> ("Abrir WhatsApp Ahora") y botón
//    de copiar mensaje en 1 clic.
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.join(ROOT_DIR, 'src');

const log = (msg) => console.log(`[KGB-PARCHE-3] ${msg}`);
const logOk = (msg) => console.log(`  ✅ ${msg}`);
const logErr = (msg) => console.error(`  ❌ ${msg}`);

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const copyRecursiveSync = (src, dest) => {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
      copyRecursiveSync(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }
};

const createSafetyBackup = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const backupDir = path.join(ROOT_DIR, '.backups', `backup-pre-parche-3-whatsapp-${stamp}`);
  ensureDir(backupDir);
  copyRecursiveSync(SRC_DIR, path.join(backupDir, 'src'));
  return backupDir;
};

// ============================================================================
// 1. SERVICIO WHATSAPP BLINDADO (src/services/whatsapp.js)
// ============================================================================
const WHATSAPP_SERVICE_CODE = `// ==========================================
// SERVICIO DE MENSAJERÍA WHATSAPP BLINDADO Y MOTOR ANTI-SPAM
// ==========================================
import {
  parametros,
  CATALOG_URL,
  CABECERAS_ANTISPAM,
  CIERRES_ANTISPAM,
  FIRMAS_CATALOGO_DISIMULADAS,
  CABECERAS_REGALO_VIP,
  CIERRES_REGALO_VIP,
  CABECERAS_ENGANCHE_CONOCIDOS,
  CIERRES_ENGANCHE_CONOCIDOS,
  MENSAJES_AGRADECIMIENTO_RECOMENDADOS
} from '../config/constants';
import { formatDateToLocal } from './utils';

// Listener global para mostrar modal de respaldo si el navegador bloquea window.open
let whatsAppFallbackListener = null;

export const setWhatsAppLauncherListener = (listener) => {
  whatsAppFallbackListener = listener;
};

// Limpia el número (quita +, espacios, guiones) y evita duplicar el código de país (ej. 5151...)
export const normalizeWhatsAppPhone = (telefono, codigoPais = parametros.codigoPais) => {
  const digits = String(telefono ?? '').replace(/\\D/g, '');
  if (!digits) return '';
  const code = String(codigoPais ?? '51').replace(/\\D/g, '');
  if (code && digits.startsWith(code) && digits.length >= code.length + 8) {
    return digits;
  }
  return \`\${code}\${digits}\`;
};

export const buildWhatsAppUrl = (telefono, message, codigoPais = parametros.codigoPais) => {
  const fullPhone = normalizeWhatsAppPhone(telefono, codigoPais);
  if (!fullPhone) return '';
  return \`https://wa.me/\${fullPhone}?text=\${encodeURIComponent(String(message ?? ''))}\`;
};

export const getCatalogSignature = (seed = null) => {
  const idx = seed !== null
    ? (Math.abs(seed) % FIRMAS_CATALOGO_DISIMULADAS.length)
    : Math.floor(Math.random() * FIRMAS_CATALOGO_DISIMULADAS.length);
  return \`\\n\\n━━━━━━━━━━━━━━━━━━\\n\${FIRMAS_CATALOGO_DISIMULADAS[idx]}\`;
};

// Abre WhatsApp con detección real de bloqueo de popups + respaldo automático
export const openWhatsApp = (telefono, message, codigoPais = parametros.codigoPais) => {
  const textSafe = String(message ?? '');
  const fullPhone = normalizeWhatsAppPhone(telefono, codigoPais);

  if (!fullPhone) {
    if (typeof whatsAppFallbackListener === 'function') {
      whatsAppFallbackListener({
        error: 'Este cliente no tiene un número de WhatsApp válido registrado.',
        url: '',
        phone: '',
        message: textSafe
      });
    }
    return { ok: false, reason: 'missing_phone', url: '' };
  }

  const url = \`https://wa.me/\${fullPhone}?text=\${encodeURIComponent(textSafe)}\`;
  let win = null;

  try {
    // No pasamos 'noopener' en features porque hace que window.open retorne null aunque abra
    win = window.open(url, '_blank');
    if (win) {
      try { win.opener = null; } catch (e) {}
    }
  } catch (err) {
    win = null;
  }

  // Si el navegador bloqueó la ventana emergente, mostramos el modal de respaldo con enlace nativo <a>
  if (!win || win.closed || typeof win.closed === 'undefined') {
    if (typeof whatsAppFallbackListener === 'function') {
      whatsAppFallbackListener({
        error: '',
        url,
        phone: fullPhone,
        message: textSafe,
        blocked: true
      });
    }
    return { ok: false, blocked: true, url };
  }

  return { ok: true, blocked: false, url };
};

export const buildCatalogOfferMessage = ({ clientName, productObj, discountPercent = 0, headerIdx = null, footerIdx = null }) => {
  if (!productObj) return '';
  const nombreFinal = String(clientName || 'Cliente');
  const poolCabeceras = [
    ...CABECERAS_ANTISPAM,
    ...(Array.isArray(productObj.ofrecer) ? productObj.ofrecer : [])
  ];
  const chosenHeaderIdx = headerIdx !== null ? (headerIdx % poolCabeceras.length) : Math.floor(Math.random() * poolCabeceras.length);
  const chosenFooterIdx = footerIdx !== null ? (footerIdx % CIERRES_ANTISPAM.length) : Math.floor(Math.random() * CIERRES_ANTISPAM.length);

  let cabecera = String(poolCabeceras[chosenHeaderIdx] || CABECERAS_ANTISPAM[0]);
  cabecera = cabecera
    .replace(/{nombre}/gi, nombreFinal)
    .replace(/{producto}/gi, String(productObj.nombre || 'nuestro servicio'))
    .replace(/{negocio}/gi, parametros.nombreNegocio);

  let msg = \`\${cabecera}\\n\\n\`;

  if (productObj.beneficios && String(productObj.beneficios).trim() !== '') {
    msg += \`📋 *¿QUÉ INCLUYE \${String(productObj.nombre || '').toUpperCase()}?*\\n\${String(productObj.beneficios).trim()}\\n\\n\`;
  }

  const precioNum = parseFloat(productObj.precio);
  if (!isNaN(precioNum) && precioNum > 0) {
    if (discountPercent > 0) {
      const precioFinal = (precioNum * (1 - discountPercent / 100)).toFixed(2).replace(/\\.00$/, '');
      msg += \`🔥 *PROMOCIÓN ESPECIAL PARA TI (-\${discountPercent}% DSCTO):*\\n\`;
      msg += \`❌ Precio normal: ~S/ \${precioNum.toFixed(2).replace(/\\.00$/, '')}~\\n\`;
      msg += \`✅ *Precio con descuento hoy:* *S/ \${precioFinal}*\\n\\n\`;
    } else {
      msg += \`💰 *PRECIO:* *S/ \${precioNum.toFixed(2).replace(/\\.00$/, '')}*\\n\\n\`;
    }
  }

  if (productObj.reglas && String(productObj.reglas).trim() !== '') {
    msg += \`🛡️ *REGLAS DE USO Y GARANTÍA:*\\n\${String(productObj.reglas).trim()}\\n\\n\`;
  }

  msg += CIERRES_ANTISPAM[chosenFooterIdx];
  msg += getCatalogSignature(chosenFooterIdx);
  return msg;
};

export const buildVipGiftMessage = ({
  clientName,
  platformName,
  correo,
  clave,
  perfil,
  pin,
  reglasVip,
  hideExpiry = true,
  fechaVencimientoStr = '',
  headerIdx = null,
  footerIdx = null
}) => {
  const nombreFinal = String(clientName || 'Cliente');
  const prodFinal = String(platformName || 'HBO Max');
  const hIdx = headerIdx !== null ? (headerIdx % CABECERAS_REGALO_VIP.length) : Math.floor(Math.random() * CABECERAS_REGALO_VIP.length);
  const fIdx = footerIdx !== null ? (footerIdx % CIERRES_REGALO_VIP.length) : Math.floor(Math.random() * CIERRES_REGALO_VIP.length);

  const cabecera = CABECERAS_REGALO_VIP[hIdx]
    .replace(/{nombre}/gi, nombreFinal)
    .replace(/{producto}/gi, prodFinal)
    .replace(/{negocio}/gi, parametros.nombreNegocio);

  let msg = \`\${cabecera}\\n\\n\`;
  msg += \`🎬 *TUS ACCESOS VIP (\${prodFinal.toUpperCase()}):*\\n\`;
  msg += \`👤 *Correo:* \${correo || 'Por asignar'}\\n\`;
  msg += \`🔑 *Contraseña:* \${clave || 'Por asignar'}\\n\`;
  msg += \`📺 *Perfil Asignado:* Perfil \${perfil || '1'}\\n\`;
  if (pin !== undefined && pin !== null && String(pin).trim() !== '') {
    msg += \`🔐 *PIN del Perfil:* \${String(pin).trim()}\\n\`;
  }
  if (!hideExpiry && fechaVencimientoStr) {
    msg += \`📅 *Válido hasta:* \${fechaVencimientoStr}\\n\`;
  }

  if (reglasVip && String(reglasVip).trim() !== '') {
    msg += \`\\n🛡️ *RECOMENDACIONES PARA CONSERVAR TU REGALO:*\\n\${String(reglasVip).trim()}\\n\`;
  }

  msg += \`\\n\${CIERRES_REGALO_VIP[fIdx]}\`;
  msg += getCatalogSignature(fIdx);
  return msg;
};

export const buildEngancheConocidosMessage = ({
  clientName,
  platformName,
  days = 15,
  correo,
  clave,
  perfil,
  pin,
  serieGancho = '',
  headerIdx = null,
  footerIdx = null
}) => {
  const nombreFinal = String(clientName || 'Amigo/a');
  const prodFinal = String(platformName || 'HBO Max');
  const hIdx = headerIdx !== null ? (headerIdx % CABECERAS_ENGANCHE_CONOCIDOS.length) : Math.floor(Math.random() * CABECERAS_ENGANCHE_CONOCIDOS.length);
  const fIdx = footerIdx !== null ? (footerIdx % CIERRES_ENGANCHE_CONOCIDOS.length) : Math.floor(Math.random() * CIERRES_ENGANCHE_CONOCIDOS.length);

  const cabecera = CABECERAS_ENGANCHE_CONOCIDOS[hIdx]
    .replace(/{nombre}/gi, nombreFinal)
    .replace(/{producto}/gi, prodFinal)
    .replace(/{dias}/gi, String(days || 15));

  let msg = \`\${cabecera}\\n\\n\`;
  msg += \`🎬 *TUS ACCESOS DE CORTESÍA (\${prodFinal.toUpperCase()}):*\\n\`;
  msg += \`👤 *Correo:* \${correo || 'Por asignar'}\\n\`;
  msg += \`🔑 *Contraseña:* \${clave || 'Por asignar'}\\n\`;
  msg += \`📺 *Perfil Asignado:* Perfil \${perfil || '1'}\\n\`;
  if (pin !== undefined && pin !== null && String(pin).trim() !== '') {
    msg += \`🔐 *PIN:* \${String(pin).trim()}\\n\`;
  }
  if (serieGancho && String(serieGancho).trim() !== '') {
    msg += \`\\n💡 *Recomendación para empezar:* \${String(serieGancho).trim()}\\n\`;
  }

  msg += \`\\n\${CIERRES_ENGANCHE_CONOCIDOS[fIdx]}\`;
  msg += \`\\n\\n━━━━━━━━━━━━━━━━━━\\n✨ *Por cierto, si algún día tú o alguien en casa busca Disney+, Netflix, Prime, antivirus o software, ya tengo todo ordenado en mi nuevo catálogo web:*\\n👉 \${CATALOG_URL}\`;
  return msg;
};

export const buildAgradecimientoRecomendadoMessage = ({ clientName, msgIdx = null }) => {
  const nombreFinal = String(clientName || 'Amigo/a');
  const idx = msgIdx !== null
    ? (Math.abs(msgIdx) % MENSAJES_AGRADECIMIENTO_RECOMENDADOS.length)
    : Math.floor(Math.random() * MENSAJES_AGRADECIMIENTO_RECOMENDADOS.length);

  const cuerpo = MENSAJES_AGRADECIMIENTO_RECOMENDADOS[idx]
    .replace(/{nombre}/gi, nombreFinal)
    .replace(/{negocio}/gi, parametros.nombreNegocio);

  return \`\${cuerpo}\${getCatalogSignature(idx)}\`;
};

export const getCleanServiceNameForMessage = (client) => {
  const raw = String(client?.servicio ?? '').trim();
  if (String(client?.categoria || '').toLowerCase() !== 'antivirus') return raw;
  const lower = raw.toLowerCase();
  if (lower.includes('mobile') || lower.includes('celular') || lower.includes('android')) return 'ESET Mobile Security';
  if (lower.includes('eset') || lower.includes('nod32')) return 'ESET NOD32';
  if (lower.includes('kaspersky')) return 'Kaspersky';
  if (lower.includes('mcafee')) return 'McAfee';
  if (lower.includes('norton')) return 'Norton';
  if (lower.includes('bitdefender')) return 'Bitdefender';
  if (lower.includes('avast')) return 'Avast';
  return raw.replace(/\\b(premium|standard|plus|total protection|internet security|file security)\\b/gi, '').replace(/\\s+/g, ' ').trim() || raw;
};

export const buildStandardWhatsAppMessage = ({
  client,
  type,
  tipoCuenta,
  arrayClientesMultiples = null,
  customOfferOptions = null,
  plantillas = [],
  cuentasMaster = []
}) => {
  let msg = '';
  const safeClient = client || {};
  const isMaster = Boolean(safeClient.idMaster);
  const fechaVencimiento = formatDateToLocal(safeClient.fechaVencimiento);
  const nombreServicioMsg = getCleanServiceNameForMessage(safeClient);
  const clientName = String(safeClient.nombre || 'Cliente');
  const clientCat = String(safeClient.categoria || 'streaming').toLowerCase();

  const configSoft = (Array.isArray(plantillas) ? plantillas : []).find(
    p => p?.nombre && safeClient.servicio && String(p.nombre).trim().toLowerCase() === String(safeClient.servicio).trim().toLowerCase()
  );

  if (type === 'ofrecer_catalogo' && customOfferOptions?.productObj) {
    return buildCatalogOfferMessage({
      clientName,
      productObj: customOfferOptions.productObj,
      discountPercent: customOfferOptions.discountPercent || 0
    });
  }

  if (type === 'ofrecer') {
    if (configSoft) {
      msg = buildCatalogOfferMessage({
        clientName,
        productObj: configSoft,
        discountPercent: 0
      });
    } else {
      const headerRandom = CABECERAS_ANTISPAM[Math.floor(Math.random() * CABECERAS_ANTISPAM.length)]
        .replace(/{nombre}/gi, clientName)
        .replace(/{producto}/gi, nombreServicioMsg || 'nuestro servicio')
        .replace(/{negocio}/gi, parametros.nombreNegocio);
      const footerRandom = CIERRES_ANTISPAM[Math.floor(Math.random() * CIERRES_ANTISPAM.length)];
      msg = \`\${headerRandom}\\n\\n\${footerRandom}\`;
    }
  } else if (type === 'venta') {
    msg += \`¡Hola \${clientName}! 👋\\nTe escribimos de *\${parametros.nombreNegocio}*.\\n\\nTu \${clientCat === 'antivirus' ? 'licencia' : 'cuenta'} de *\${nombreServicioMsg}* ha sido activada con éxito.\\n\\n\`;

    if (clientCat === 'software' && configSoft?.beneficios) {
      msg += \`\${String(configSoft.beneficios)}\\n\\n\`;
    }

    msg += \`*TUS CREDENCIALES DE ACCESO:*\\n\`;
    if (clientCat === 'antivirus') {
      msg += \`🛡️ Key de Activación: *\${String(safeClient.proveedorKey || '')}*\\n\\n\`;
      msg += \`*INSTRUCCIONES DE INSTALACIÓN:*\\n\`;

      const servicioLower = String(safeClient.servicio || '').toLowerCase();
      if (servicioLower.includes('mobile') || servicioLower.includes('celular') || servicioLower.includes('android')) {
        msg += \`1️⃣ Entra a la Play Store o App Store en tu celular y descarga la app *ESET Mobile Security*.\\n\`;
        msg += \`2️⃣ Abre la aplicación, omite los pasos iniciales y ve a la opción de 'Suscripción' o 'Ingresar clave de licencia'.\\n\`;
        msg += \`3️⃣ Pega la Key de Activación que te enviamos arriba.\\n\`;
      } else if (servicioLower.includes('eset') || servicioLower.includes('nod32') || servicioLower.includes('internet security')) {
        msg += \`1️⃣ Descarga el instalador oficial desde este enlace: https://download.eset.com/com/eset/tools/installers/live_eav/latest/eset_nod32_antivirus_live_installer.exe\\n\`;
        msg += \`2️⃣ Abre el archivo descargado y presiona "Siguiente" hasta que el programa te pida la clave de activación.\\n\`;
        msg += \`3️⃣ Escribe o pega la Key de Activación que te hemos enviado.\\n\`;
        msg += \`4️⃣ Continúa presionando "Siguiente" para finalizar y ¡listo! Disfruta de tu equipo totalmente protegido.\\n\`;
      } else {
        msg += \`Ingresa al aplicativo de tu antivirus *\${nombreServicioMsg}* y utiliza la Key de Activación proporcionada para activar tu protección.\\n\`;
      }
    } else if (clientCat === 'software') {
      msg += \`👤 Correo de acceso: \${String(safeClient.correoExterno || '')}\\n🔑 Contraseña: \${String(safeClient.claveExterna || '')}\\n\`;
    } else if (isMaster || tipoCuenta === 'master') {
      const listaParaMsg = Array.isArray(arrayClientesMultiples) && arrayClientesMultiples.length > 0 ? arrayClientesMultiples : [safeClient];
      const masterObj = (Array.isArray(cuentasMaster) ? cuentasMaster : []).find(m => m.id === safeClient.idMaster);
      if (masterObj) {
        if (masterObj.correo) msg += \`👤 Correo: \${String(masterObj.correo)}\\n\`;
        if (masterObj.clave) msg += \`🔑 Contraseña: \${String(masterObj.clave)}\\n\`;
      }
      listaParaMsg.forEach((c, idx) => {
        const pinStr = c?.pin !== undefined && c?.pin !== null ? String(c.pin).trim() : '';
        msg += \`📺 Perfil Asignado: P\${String(c?.perfil || '1')}\\n\`;
        if (pinStr) {
          if (pinStr.includes('@')) msg += \`📧 Invitación: \${pinStr}\\n\`;
          else msg += \`🔐 PIN: \${pinStr}\\n\`;
        }
        if (idx < listaParaMsg.length - 1) msg += \`\\n\`;
      });
    } else if (!isMaster && safeClient.correoExterno) {
      const listaParaMsg = Array.isArray(arrayClientesMultiples) && arrayClientesMultiples.length > 0 ? arrayClientesMultiples : [safeClient];
      listaParaMsg.forEach((c, idx) => {
        const pinStr = c?.pin !== undefined && c?.pin !== null ? String(c.pin).trim() : '';
        if (idx === 0) msg += \`👤 Correo: \${String(c?.correoExterno || '')}\\n🔑 Clave: \${String(c?.claveExterna || '')}\\n\`;
        msg += \`📺 Perfil: \${String(c?.perfilExterno || c?.perfil || '')}\\n\`;
        if (pinStr) {
          if (pinStr.includes('@')) msg += \`📧 Invitación: \${pinStr}\\n\`;
          else msg += \`🔐 PIN: \${pinStr}\\n\`;
        }
        if (idx < listaParaMsg.length - 1) msg += \`\\n\`;
      });
    } else {
      msg += \`📺 Servicio: \${nombreServicioMsg}\\n\`;
      if (safeClient.perfil) msg += \`📺 Perfil: P\${String(safeClient.perfil)}\\n\`;
    }
    msg += \`\\n📅 Vencimiento programado: \${fechaVencimiento}\\n\\n¡Gracias por confiar en \${parametros.nombreNegocio}! 💼💙\`;
  } else if (type === 'reenganche') {
    msg += \`¡Hola \${clientName}! 👋\\nTe escribimos de *\${parametros.nombreNegocio}*.\\n\\n\`;
    const opcionesReenganche = [
      \`Hace un tiempo disfrutaste de nuestros servicios y queríamos pasar a saludarte. ✨\\n\\nSi en algún momento deseas volver a activar tu servicio de *\${nombreServicioMsg}* o explorar otras plataformas profesionales y de entretenimiento, ¡avísanos!\\n\\nEstaremos muy felices de volver a atenderte. 😊💙\`,
      \`Esperamos que te encuentres súper bien. 🌟\\n\\nNotamos que hace tiempo no tienes activo tu servicio de *\${nombreServicioMsg}*. Si deseas retomarlo o probar alguna otra plataforma con nosotros, aquí seguimos a tu disposición. ¡Te extrañamos por \${parametros.nombreNegocio}! 🚀\`
    ];
    msg += opcionesReenganche[Math.floor(Math.random() * opcionesReenganche.length)];
  } else {
    msg += \`¡Hola \${clientName}! 👋\\nTe escribimos de *\${parametros.nombreNegocio}*.\\n\\n\`;
    let opcionesAlerta = [];
    if (clientCat === 'software') {
      opcionesAlerta = [
        \`Pasábamos a recordarte amablemente que tu licencia profesional de *\${nombreServicioMsg}* culmina el *\${fechaVencimiento}*.\\n\\nSi deseas renovar tu cuenta para no perder acceso a tus herramientas de trabajo, escríbenos por aquí y lo gestionamos de inmediato. 💼😊\`,
        \`¡Atención con tus herramientas! ⚙️ Tu cuenta de *\${nombreServicioMsg}* se vence el *\${fechaVencimiento}*.\\n\\nPara no interrumpir tus proyectos, confírmanos si gustas renovar y lo preparamos todo. ¡Saludos profesionales!\`
      ];
    } else if (isMaster) {
      const pinStr = safeClient.pin !== undefined && safeClient.pin !== null ? String(safeClient.pin).trim() : '';
      const pinLine = pinStr ? (pinStr.includes('@') ? \`📧 Invitación: \${pinStr}\\n\` : \`🔐 PIN: \${pinStr}\\n\`) : '';
      const accesoStr = \`\\n📺 Perfil: P\${String(safeClient.perfil || '1')}\\n\${pinLine}\`;
      opcionesAlerta = [
        \`Pasábamos a recordarte amablemente que tu servicio de *\${nombreServicioMsg}* culmina el *\${fechaVencimiento}*.\\n\\nPara tu comodidad, te recordamos tu acceso:\${accesoStr}\\nSi deseas continuar disfrutando del servicio, con gusto te ayudamos. Estaremos felices de mantenerte con nosotros. 😊🍿\`,
        \`¡Aviso de vencimiento! ⚠ Tu cuenta de *\${nombreServicioMsg}* vence el *\${fechaVencimiento}*.\\n\\nAquí tienes tus datos de acceso actuales:\${accesoStr}\\nPara no perder el acceso a tus perfiles, confírmanos por aquí si deseas renovar. ¡Gracias por elegirnos! 💙\`
      ];
    } else if (clientCat === 'antivirus') {
      opcionesAlerta = [
        \`Pasábamos a recordarte amablemente que tu licencia de *\${nombreServicioMsg}* culmina el *\${fechaVencimiento}*.\\n\\nSi deseas renovar tu licencia para mantener la seguridad de tu equipo, escríbenos por aquí y con gusto te ayudamos con la actualización. 🛡️😊\`
      ];
    } else {
      opcionesAlerta = [
        \`Pasábamos a recordarte amablemente que tu servicio de *\${nombreServicioMsg}* culmina el *\${fechaVencimiento}*.\\n\\nSi te gustaría continuar disfrutando del servicio, por favor avísanos por este medio y con mucho gusto te ayudamos a gestionarlo. 😊💙\`
      ];
    }
    msg += opcionesAlerta[Math.floor(Math.random() * opcionesAlerta.length)];
  }

  if (!msg.includes(CATALOG_URL)) {
    msg += getCatalogSignature();
  }

  return msg;
};

export const buildEsetGiftMessage = ({ client, llave, fechaVencimiento, isAsiduo }) => {
  const mensajeAsiduo = isAsiduo
    ? \`\\n\\n⭐ *BENEFICIO EXCLUSIVO:* Al ser uno de nuestros clientes más fieles, ¡no te olvides de reclamar tu nueva clave cada mes con nosotros! 🚀\`
    : '';

  return \`¡Hola \${String(client?.nombre || 'Cliente')}! 👋 Te escribimos de *\${parametros.nombreNegocio}*.\\n\\n¡Queremos agradecerte por tu constante preferencia! 🎉 Como muestra de nuestro aprecio, te hemos obsequiado una licencia de *ESET Mobile Security* exclusivamente para tu celular, totalmente GRATIS. 🎁\\n\\n*TUS DATOS DE ACTIVACIÓN:*\\n🛡️ Key de Activación: *\${String(llave || '')}*\\n📅 Válida hasta: \${formatDateToLocal(fechaVencimiento)}\\n\\n*INSTRUCCIONES DE INSTALACIÓN:*\\n1️⃣ Entra a la Play Store o App Store en tu celular y descarga la aplicación *ESET Mobile Security*.\\n2️⃣ Abre la app, omite los pasos iniciales y ve a la opción de 'Suscripción' o 'Ingresar clave de licencia'.\\n3️⃣ Pega el código de activación que te hemos enviado arriba.\${mensajeAsiduo}\\n\\n¡Disfruta tu regalo y gracias por confiar siempre en \${parametros.nombreNegocio}! 💙\${getCatalogSignature()}\`;
};
`;

// ============================================================================
// 2. MODAL DE RESPALDO WHATSAPP (src/ui/WhatsAppFallbackModal.jsx)
// ============================================================================
const WHATSAPP_FALLBACK_MODAL_CODE = `import React, { useState } from 'react';
import { MessageCircle, Copy, Check, ExternalLink, X, AlertTriangle } from 'lucide-react';

const WhatsAppFallbackModal = ({ fallbackData, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!fallbackData) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fallbackData.message || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Fallback clásico si clipboard API no está disponible
      const ta = document.createElement('textarea');
      ta.value = fallbackData.message || '';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 z-[260] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-green-500 text-white flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-6 h-6" />
            <div>
              <h3 className="font-black text-base">Mensaje de WhatsApp Listo</h3>
              <p className="text-xs text-emerald-100">
                {fallbackData.phone ? \`Destino: +\${fallbackData.phone}\` : 'Verifica el número de destino'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/20 hover:bg-black/30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {fallbackData.error ? (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{fallbackData.error}</span>
            </div>
          ) : (
            <p className="text-xs text-slate-600 font-medium">
              Tu navegador retuvo la ventana emergente automática. Toca el botón verde para abrir WhatsApp directamente o copia el mensaje:
            </p>
          )}

          <div className="bg-slate-900 text-emerald-100 rounded-2xl p-3.5 text-xs whitespace-pre-wrap max-h-52 overflow-y-auto font-sans leading-relaxed border border-slate-700">
            {fallbackData.message}
          </div>

          <div className="space-y-2.5">
            {fallbackData.url && (
              <a
                href={fallbackData.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" /> Abrir WhatsApp Ahora
              </a>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copied ? '¡Copiado!' : 'Copiar Texto'}
              </button>

              {fallbackData.url ? (
                <a
                  href={fallbackData.url}
                  className="py-2.5 px-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5 text-center"
                >
                  Abrir Aquí Mismo
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 text-white font-bold text-xs"
                >
                  Cerrar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppFallbackModal;
`;

// ============================================================================
// 3. GENERADOR DE src/App.jsx PRESERVANDO FIREBASE + STOCK CENTRAL (SI EXISTE)
// ============================================================================
const buildAppCode = ({ hasStockCentral }) => `import React, { useState, useEffect, useMemo } from 'react';
import { Menu, DownloadCloud, RefreshCw } from 'lucide-react';
import './index.css';

// Configuración y Servicios Híbridos (Firebase Jefe + Sheets Empleado)
import { parametros, ADMIN_PASSWORD, LOGO_URL } from './config/constants';
import { getToday, getDaysRemaining, addMonthsToDate } from './services/utils';
import { subscribeToAllCollections } from './services/firebaseApi';
import {
  executeHybridSync,
  setSheetsBackupStatusListener,
  migrateFromSheetsToFirebase,
  backupAllFirebaseToSheets
} from './services/dataService';
import {
  buildStandardWhatsAppMessage,
  buildEsetGiftMessage,
  openWhatsApp,
  setWhatsAppLauncherListener
} from './services/whatsapp';

// Interfaz Compartida (UI)
import KgbNeonLogo from './ui/KgbNeonLogo';
import Sidebar from './ui/Sidebar';
import LoginScreen from './ui/LoginScreen';
import {
  SyncIndicator,
  DatabaseCenterModal,
  ToastContainer,
  ConfirmModal,
  EsetGiftModal
} from './ui/FeedbackUI';
import ClientFormModal from './ui/ClientFormModal';
import WaActionModal from './ui/WaActionModal';
import WhatsAppFallbackModal from './ui/WhatsAppFallbackModal';

// Módulos Independientes
import Dashboard from './modules/Dashboard';
import CatalogoOfertasView from './modules/CatalogoOfertasView';
import RegalosVipHboView from './modules/RegalosVipHboView';
import EngancheConocidosView from './modules/EngancheConocidosView';
import AgradecerRecomendadosView from './modules/AgradecerRecomendadosView';
import StreamingList from './modules/StreamingList';
import SoftwareList from './modules/SoftwareList';
import AntivirusList from './modules/AntivirusList';
import CampanasList from './modules/CampanasList';
${hasStockCentral ? "import StockCentralView from './modules/StockCentralView';\n" : ""}import MasterAccountsList from './modules/MasterAccountsList';
import StockAntivirusList from './modules/StockAntivirusList';
import Configuracion from './modules/Configuracion';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('kgb_auth') === 'true');
  const [passwordInput, setPasswordInput] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginError, setLoginError] = useState(false);

  const [clientes, setClientes] = useState([]);
  const [cuentasMaster, setCuentasMaster] = useState([]);
  const [stockAV, setStockAV] = useState([]);
  const [plantillas, setPlantillas] = useState([]);
  const [integrantes, setIntegrantes] = useState([{ id: 'int1', nombre: 'Equipo Principal', telefono: '51999999999' }]);

  const [syncStatus, setSyncStatus] = useState('conectando');
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [sheetsBackupStatus, setSheetsBackupStatus] = useState('ok');
  const [sheetsPending, setSheetsPending] = useState(0);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [dbBusyText, setDbBusyText] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [esetGiftClient, setEsetGiftClient] = useState(null);

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [initialCategory, setInitialCategory] = useState('streaming');
  const [waActionModal, setWaActionModal] = useState(null);
  const [waFallbackData, setWaFallbackData] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setLoginError(false);
    setTimeout(() => {
      if (passwordInput === ADMIN_PASSWORD) {
        localStorage.setItem('kgb_auth', 'true');
        setIsAuthenticated(true);
      } else {
        setLoginError(true);
        setIsAuthenticating(false);
      }
    }, 900);
  };

  // Escucha el modal de respaldo cuando un navegador bloquea la ventana emergente de WhatsApp
  useEffect(() => {
    setWhatsAppLauncherListener((data) => {
      setWaFallbackData(data);
    });
    return () => setWhatsAppLauncherListener(null);
  }, []);

  // Escucha el estado del respaldo en segundo plano a Google Sheets ("El Empleado")
  useEffect(() => {
    setSheetsBackupStatusListener((status, pending) => {
      setSheetsBackupStatus(status);
      setSheetsPending(pending);
    });
    return () => setSheetsBackupStatusListener(null);
  }, []);

  // Conexión en tiempo real a Firebase Firestore ("El Jefe")
  useEffect(() => {
    if (!isAuthenticated) return;
    setSyncStatus('conectando');

    const unsubscribe = subscribeToAllCollections({
      onClientes: (rows) => setClientes(rows),
      onMasters: (rows) => setCuentasMaster(rows),
      onStockAV: (rows) => setStockAV(rows),
      onPlantillas: (rows) => setPlantillas(rows),
      onIntegrantes: (rows) => setIntegrantes(rows),
      onInitialLoadComplete: () => {
        setFirebaseReady(true);
        setSyncStatus('sincronizado');
      },
      onError: () => {
        setSyncStatus('error');
      }
    });

    return () => unsubscribe();
  }, [isAuthenticated]);

  const syncToSheets = async (accion, payload) => {
    setSyncStatus('sincronizando');
    try {
      await executeHybridSync(accion, payload);
      setSyncStatus('sincronizado');
      return true;
    } catch (error) {
      console.error('[Firebase Jefe] Error al guardar:', error);
      setSyncStatus('error');
      showToast('Error al guardar en Firebase (revisa reglas o conexión)', 'error');
      return false;
    }
  };

  const handleMigrateFromSheets = async () => {
    if (dbBusyText) return;
    setDbBusyText('Conectando con Google Sheets...');
    try {
      const counts = await migrateFromSheetsToFirebase((msg) => setDbBusyText(msg));
      const total = counts.clientes + counts.masters + counts.stockAV + counts.plantillas + counts.integrantes;
      showToast(\`🚀 ¡Listo! \${total} registros migrados a Firebase (\${counts.clientes} clientes)\`);
      setIsDbModalOpen(false);
    } catch (err) {
      console.error('Error migrando desde Sheets:', err);
      showToast('No se pudo importar desde Google Sheets', 'error');
    } finally {
      setDbBusyText('');
    }
  };

  const handleForceBackupToSheets = async () => {
    if (dbBusyText) return;
    setDbBusyText('Iniciando respaldo total a Google Sheets...');
    try {
      const total = await backupAllFirebaseToSheets(
        { clientes, cuentasMaster, stockAV, plantillas },
        (msg) => setDbBusyText(msg)
      );
      showToast(\`📋 ¡Respaldo completo! \${total} registros espejados en Google Sheets\`);
    } catch (err) {
      console.error('Error respaldando a Sheets:', err);
      showToast('Error parcial respaldando a Google Sheets', 'error');
    } finally {
      setDbBusyText('');
    }
  };

  useEffect(() => {
    document.title = 'KGB STREAMING';
    ['icon', 'shortcut icon', 'apple-touch-icon'].forEach((rel) => {
      let link = document.querySelector(\`link[rel="\${rel}"]\`);
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.type = 'image/png';
      link.href = LOGO_URL;
    });
  }, []);

  const processedClients = useMemo(() => {
    return clientes.map(client => {
      const rawCat = String(client.categoria || '').trim().toLowerCase();
      let normalizedCat = 'streaming';
      if (rawCat === 'antivirus' || (!rawCat && client.proveedorKey)) normalizedCat = 'antivirus';
      else if (rawCat === 'software') normalizedCat = 'software';

      const days = getDaysRemaining(client.fechaVencimiento);
      let statusInfo = { text: 'Activo', color: 'bg-green-100 text-green-800', urgency: 0 };
      if (days < 0) statusInfo = { text: 'Vencido', color: 'bg-gray-200 text-gray-800', urgency: 5 };
      else if (days === 0) statusInfo = { text: 'Vence hoy', color: 'bg-red-600 text-white', urgency: 4 };
      else if (days === 1) statusInfo = { text: 'Vence mañana', color: 'bg-red-100 text-red-800', urgency: 3 };
      else if (days <= 3) statusInfo = { text: 'Aviso Importante', color: 'bg-orange-100 text-orange-800', urgency: 2 };
      else if (days <= parametros.diasAlerta) statusInfo = { text: 'Próximo a vencer', color: 'bg-yellow-100 text-yellow-800', urgency: 1 };
      return { ...client, categoria: normalizedCat, daysRemaining: days, statusInfo };
    });
  }, [clientes]);

  const urgentClients = useMemo(() => {
    return processedClients.filter(c => c.statusInfo.urgency > 0).sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [processedClients]);

  const stats = useMemo(() => ({
    streamingPropios: clientes.filter(c => c.categoria === 'streaming' && c.idMaster).length,
    streamingExternos: clientes.filter(c => c.categoria === 'streaming' && !c.idMaster).length,
    software: clientes.filter(c => c.categoria === 'software').length,
    alertasPropias: urgentClients.filter(c => c.categoria === 'streaming' && c.idMaster && c.daysRemaining >= 0).length,
    alertasExternas: urgentClients.filter(c => c.categoria === 'streaming' && !c.idMaster && c.daysRemaining >= 0).length,
    antivirus: clientes.filter(c => c.categoria === 'antivirus').length,
    inactivos: processedClients.filter(c => c.daysRemaining < 0).length,
    llavesDisponibles: stockAV.filter(k => k.estado === 'Disponible').length
  }), [clientes, urgentClients, processedClients, stockAV]);

  const handleDeleteClient = (id) => {
    setConfirmAction({
      message: '¿Eliminar este registro permanentemente?',
      onConfirm: async () => {
        setClientes(prev => prev.filter(c => c.id !== id));
        setConfirmAction(null);
        showToast('Registro eliminado');
        await syncToSheets('eliminarCliente', { id });
      }
    });
  };

  // Blindado con try/catch + cuentasMaster para enviar correo y clave + respaldo si hay popup blocker
  const triggerWhatsAppAlert = (client, type, tipoCuenta, arrayClientesMultiples = null, customOfferOptions = null) => {
    try {
      const msg = buildStandardWhatsAppMessage({
        client,
        type,
        tipoCuenta,
        arrayClientesMultiples,
        customOfferOptions,
        plantillas,
        cuentasMaster
      });
      setWaActionModal(null);
      openWhatsApp(client?.telefono, msg, parametros.codigoPais);
    } catch (err) {
      console.error('[WhatsApp] Error generando mensaje:', err);
      showToast('Error al armar el mensaje de WhatsApp', 'error');
    }
  };

  // Abre WhatsApp SINCRÓNICAMENTE antes de los await para que ningún navegador lo bloquee
  const handleSaveClient = async (clientData, sendWhatsApp = false, tipoCuenta = 'master', idLlaveUsada = null, perfilesAdicionales = []) => {
    setIsClientModalOpen(false);
    showToast('Guardado al instante en Firebase ⚡');

    const isNew = !clientData.id;
    const finalClient = { ...clientData, id: isNew ? \`C_\${Date.now()}\` : clientData.id };
    const clientesAGuardar = [finalClient];

    perfilesAdicionales.forEach((extraProfile, index) => {
      if (extraProfile.idMaster || extraProfile.perfilExterno || extraProfile.correoExterno) {
        clientesAGuardar.push({
          ...finalClient,
          id: \`C_\${Date.now()}_\${index + 1}\`,
          idMaster: extraProfile.idMaster || '',
          perfil: extraProfile.perfil || '',
          pin: extraProfile.pin || '',
          correoExterno: extraProfile.correoExterno || '',
          claveExterna: extraProfile.claveExterna || '',
          perfilExterno: extraProfile.perfilExterno || ''
        });
      }
    });

    // 1. Abrir WhatsApp INMEDIATAMENTE dentro del gesto del usuario (evita bloqueo de popup)
    if (sendWhatsApp) {
      triggerWhatsAppAlert(finalClient, 'venta', tipoCuenta, clientesAGuardar);
    }

    // 2. Guardar en Firebase y respaldar en Google Sheets
    for (const c of clientesAGuardar) {
      await syncToSheets('guardarCliente', c);
    }

    if (idLlaveUsada) {
      const llave = stockAV.find(k => k.id === idLlaveUsada);
      if (llave) {
        const updatedLlave = { ...llave, estado: 'Usada', idCliente: finalClient.id };
        await syncToSheets('guardarLlave', updatedLlave);
      }
    }
  };

  const handleGiveGift = (client) => {
    const llaveDisponible = stockAV.find(k => k.producto && String(k.producto).includes('ESET') && k.estado === 'Disponible');
    if (!llaveDisponible) {
      showToast('No hay llaves de ESET disponibles en inventario', 'error');
      return;
    }
    setEsetGiftClient(client);
  };

  const executeGiveGift = async (client, isAsiduo) => {
    setEsetGiftClient(null);
    const llaveDisponible = stockAV.find(k => k.producto && String(k.producto).includes('ESET') && k.estado === 'Disponible');
    if (!llaveDisponible) {
      showToast('No hay llaves de ESET disponibles en inventario', 'error');
      return;
    }

    const fechaInicio = getToday().toISOString().split('T')[0];
    const fechaVencimiento = addMonthsToDate(fechaInicio, 1);

    // 1. Abrir WhatsApp INMEDIATAMENTE dentro del clic del usuario
    const msg = buildEsetGiftMessage({ client, llave: llaveDisponible.llave, fechaVencimiento, isAsiduo });
    openWhatsApp(client.telefono, msg, parametros.codigoPais);

    // 2. Descontar llave y registrar regalo en Firebase + Sheets
    const updatedLlave = { ...llaveDisponible, estado: 'Usada', idCliente: client.id };
    await syncToSheets('guardarLlave', updatedLlave);

    const registroRegalo = {
      id: \`C_\${Date.now()}_GIFT\`,
      nombre: client.nombre,
      telefono: client.telefono,
      servicio: 'ESET Mobile Security',
      categoria: 'antivirus',
      fechaInicio,
      fechaVencimiento,
      idIntegrante: integrantes[0]?.id || '',
      proveedorKey: llaveDisponible.llave,
      detallesLicencia: 'Regalo Promocional',
      idMaster: '', perfil: '', pin: '', correoExterno: '', claveExterna: '', perfilExterno: ''
    };

    showToast('Regalo guardado en Firebase y respaldado en Sheets');
    await syncToSheets('guardarCliente', registroRegalo);
  };

  const isFirebaseEmpty =
    firebaseReady &&
    clientes.length === 0 &&
    cuentasMaster.length === 0 &&
    stockAV.length === 0 &&
    plantillas.length === 0;

  if (!isAuthenticated) {
    return (
      <LoginScreen
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        isAuthenticating={isAuthenticating}
        loginError={loginError}
        handleLogin={handleLogin}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#f3f5fb] font-sans text-slate-900 overflow-hidden overscroll-none">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setIsAuthenticated={setIsAuthenticated}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 w-full overflow-hidden">
        <header className="bg-[#080a1c] text-white shadow-md border-b border-cyan-500/30 px-3 sm:px-6 py-3 flex justify-between items-center z-10 relative">
          <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500"></div>
          <div className="flex items-center min-w-0">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden mr-2.5 text-cyan-400 hover:bg-white/10 p-1.5 rounded-lg flex-shrink-0">
              <Menu className="w-6 h-6" />
            </button>
            <div className="mr-2.5 flex-shrink-0"><KgbNeonLogo size="sm" showText={false} /></div>
            <div className="font-black tracking-wider uppercase text-xs md:text-sm truncate flex items-center min-w-0">
              <span className="hidden sm:inline text-slate-400 mr-2">PLATAFORMA OPERATIVA •</span>
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent truncate">{parametros.nombreNegocio}</span>
            </div>
          </div>
          <div className="flex-shrink-0 ml-2">
            <SyncIndicator
              syncStatus={syncStatus}
              sheetsBackupStatus={sheetsBackupStatus}
              sheetsPending={sheetsPending}
              onOpenDbCenter={() => setIsDbModalOpen(true)}
            />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 md:p-8 bg-[#f3f5fb] relative">
          <div className="hidden md:flex fixed inset-0 left-64 items-center justify-center pointer-events-none select-none z-0 overflow-hidden">
            <img src={LOGO_URL} alt="" referrerPolicy="no-referrer" decoding="async" className="w-[420px] h-[420px] object-contain opacity-[0.04]" />
          </div>

          <div className="max-w-7xl mx-auto h-full relative z-10 space-y-6">
            {isFirebaseEmpty && (
              <div className="bg-gradient-to-r from-[#070818] via-[#0e1940] to-[#1d0b36] text-white p-5 sm:p-6 rounded-3xl border-2 border-cyan-400/50 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[11px] font-black uppercase">
                    👑 Firebase Conectado y Listo (Día 1)
                  </div>
                  <h2 className="text-lg sm:text-xl font-black">¿Traemos todos tus clientes desde Google Sheets a Firebase ahora?</h2>
                  <p className="text-xs text-slate-300">
                    Con 1 clic copiamos tus clientes, cuentas máster, stock de antivirus y catálogo a Firebase.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!!dbBusyText}
                  onClick={handleMigrateFromSheets}
                  className="px-5 py-3.5 bg-gradient-to-r from-cyan-400 to-fuchsia-500 hover:from-cyan-300 hover:to-fuchsia-400 disabled:opacity-50 text-slate-950 font-black rounded-2xl shadow-lg flex items-center justify-center text-sm flex-shrink-0"
                >
                  {dbBusyText ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" /> {dbBusyText}
                    </>
                  ) : (
                    <>
                      <DownloadCloud className="w-5 h-5 mr-2" /> Importar Base de Sheets (1 Clic)
                    </>
                  )}
                </button>
              </div>
            )}

            {activeTab === 'dashboard' && <Dashboard stats={stats} urgentClients={urgentClients} setWaActionModal={setWaActionModal} processedClients={processedClients} stockAV={stockAV} handleGiveGift={handleGiveGift} setActiveTab={setActiveTab} showToast={showToast} />}
            {activeTab === 'catalogo' && <CatalogoOfertasView plantillas={plantillas} setPlantillas={setPlantillas} clientes={clientes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'regalos_vip' && <RegalosVipHboView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} plantillas={plantillas} setPlantillas={setPlantillas} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'enganche_conocidos' && <EngancheConocidosView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'recomendados' && <AgradecerRecomendadosView cuentasMaster={cuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
            {activeTab === 'streaming' && <StreamingList processedClients={processedClients} cuentasMaster={cuentasMaster} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'software' && <SoftwareList processedClients={processedClients} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'antivirus' && <AntivirusList processedClients={processedClients} setWaActionModal={setWaActionModal} setEditingClient={setEditingClient} setInitialCategory={setInitialCategory} setIsClientModalOpen={setIsClientModalOpen} handleDeleteClient={handleDeleteClient} />}
            {activeTab === 'campanas' && <CampanasList processedClients={processedClients} stockAV={stockAV} handleGiveGift={handleGiveGift} triggerWhatsAppAlert={triggerWhatsAppAlert} syncStatus={syncStatus} />}
            ${hasStockCentral ? "{activeTab === 'stock_central' && <StockCentralView cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} setClientes={setClientes} integrantes={integrantes} codigoPais={parametros.codigoPais} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}\n            " : ""}{activeTab === 'masters' && <MasterAccountsList cuentasMaster={cuentasMaster} setCuentasMaster={setCuentasMaster} clientes={clientes} syncToSheets={syncToSheets} showToast={showToast} syncStatus={syncStatus} />}
            {activeTab === 'stock_av' && <StockAntivirusList stockAV={stockAV} setStockAV={setStockAV} syncToSheets={syncToSheets} showToast={showToast} setConfirmAction={setConfirmAction} syncStatus={syncStatus} />}
            {activeTab === 'configuracion' && <Configuracion plantillas={plantillas} setPlantillas={setPlantillas} showToast={showToast} syncToSheets={syncToSheets} syncStatus={syncStatus} />}
          </div>
        </main>
      </div>

      {isClientModalOpen && (
        <ClientFormModal
          editingClient={editingClient}
          initialCategory={initialCategory}
          integrantes={integrantes}
          clientes={clientes}
          cuentasMaster={cuentasMaster}
          stockAV={stockAV}
          plantillas={plantillas}
          syncStatus={syncStatus}
          onClose={() => setIsClientModalOpen(false)}
          onSave={handleSaveClient}
        />
      )}

      {waActionModal && (
        <WaActionModal
          client={waActionModal}
          plantillas={plantillas}
          onClose={() => setWaActionModal(null)}
          triggerWhatsAppAlert={triggerWhatsAppAlert}
        />
      )}

      <WhatsAppFallbackModal
        fallbackData={waFallbackData}
        onClose={() => setWaFallbackData(null)}
      />

      <DatabaseCenterModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        counts={{
          clientes: clientes.length,
          masters: cuentasMaster.length,
          stockAV: stockAV.length,
          plantillas: plantillas.length
        }}
        syncStatus={syncStatus}
        sheetsBackupStatus={sheetsBackupStatus}
        busyText={dbBusyText}
        onImportFromSheets={handleMigrateFromSheets}
        onBackupToSheets={handleForceBackupToSheets}
      />

      <EsetGiftModal client={esetGiftClient} onSelect={executeGiveGift} onClose={() => setEsetGiftClient(null)} />
      <ToastContainer toast={toast} />
      <ConfirmModal confirmAction={confirmAction} onClose={() => setConfirmAction(null)} />
    </div>
  );
}
`;

// ============================================================================
// EJECUCIÓN DEL PARCHE 3
// ============================================================================
const main = () => {
  try {
    log('Iniciando Parche 3: Reparación Total de Botones WhatsApp y Credenciales...');

    if (!fs.existsSync(path.join(ROOT_DIR, 'package.json')) || !fs.existsSync(SRC_DIR)) {
      logErr('No se encontró package.json o src/. Ejecuta este parche dentro de KGBSTREAMING4.0.');
      process.exit(1);
    }

    // 1. Backup automático
    const backupDir = createSafetyBackup();
    logOk(`Backup automático guardado en: ${path.relative(ROOT_DIR, backupDir)}`);

    // 2. Detectar si el Parche 2 (Stock Central) está instalado para preservarlo 100%
    const hasStockCentral = fs.existsSync(path.join(SRC_DIR, 'modules', 'StockCentralView.jsx'));
    logOk(hasStockCentral ? 'Parche 2 (Stock Central) detectado: se conservará intacto.' : 'Modo estándar detectado (Parche 1).');

    // 3. Actualizar src/services/whatsapp.js
    const waPath = path.join(SRC_DIR, 'services', 'whatsapp.js');
    ensureDir(path.dirname(waPath));
    fs.writeFileSync(waPath, WHATSAPP_SERVICE_CODE, 'utf8');
    logOk('Actualizado src/services/whatsapp.js (teléfonos limpios, PINs seguros, correo/clave Máster).');

    // 4. Crear src/ui/WhatsAppFallbackModal.jsx
    const modalPath = path.join(SRC_DIR, 'ui', 'WhatsAppFallbackModal.jsx');
    ensureDir(path.dirname(modalPath));
    fs.writeFileSync(modalPath, WHATSAPP_FALLBACK_MODAL_CODE, 'utf8');
    logOk('Creado src/ui/WhatsAppFallbackModal.jsx (respaldo infalible si el navegador bloquea popups).');

    // 5. Actualizar src/App.jsx
    const appPath = path.join(SRC_DIR, 'App.jsx');
    fs.writeFileSync(appPath, buildAppCode({ hasStockCentral }), 'utf8');
    logOk('Actualizado src/App.jsx (disparo inmediato de WhatsApp antes de await + modal respaldo).');

    console.log('\n============================================================');
    console.log('💬 ¡PARCHE 3 APLICADO: BOTONES WHATSAPP REPARADOS AL 100%!');
    console.log('============================================================');
    console.log('Ahora ejecuta en tu terminal:');
    console.log('  npm run build');
    console.log('  git add .');
    console.log('  git commit -m "Parche 3: Fix envio WhatsApp y credenciales"');
    console.log('  git push origin main\n');
  } catch (err) {
    logErr(`Error aplicando Parche 3: ${err.message}`);
    process.exit(1);
  }
};

main();