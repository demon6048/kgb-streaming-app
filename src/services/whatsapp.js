// ==========================================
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
  const digits = String(telefono ?? '').replace(/\D/g, '');
  if (!digits) return '';
  const code = String(codigoPais ?? '51').replace(/\D/g, '');
  if (code && digits.startsWith(code) && digits.length >= code.length + 8) {
    return digits;
  }
  return `${code}${digits}`;
};

export const buildWhatsAppUrl = (telefono, message, codigoPais = parametros.codigoPais) => {
  const fullPhone = normalizeWhatsAppPhone(telefono, codigoPais);
  if (!fullPhone) return '';
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(String(message ?? ''))}`;
};

export const getCatalogSignature = (seed = null) => {
  const idx = seed !== null
    ? (Math.abs(seed) % FIRMAS_CATALOGO_DISIMULADAS.length)
    : Math.floor(Math.random() * FIRMAS_CATALOGO_DISIMULADAS.length);
  return `\n\n━━━━━━━━━━━━━━━━━━\n${FIRMAS_CATALOGO_DISIMULADAS[idx]}`;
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

  const url = `https://wa.me/${fullPhone}?text=${encodeURIComponent(textSafe)}`;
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

  let msg = `${cabecera}\n\n`;

  if (productObj.beneficios && String(productObj.beneficios).trim() !== '') {
    msg += `📋 *¿QUÉ INCLUYE ${String(productObj.nombre || '').toUpperCase()}?*\n${String(productObj.beneficios).trim()}\n\n`;
  }

  const precioNum = parseFloat(productObj.precio);
  if (!isNaN(precioNum) && precioNum > 0) {
    if (discountPercent > 0) {
      const precioFinal = (precioNum * (1 - discountPercent / 100)).toFixed(2).replace(/\.00$/, '');
      msg += `🔥 *PROMOCIÓN ESPECIAL PARA TI (-${discountPercent}% DSCTO):*\n`;
      msg += `❌ Precio normal: ~S/ ${precioNum.toFixed(2).replace(/\.00$/, '')}~\n`;
      msg += `✅ *Precio con descuento hoy:* *S/ ${precioFinal}*\n\n`;
    } else {
      msg += `💰 *PRECIO:* *S/ ${precioNum.toFixed(2).replace(/\.00$/, '')}*\n\n`;
    }
  }

  if (productObj.reglas && String(productObj.reglas).trim() !== '') {
    msg += `🛡️ *REGLAS DE USO Y GARANTÍA:*\n${String(productObj.reglas).trim()}\n\n`;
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

  let msg = `${cabecera}\n\n`;
  msg += `🎬 *TUS ACCESOS VIP (${prodFinal.toUpperCase()}):*\n`;
  msg += `👤 *Correo:* ${correo || 'Por asignar'}\n`;
  msg += `🔑 *Contraseña:* ${clave || 'Por asignar'}\n`;
  msg += `📺 *Perfil Asignado:* Perfil ${perfil || '1'}\n`;
  if (pin !== undefined && pin !== null && String(pin).trim() !== '') {
    msg += `🔐 *PIN del Perfil:* ${String(pin).trim()}\n`;
  }
  if (!hideExpiry && fechaVencimientoStr) {
    msg += `📅 *Válido hasta:* ${fechaVencimientoStr}\n`;
  }

  if (reglasVip && String(reglasVip).trim() !== '') {
    msg += `\n🛡️ *RECOMENDACIONES PARA CONSERVAR TU REGALO:*\n${String(reglasVip).trim()}\n`;
  }

  msg += `\n${CIERRES_REGALO_VIP[fIdx]}`;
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

  let msg = `${cabecera}\n\n`;
  msg += `🎬 *TUS ACCESOS DE CORTESÍA (${prodFinal.toUpperCase()}):*\n`;
  msg += `👤 *Correo:* ${correo || 'Por asignar'}\n`;
  msg += `🔑 *Contraseña:* ${clave || 'Por asignar'}\n`;
  msg += `📺 *Perfil Asignado:* Perfil ${perfil || '1'}\n`;
  if (pin !== undefined && pin !== null && String(pin).trim() !== '') {
    msg += `🔐 *PIN:* ${String(pin).trim()}\n`;
  }
  if (serieGancho && String(serieGancho).trim() !== '') {
    msg += `\n💡 *Recomendación para empezar:* ${String(serieGancho).trim()}\n`;
  }

  msg += `\n${CIERRES_ENGANCHE_CONOCIDOS[fIdx]}`;
  msg += `\n\n━━━━━━━━━━━━━━━━━━\n✨ *Por cierto, si algún día tú o alguien en casa busca Disney+, Netflix, Prime, antivirus o software, ya tengo todo ordenado en mi nuevo catálogo web:*\n👉 ${CATALOG_URL}`;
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

  return `${cuerpo}${getCatalogSignature(idx)}`;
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
  return raw.replace(/\b(premium|standard|plus|total protection|internet security|file security)\b/gi, '').replace(/\s+/g, ' ').trim() || raw;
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
      msg = `${headerRandom}\n\n${footerRandom}`;
    }
  } else if (type === 'venta') {
    msg += `¡Hola ${clientName}! 👋\nTe escribimos de *${parametros.nombreNegocio}*.\n\nTu ${clientCat === 'antivirus' ? 'licencia' : 'cuenta'} de *${nombreServicioMsg}* ha sido activada con éxito.\n\n`;

    if (clientCat === 'software' && configSoft?.beneficios) {
      msg += `${String(configSoft.beneficios)}\n\n`;
    }

    msg += `*TUS CREDENCIALES DE ACCESO:*\n`;
    if (clientCat === 'antivirus') {
      msg += `🛡️ Key de Activación: *${String(safeClient.proveedorKey || '')}*\n\n`;
      msg += `*INSTRUCCIONES DE INSTALACIÓN:*\n`;

      const servicioLower = String(safeClient.servicio || '').toLowerCase();
      if (servicioLower.includes('mobile') || servicioLower.includes('celular') || servicioLower.includes('android')) {
        msg += `1️⃣ Entra a la Play Store o App Store en tu celular y descarga la app *ESET Mobile Security*.\n`;
        msg += `2️⃣ Abre la aplicación, omite los pasos iniciales y ve a la opción de 'Suscripción' o 'Ingresar clave de licencia'.\n`;
        msg += `3️⃣ Pega la Key de Activación que te enviamos arriba.\n`;
      } else if (servicioLower.includes('eset') || servicioLower.includes('nod32') || servicioLower.includes('internet security')) {
        msg += `1️⃣ Descarga el instalador oficial desde este enlace: https://download.eset.com/com/eset/tools/installers/live_eav/latest/eset_nod32_antivirus_live_installer.exe\n`;
        msg += `2️⃣ Abre el archivo descargado y presiona "Siguiente" hasta que el programa te pida la clave de activación.\n`;
        msg += `3️⃣ Escribe o pega la Key de Activación que te hemos enviado.\n`;
        msg += `4️⃣ Continúa presionando "Siguiente" para finalizar y ¡listo! Disfruta de tu equipo totalmente protegido.\n`;
      } else {
        msg += `Ingresa al aplicativo de tu antivirus *${nombreServicioMsg}* y utiliza la Key de Activación proporcionada para activar tu protección.\n`;
      }
    } else if (clientCat === 'software') {
      msg += `👤 Correo de acceso: ${String(safeClient.correoExterno || '')}\n🔑 Contraseña: ${String(safeClient.claveExterna || '')}\n`;
    } else if (isMaster || tipoCuenta === 'master') {
      const listaParaMsg = Array.isArray(arrayClientesMultiples) && arrayClientesMultiples.length > 0 ? arrayClientesMultiples : [safeClient];
      const masterObj = (Array.isArray(cuentasMaster) ? cuentasMaster : []).find(m => m.id === safeClient.idMaster);
      if (masterObj) {
        if (masterObj.correo) msg += `👤 Correo: ${String(masterObj.correo)}\n`;
        if (masterObj.clave) msg += `🔑 Contraseña: ${String(masterObj.clave)}\n`;
      }
      listaParaMsg.forEach((c, idx) => {
        const pinStr = c?.pin !== undefined && c?.pin !== null ? String(c.pin).trim() : '';
        msg += `📺 Perfil Asignado: P${String(c?.perfil || '1')}\n`;
        if (pinStr) {
          if (pinStr.includes('@')) msg += `📧 Invitación: ${pinStr}\n`;
          else msg += `🔐 PIN: ${pinStr}\n`;
        }
        if (idx < listaParaMsg.length - 1) msg += `\n`;
      });
    } else if (!isMaster && safeClient.correoExterno) {
      const listaParaMsg = Array.isArray(arrayClientesMultiples) && arrayClientesMultiples.length > 0 ? arrayClientesMultiples : [safeClient];
      listaParaMsg.forEach((c, idx) => {
        const pinStr = c?.pin !== undefined && c?.pin !== null ? String(c.pin).trim() : '';
        if (idx === 0) msg += `👤 Correo: ${String(c?.correoExterno || '')}\n🔑 Clave: ${String(c?.claveExterna || '')}\n`;
        msg += `📺 Perfil: ${String(c?.perfilExterno || c?.perfil || '')}\n`;
        if (pinStr) {
          if (pinStr.includes('@')) msg += `📧 Invitación: ${pinStr}\n`;
          else msg += `🔐 PIN: ${pinStr}\n`;
        }
        if (idx < listaParaMsg.length - 1) msg += `\n`;
      });
    } else {
      msg += `📺 Servicio: ${nombreServicioMsg}\n`;
      if (safeClient.perfil) msg += `📺 Perfil: P${String(safeClient.perfil)}\n`;
    }
    msg += `\n📅 Vencimiento programado: ${fechaVencimiento}\n\n¡Gracias por confiar en ${parametros.nombreNegocio}! 💼💙`;
  } else if (type === 'reenganche') {
    msg += `¡Hola ${clientName}! 👋\nTe escribimos de *${parametros.nombreNegocio}*.\n\n`;
    const opcionesReenganche = [
      `Hace un tiempo disfrutaste de nuestros servicios y queríamos pasar a saludarte. ✨\n\nSi en algún momento deseas volver a activar tu servicio de *${nombreServicioMsg}* o explorar otras plataformas profesionales y de entretenimiento, ¡avísanos!\n\nEstaremos muy felices de volver a atenderte. 😊💙`,
      `Esperamos que te encuentres súper bien. 🌟\n\nNotamos que hace tiempo no tienes activo tu servicio de *${nombreServicioMsg}*. Si deseas retomarlo o probar alguna otra plataforma con nosotros, aquí seguimos a tu disposición. ¡Te extrañamos por ${parametros.nombreNegocio}! 🚀`
    ];
    msg += opcionesReenganche[Math.floor(Math.random() * opcionesReenganche.length)];
  } else {
    msg += `¡Hola ${clientName}! 👋\nTe escribimos de *${parametros.nombreNegocio}*.\n\n`;
    let opcionesAlerta = [];
    if (clientCat === 'software') {
      opcionesAlerta = [
        `Pasábamos a recordarte amablemente que tu licencia profesional de *${nombreServicioMsg}* culmina el *${fechaVencimiento}*.\n\nSi deseas renovar tu cuenta para no perder acceso a tus herramientas de trabajo, escríbenos por aquí y lo gestionamos de inmediato. 💼😊`,
        `¡Atención con tus herramientas! ⚙️ Tu cuenta de *${nombreServicioMsg}* se vence el *${fechaVencimiento}*.\n\nPara no interrumpir tus proyectos, confírmanos si gustas renovar y lo preparamos todo. ¡Saludos profesionales!`
      ];
    } else if (isMaster) {
      const pinStr = safeClient.pin !== undefined && safeClient.pin !== null ? String(safeClient.pin).trim() : '';
      const pinLine = pinStr ? (pinStr.includes('@') ? `📧 Invitación: ${pinStr}\n` : `🔐 PIN: ${pinStr}\n`) : '';
      const accesoStr = `\n📺 Perfil: P${String(safeClient.perfil || '1')}\n${pinLine}`;
      opcionesAlerta = [
        `Pasábamos a recordarte amablemente que tu servicio de *${nombreServicioMsg}* culmina el *${fechaVencimiento}*.\n\nPara tu comodidad, te recordamos tu acceso:${accesoStr}\nSi deseas continuar disfrutando del servicio, con gusto te ayudamos. Estaremos felices de mantenerte con nosotros. 😊🍿`,
        `¡Aviso de vencimiento! ⚠ Tu cuenta de *${nombreServicioMsg}* vence el *${fechaVencimiento}*.\n\nAquí tienes tus datos de acceso actuales:${accesoStr}\nPara no perder el acceso a tus perfiles, confírmanos por aquí si deseas renovar. ¡Gracias por elegirnos! 💙`
      ];
    } else if (clientCat === 'antivirus') {
      opcionesAlerta = [
        `Pasábamos a recordarte amablemente que tu licencia de *${nombreServicioMsg}* culmina el *${fechaVencimiento}*.\n\nSi deseas renovar tu licencia para mantener la seguridad de tu equipo, escríbenos por aquí y con gusto te ayudamos con la actualización. 🛡️😊`
      ];
    } else {
      opcionesAlerta = [
        `Pasábamos a recordarte amablemente que tu servicio de *${nombreServicioMsg}* culmina el *${fechaVencimiento}*.\n\nSi te gustaría continuar disfrutando del servicio, por favor avísanos por este medio y con mucho gusto te ayudamos a gestionarlo. 😊💙`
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
    ? `\n\n⭐ *BENEFICIO EXCLUSIVO:* Al ser uno de nuestros clientes más fieles, ¡no te olvides de reclamar tu nueva clave cada mes con nosotros! 🚀`
    : '';

  return `¡Hola ${String(client?.nombre || 'Cliente')}! 👋 Te escribimos de *${parametros.nombreNegocio}*.\n\n¡Queremos agradecerte por tu constante preferencia! 🎉 Como muestra de nuestro aprecio, te hemos obsequiado una licencia de *ESET Mobile Security* exclusivamente para tu celular, totalmente GRATIS. 🎁\n\n*TUS DATOS DE ACTIVACIÓN:*\n🛡️ Key de Activación: *${String(llave || '')}*\n📅 Válida hasta: ${formatDateToLocal(fechaVencimiento)}\n\n*INSTRUCCIONES DE INSTALACIÓN:*\n1️⃣ Entra a la Play Store o App Store en tu celular y descarga la aplicación *ESET Mobile Security*.\n2️⃣ Abre la app, omite los pasos iniciales y ve a la opción de 'Suscripción' o 'Ingresar clave de licencia'.\n3️⃣ Pega el código de activación que te hemos enviado arriba.${mensajeAsiduo}\n\n¡Disfruta tu regalo y gracias por confiar siempre en ${parametros.nombreNegocio}! 💙${getCatalogSignature()}`;
};
