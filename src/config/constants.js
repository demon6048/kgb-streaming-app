// ==========================================
// CONFIGURACIÓN Y CONSTANTES GLOBALES - KGB STREAMING
// ==========================================
export const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwJZ-EimBapTatv0qpBFTTZ3UyiIB_lh9nZ1zagAJ6-ylxfQUvRKPkJMC_MIvkJUjIy/exec";

export const parametros = {
  nombreNegocio: 'KGB Streaming',
  codigoPais: '51',
  diasAlerta: 5
};

export const ADMIN_PASSWORD = "S15t3w4s4860";
export const CATALOG_URL = "https://kgb-streaming.vercel.app/";
export const LOGO_URL = "https://i.imgur.com/1jKx236.png";
export const META_PREFIX = '__KGB_META__:';
export const VIP_CONFIG_ID = 'PL_VIP_HBO_CONFIG';

// 35 Cabeceras Anti-Spam para Catálogo y Ofertas
export const CABECERAS_ANTISPAM = [
  "¡Hola *{nombre}*! 👋 Espero que estés teniendo un excelente día. Te escribimos de *{negocio}* para presentarte *{producto}* y todo lo que incluye:",
  "¡Qué tal, *{nombre}*! 🌟 Paso por aquí desde *{negocio}* porque tenemos disponible *{producto}* y queríamos mostrarte sus beneficios:",
  "¡Hola *{nombre}*! 😊 Un gusto saludarte. Desde *{negocio}* te compartimos la información completa de *{producto}* que tenemos disponible para ti:",
  "¡Buen día, *{nombre}*! 🚀 Te contactamos del equipo de *{negocio}* para ofrecerte acceso a *{producto}*. Mira todo lo que trae:",
  "¡Hola, qué tal *{nombre}*! 👋 En *{negocio}* acabamos de habilitar cupos para *{producto}* y pensamos que te podría interesar:",
  "¡Saludos, *{nombre}*! ✨ Te escribimos de *{negocio}* para comentarte que ya contamos con *{producto}* totalmente garantizado. Te detallo lo que incluye:",
  "¡Hola *{nombre}*! 💙 Espero que todo marche súper bien. Te comparto desde *{negocio}* los detalles completos de *{producto}*:",
  "¡Qué tal *{nombre}*! 🙌 Te saluda el equipo de *{negocio}*. Queríamos ofrecerte *{producto}* con soporte completo. Aquí tienes la información:",
  "¡Hola *{nombre}*! 🌟 Si estabas buscando *{producto}*, en *{negocio}* lo tenemos listo para activación inmediata. Te explico qué incluye:",
  "¡Hola, *{nombre}*! 👋 Te escribimos con una excelente novedad desde *{negocio}*. Ya tenemos disponible *{producto}* y esto es todo lo que obtienes:",
  "¡Estimado/a *{nombre}*! 😊 Qué gusto saludarte desde *{negocio}*. Te enviamos la ficha informativa de *{producto}* para que conozcas sus ventajas:",
  "¡Hola *{nombre}*! 🚀 Queremos ayudarte a disfrutar de lo mejor en *{negocio}*, por eso hoy te ofrecemos *{producto}*. Revisa sus características:",
  "¡Qué tal, *{nombre}*! 👋 Espero que tu semana vaya genial. Te escribo de *{negocio}* para presentarte nuestra suscripción de *{producto}*:",
  "¡Hola *{nombre}*! ✨ Desde *{negocio}* hemos preparado esta información especial sobre *{producto}* para que veas todo lo que puedes aprovechar:",
  "¡Un saludo cordial, *{nombre}*! 💙 Te contactamos de *{negocio}* porque tenemos activo *{producto}* y queríamos explicarte paso a paso qué trae:",
  "¡Hola *{nombre}*! 🎉 En *{negocio}* seguimos ampliando nuestro catálogo y hoy queremos ofrecerte *{producto}*. Mira todos sus beneficios:",
  "¡Qué tal *{nombre}*! 😊 Te escribimos brevemente de *{negocio}* para darte a conocer *{producto}*, una de nuestras plataformas más completas:",
  "¡Hola, *{nombre}*! ⚡ Si quieres sacarle el máximo provecho a tu entretenimiento o trabajo, en *{negocio}* te ofrecemos *{producto}*:",
  "¡Buenas, *{nombre}*! 👋 Por aquí el equipo de *{negocio}*. Te dejamos los detalles de *{producto}* para que lo evalúes con total confianza:",
  "¡Hola *{nombre}*! 🌟 Gracias por estar en contacto con *{negocio}*. Hoy queremos presentarte *{producto}* junto con todas sus funciones:",
  "¡Qué gusto saludarte, *{nombre}*! 🙌 Desde *{negocio}* te acercamos esta propuesta de *{producto}* con garantía total. Mira lo que incluye:",
  "¡Hola *{nombre}*! 💼 En *{negocio}* nos encanta brindarte las mejores herramientas y plataformas, por eso te ofrecemos *{producto}*:",
  "¡Hola, qué tal *{nombre}*! ✨ Te compartimos desde *{negocio}* la guía completa y beneficios de *{producto}*, disponible desde hoy:",
  "¡Saludos *{nombre}*! 👋 Espero que te encuentres muy bien. Te escribo de *{negocio}* para mostrarte por qué *{producto}* es una excelente elección:",
  "¡Hola *{nombre}*! 🔥 En *{negocio}* tenemos listo *{producto}* con entrega inmediata y soporte. Aquí te explico detalladamente qué contiene:",
  "¡Qué tal, *{nombre}*! 💙 Paso a dejarte la información oficial de *{producto}* de parte de *{negocio}* para que conozcas todo su potencial:",
  "¡Hola *{nombre}*! 😊 Sabemos que buscas calidad y seguridad, por eso desde *{negocio}* te ofrecemos *{producto}* con estas características:",
  "¡Buen día *{nombre}*! 🌟 Te saluda *{negocio}*. Queremos poner a tu disposición *{producto}* y explicarte claramente cómo funciona:",
  "¡Hola, *{nombre}*! 🚀 ¿Ya conocías todo lo que incluye *{producto}*? Desde *{negocio}* te lo resumimos para que puedas aprovecharlo:",
  "¡Qué tal *{nombre}*! 👋 Te escribimos con mucho gusto desde *{negocio}* para invitarte a probar *{producto}*. Mira todo lo que trae:",
  "¡Hola *{nombre}*! ✨ Pensando en darte siempre las mejores opciones, en *{negocio}* te presentamos *{producto}* con acceso garantizado:",
  "¡Saludos cordiales, *{nombre}*! 🙌 Desde la central de *{negocio}* te enviamos el detalle completo de *{producto}* disponible en nuestro catálogo:",
  "¡Hola *{nombre}*! 💡 Si te interesa contar con *{producto}*, en *{negocio}* te explicamos de forma clara y transparente todo lo que incluye:",
  "¡Qué tal, *{nombre}*! 😊 Espero que estés pasando un gran día. Te comparto de parte de *{negocio}* los beneficios y detalles de *{producto}*:",
  "¡Hola *{nombre}*! 🎯 En *{negocio}* tenemos disponible *{producto}* con garantía y soporte permanente. Te detallo a continuación lo que ofrece:"
];

// 10 Cierres Anti-Spam para Catálogo
export const CIERRES_ANTISPAM = [
  "¿Te gustaría que te activemos tu acceso hoy mismo? ¡Quedamos atentos a tu respuesta! 😊🚀",
  "Si tienes alguna consulta o deseas adquirirlo, escríbenos por aquí y te atendemos al instante. 💙",
  "¿Qué te parece? Avísanos si deseas aprovecharlo hoy y lo dejamos listo en minutos. 🙌✨",
  "Cualquier duda que tengas sobre el funcionamiento, aquí estamos para ayudarte con total confianza. 😊",
  "¡Anímate a probarlo! Confírmanos por este medio si deseas que procedamos con tu activación. 🔥",
  "Trabajamos con garantía y soporte durante todo tu periodo. ¿Te reservamos un cupo? 💼💙",
  "Si te interesa, respóndenos este mensaje y te enviamos los métodos de pago al instante. ⚡",
  "Estamos conectados para activar tu cuenta de inmediato apenas nos confirmes. ¡Un abrazo! 🌟",
  "¿Deseas que te separemos una licencia o perfil con esta oferta? ¡Escríbenos! 👋😊",
  "Gracias por tu tiempo y por confiar siempre en nosotros. ¡Avísanos si te animas a activarlo hoy! 🎉"
];

// 6 Firmas Disimuladas con Enlace al Catálogo Web
export const FIRMAS_CATALOGO_DISIMULADAS = [
  `✨ _PD: Si deseas explorar todo lo que tenemos disponible para ti, visita nuestra vitrina digital:_\n👉 ${CATALOG_URL}`,
  `🛍️ _Por cierto, puedes descubrir más plataformas y promociones en nuestro catálogo oficial:_\n👉 ${CATALOG_URL}`,
  `🌐 _Te dejamos por aquí nuestro catálogo actualizado por si deseas dar un vistazo a otras opciones:_\n👉 ${CATALOG_URL}`,
  `💫 _Conoce todas nuestras cuentas Premium y licencias disponibles visitando nuestra tienda:_\n👉 ${CATALOG_URL}`,
  `📱 _Cuando gustes ver todas nuestras plataformas y precios actualizados, entra aquí:_\n👉 ${CATALOG_URL}`,
  `🚀 _Explora nuestro catálogo completo en línea en cualquier momento desde este enlace:_\n👉 ${CATALOG_URL}`
];

// 30 Cabeceras Anti-Spam para Regalos VIP (HBO)
export const CABECERAS_REGALO_VIP = [
  "¡Hola *{nombre}*! 👋 Espero que todo vaya excelente. Hoy habilitamos una cuenta Premium de *{producto}* en *{negocio}* y, como te tenemos mucho aprecio, quise separarte un perfil de regalo totalmente GRATIS para ti:",
  "¡Qué tal, *{nombre}*! 🌟 Paso a saludarte personalmente desde *{negocio}*. Te cuento que acabo de activar una cuenta de *{producto}* y te asigné un perfil de cortesía sin ningún costo para que lo disfrutes en casa:",
  "¡Hola *{nombre}*! 😊 Un gusto saludarte. En *{negocio}* seleccionamos a un grupo muy reducido de clientes especiales para obsequiarles acceso directo a *{producto}*, y aquí tienes tu perfil listo:",
  "¡Buen día, *{nombre}*! 🍿 Qué tal todo. Te escribo porque hoy liberamos accesos VIP de *{producto}* en *{negocio}* y quise darte la sorpresa enviándote un perfil gratuito para que veas tus series y películas favoritas:",
  "¡Hola, qué tal *{nombre}*! 👋 Te saluda el equipo de *{negocio}*. Queríamos tener un detalle especial contigo hoy y te hemos activado un perfil de regalo en *{producto}*. Aquí tienes tus accesos:",
  "¡Saludos, *{nombre}*! ✨ Espero que estés teniendo una gran semana. Sin ningún compromiso, en *{negocio}* te hemos separado un perfil gratuito de *{producto}* como agradecimiento por tu confianza:",
  "¡Hola *{nombre}*! 💙 Paso rapidito por aquí desde *{negocio}* para dejarte un regalo sorpresa. Te habilité un perfil exclusivo en *{producto}* para que puedas entrar desde hoy mismo:",
  "¡Qué tal *{nombre}*! 🙌 Hoy estuvimos organizando nuestras cuentas VIP en *{negocio}* y nos acordamos de ti. Te regalo este acceso directo a *{producto}* para que lo disfrutes:",
  "¡Hola *{nombre}*! 🎁 Como eres parte importante de *{negocio}*, hoy queremos sorprenderte con un acceso de cortesía a *{producto}*. Ya está activo y listo para que ingreses:",
  "¡Hola, *{nombre}*! 👋 Espero que te encuentres súper bien. Te comparto un acceso gratuito a *{producto}* que te hemos reservado especialmente en *{negocio}*:",
  "¡Estimado/a *{nombre}*! 😊 Qué gusto saludarte. En *{negocio}* nos gusta premiar a nuestros contactos de confianza, así que te hemos habilitado un perfil sin costo en *{producto}*:",
  "¡Hola *{nombre}*! 🚀 Te escribo con una sorpresa de parte de *{negocio}*. Te acabo de crear un perfil personal en *{producto}* totalmente de regalo. Mira tus datos de ingreso:",
  "¡Qué tal, *{nombre}*! 🍿 Si tienes ganas de ver una buena película o serie hoy, en *{negocio}* te acabamos de regalar un perfil activo de *{producto}*. Aquí tienes la cuenta:",
  "¡Hola *{nombre}*! ✨ Queríamos agradecerte por estar siempre en nuestro contacto de *{negocio}*, por eso te obsequiamos este acceso directo a *{producto}*:",
  "¡Un saludo cordial, *{nombre}*! 💙 Te escribo personalmente desde *{negocio}* para entregarte este perfil de cortesía de *{producto}* que separamos para ti:",
  "¡Hola *{nombre}*! 🎉 Hoy tenemos un regalo exclusivo para ti en *{negocio}*. Te hemos asignado un cupo VIP totalmente gratis en *{producto}*. Aquí están las credenciales:",
  "¡Qué tal *{nombre}*! 😊 Paso a dejarte este obsequio de parte de *{negocio}*. Es un perfil privado de *{producto}* listo para usar en tu TV, celular o computadora:",
  "¡Hola, *{nombre}*! ⚡ Sin sorteos ni complicaciones, en *{negocio}* decidimos regalarte directamente un acceso a *{producto}* para que lo pruebes y disfrutes:",
  "¡Buenas, *{nombre}*! 👋 Por aquí te dejamos un detalle especial de *{negocio}*. Acabamos de activar tu perfil gratuito en *{producto}* con estos datos:",
  "¡Hola *{nombre}*! 🌟 Pensando en darte una sorpresa agradable hoy, desde *{negocio}* te habilitamos un perfil de regalo en *{producto}*:",
  "¡Qué gusto saludarte, *{nombre}*! 🙌 Te comparto las llaves de tu nuevo perfil de cortesía en *{producto}*, un regalo directo de parte de *{negocio}*:",
  "¡Hola *{nombre}*! 🎬 Sabemos que un buen momento de entretenimiento siempre cae bien, por eso en *{negocio}* te regalamos este acceso a *{producto}*:",
  "¡Hola, qué tal *{nombre}*! ✨ Te enviamos de forma exclusiva desde *{negocio}* los datos de acceso a un perfil de *{producto}* que hemos preparado como obsequio para ti:",
  "¡Saludos *{nombre}*! 👋 Espero que todo marche de maravilla. Te dejo por aquí un acceso VIP de regalo para *{producto}* cortesía de *{negocio}*:",
  "¡Hola *{nombre}*! 🔥 Te cuento que te acabo de reservar un perfil gratuito de *{producto}* en *{negocio}* para que puedas entrar cuando gustes. Aquí tienes los datos:",
  "¡Qué tal, *{nombre}*! 💙 En *{negocio}* valoramos mucho a nuestros clientes y amigos, así que hoy te regalamos este perfil activo de *{producto}*:",
  "¡Hola *{nombre}*! 😊 Te traigo una buena noticia de parte de *{negocio}*: tienes un perfil de *{producto}* activado totalmente gratis a tu nombre:",
  "¡Buen día *{nombre}*! 🌟 Paso a entregarte un regalo especial de *{negocio}*. Disfruta de *{producto}* sin costo con estas credenciales:",
  "¡Hola, *{nombre}*! 🍿 Queríamos tener una atención exclusiva contigo desde *{negocio}*, así que te habilitamos este acceso directo a *{producto}*:",
  "¡Qué tal *{nombre}*! 🎁 Aquí tienes un regalo sorpresa de *{negocio}*: un perfil completo de *{producto}* listo para que ingreses ahora mismo:"
];

export const CIERRES_REGALO_VIP = [
  "¡Que lo disfrutes muchísimo! Si necesitas ayuda para iniciar sesión, me avisas por aquí. 😊🍿",
  "¡Disfruta de tus series y películas! Cualquier consulta al ingresar, estoy atento para ayudarte. 💙",
  "Espero que te guste este detalle. ¡Pásala genial y avísame cuando hayas podido entrar! 🙌✨",
  "¡Un abrazo! Que disfrutes tu cuenta, aquí estamos por si tienes cualquier duda al conectarte. 😊",
  "¡Listo para maratonear! Confírmame si pudiste ingresar todo bien. 🎬🔥",
  "¡Gracias por ser parte de nuestra comunidad! Disfruta tu regalo con total comodidad. 💙🌟",
  "Si te pide algún código al iniciar sesión en tu TV o celular, escríbeme y te ayudo al instante. ⚡",
  "¡Que tengas una excelente semana llena de buen entretenimiento! Un saludo cordial. 👋😊",
  "¡Disfrútalo en casa! Me cuentas qué tal te va con el acceso. 🎉🍿",
  "Un detalle con mucho aprecio de nuestra parte. ¡Que lo aproveches al máximo! 🌟💙"
];

// 30 Mensajes Unificados Anti-Spam para Enganche de Conocidos
export const CABECERAS_ENGANCHE_CONOCIDOS = [
  "¡Hola *{nombre}*! ¿Cómo estás? 😊 Te escribo rapidito porque estoy impulsando mi proyecto de cuentas de streaming y quería regalarte un acceso de *{producto}* por {dias} días, solo para que pruebes qué tal funciona el servicio. Aquí te dejo tus datos:",
  "¡Qué tal, *{nombre}*! Espero que todo marche súper bien por allá 🌟. Te cuento que me quedó un perfil libre de *{producto}* y pensé en pasártelo gratis por {dias} días para que lo pruebes en casa sin ningún compromiso:",
  "¡Hola *{nombre}*! Un gusto saludarte 👋. Ando haciendo crecer mi catálogo de entretenimiento y quería tener este detalle contigo: te separé un perfil de *{producto}* totalmente gratis por {dias} días para que veas qué tal te parece:",
  "¡Buen día, *{nombre}*! 😊 Espero que estés teniendo una excelente semana. Quería pedirte un pequeño favor: te activo gratis {dias} días de *{producto}* para que lo pruebes en tu tele o celular y luego me cuentes qué tal te fue:",
  "¡Hola, qué tal *{nombre}*! 🙌 Paso a saludarte y de paso dejarte un detallito: habilité una cuenta de *{producto}* y te guardé un perfil de cortesía por {dias} días para que disfrutes algunas películas o series y pruebes mi servicio:",
  "¡Saludos, *{nombre}*! ✨ Espero que todo esté de maravilla. Como estoy fortaleciendo mi servicio de plataformas digitales, quiero obsequiarte {dias} días gratis de *{producto}* solo para que lo pruebes con toda confianza:",
  "¡Hola *{nombre}*! 💙 Te escribo brevemente porque hoy liberé unos accesos de *{producto}* y quise compartirte uno gratis por {dias} días, sin compromisos, solo para que conozcas cómo trabajo mis cuentas:",
  "¡Qué tal *{nombre}*! 😊 ¿Cómo va todo? Oye, te cuento que ahora también estoy manejando plataformas de streaming y quería darte a probar *{producto}* gratis por {dias} días. Aquí tienes tu acceso listo:",
  "¡Hola *{nombre}*! 🍿 Si estos días tienes ganas de ver una buena serie o película, te dejé activo un perfil de cortesía en *{producto}* por {dias} días. Es totalmente gratis para que pruebes la calidad del servicio:",
  "¡Hola, *{nombre}*! 👋 Espero que estés muy bien. Me quedó un espacio disponible en *{producto}* y preferí regalártelo por {dias} días para que lo disfrutes en casa y veas qué tal funciona todo:",
  "¡Un saludo cordial, *{nombre}*! 😊 Quería compartir contigo un acceso de prueba gratuita a *{producto}* durante {dias} días. No tiene ningún costo ni compromiso, es solo para que conozcas mi servicio de streaming:",
  "¡Hola *{nombre}*! 🌟 ¿Todo bien por allá? Te cuento que estoy promoviendo mis plataformas digitales y quise empezar compartiendo {dias} días gratis de *{producto}* con personas de confianza. Aquí tienes tu perfil:",
  "¡Qué tal, *{nombre}*! 👋 Espero que tu semana vaya excelente. Te paso por aquí un perfil gratuito de *{producto}* por {dias} días para que lo pruebes en tu TV, celular o computadora cuando gustes:",
  "¡Hola *{nombre}*! ✨ Hoy habilité nuevos perfiles de *{producto}* y quise separarte uno de regalo por {dias} días para que pruebes el servicio con calma y me digas qué te parece:",
  "¡Buenas, *{nombre}*! 😊 Te saludo con mucho gusto. Te envío este acceso de cortesía de *{producto}* válido por {dias} días, totalmente gratis, para que puedas disfrutarlo y conocer mi catálogo de streaming:",
  "¡Hola *{nombre}*! 🎬 Te cuento que ando haciendo crecer mi emprendimiento de plataformas y te quería regalar {dias} días de *{producto}* para que lo pruebes sin ningún compromiso. Aquí están los datos:",
  "¡Qué gusto saludarte, *{nombre}*! 🙌 Quise tener un pequeño detalle contigo hoy y te activé un perfil de prueba gratuita en *{producto}* por {dias} días. Ojalá lo disfrutes muchísimo:",
  "¡Hola, qué tal *{nombre}*! 💙 Paso un segundito para dejarte un regalo: {dias} días gratis de *{producto}* para que veas tus series o películas favoritas y pruebes qué tal anda nuestro servicio:",
  "¡Hola *{nombre}*! 😊 Espero que estés pasando un gran día. Como sé que siempre cae bien un momento de entretenimiento en casa, te comparto {dias} días de cortesía en *{producto}* solo para que lo pruebes:",
  "¡Saludos *{nombre}*! 🌟 Te escribo personalmente porque tengo un perfil libre de *{producto}* y me encantaría que lo pruebes gratis durante {dias} días para que conozcas la estabilidad de mis cuentas:",
  "¡Hola *{nombre}*! 👋 ¿Cómo te ha ido? Quería invitarte a probar mi servicio de streaming regalándote {dias} días libres en *{producto}*. Cero compromisos, solo entra y disfrútalo:",
  "¡Qué tal *{nombre}*! 🍿 Te comparto un acceso directo de cortesía a *{producto}* por {dias} días. Lo estoy dando a probar a mis contactos cercanos para que conozcan cómo funcionan mis plataformas:",
  "¡Hola, *{nombre}*! ✨ Espero que todo marche excelente. Te separé un cupo gratuito de *{producto}* por {dias} días para que le eches un vistazo al servicio desde tu televisor o celular:",
  "¡Buen día, *{nombre}*! 💙 Te dejo por aquí un obsequio sencillo: un perfil privado en *{producto}* por {dias} días totalmente gratis, solo para que pruebes qué tal te va con la plataforma:",
  "¡Hola *{nombre}*! 😊 Estoy dando a conocer mis cuentas de streaming y quería que fueras de las primeras personas en probar *{producto}* gratis durante {dias} días. Aquí te dejo los accesos:",
  "¡Qué tal, *{nombre}*! 🙌 Espero que todo esté súper bien. Te regalé un perfil de prueba por {dias} días en *{producto}* para que lo uses con total libertad y conozcas el servicio que manejo:",
  "¡Hola *{nombre}*! 🎬 Paso a dejarte este detallito: {dias} días gratis de *{producto}* listos para usar desde hoy. Es solo de cortesía para que pruebes la plataforma y me tengas presente cuando busques streaming:",
  "¡Saludos cordiales, *{nombre}*! 🌟 Me sobró un perfil en una cuenta nueva de *{producto}* y quise compartírtelo gratis por {dias} días para que disfrutes películas y series en casa:",
  "¡Hola, qué tal *{nombre}*! 😊 Sin ningún compromiso, te paso {dias} días de prueba gratuita en *{producto}* para que compruebes la calidad del servicio y lo disfrutes en tus ratos libres:",
  "¡Hola *{nombre}*! 💙 Qué gusto escribirte. Te activé un perfil de cortesía en *{producto}* por {dias} días totalmente gratis para que lo pruebes en casa y conozcas un poco de lo que ofrezco en streaming:"
];

export const CIERRES_ENGANCHE_CONOCIDOS = [
  "¡Ojalá lo disfrutes muchísimo! Cualquier ayudita que necesites para ingresar en tu tele o celular, me escribes con total confianza. 😊🍿",
  "¡Que lo disfrutes en casa! Solo entra al perfil asignado y listo. Si tienes alguna duda al conectarte, aquí estoy para ayudarte. 💙",
  "Cero compromisos, solo entra y disfrútalo en tus ratos libres. ¡Me avisas cuando hayas podido ingresar! 🙌✨",
  "¡A maratonear se ha dicho! Si te pide algún código o necesitas ayuda para instalar la app, escríbeme nomás. 😊🎬",
  "Un detallito para que conozcas cómo trabajo mis cuentas. ¡Que tengas una súper semana! 🌟💙",
  "Espero que te guste la plataforma. Cualquier consulta técnica o si quieres probar otra app, me escribes cuando gustes. 👋😊"
];

export const SERIES_GANCHO_SUGERIDAS = {
  'HBO Max': ['The Last of Us', 'House of the Dragon', 'El Pingüino', 'Euphoria'],
  'Apple TV+': ['Silo', 'Severance', 'Ted Lasso', 'Presunto Inocente'],
  'Crunchyroll': ['Solo Leveling', 'Demon Slayer', 'Jujutsu Kaisen', 'One Piece'],
  'Cine Star': ['Películas de acción y estrenos recientes', 'Clásicos de suspenso'],
  'Disney+': ['Shōgun', 'El Oso (The Bear)', 'Deadpool & Wolverine', 'Intensamente 2'],
  'Netflix': ['El Juego del Calamar', 'Stranger Things', 'La Casa de Papel']
};

// 10 Mensajes Genéricos Anti-Spam para Agradecimiento por Recomendación
export const MENSAJES_AGRADECIMIENTO_RECOMENDADOS = [
  "¡Hola *{nombre}*! 🙌✨ Te escribo súper agradecido porque la persona que nos recomendaste ya activó su cuenta con nosotros hoy. Como agradecimiento por tu confianza, te regalamos *1 MES GRATIS* a tu elección entre *Disney+*, *HBO Max* o *Amazon Prime* 🎁. Dime cuál prefieres y te la activo ahorita mismo 😊💙.",
  "¡Qué tal, *{nombre}*! 🌟 Paso a darte una excelente noticia y agradecerte de corazón: tu recomendado ya activó su cuenta en *{negocio}* 🎉. Por hablar tan bien de nuestro trabajo, te has ganado *1 MES TOTALMENTE GRATIS* de *Disney+*, *HBO Max* o *Amazon Prime* (tú eliges cuál quieres). ¡Avísame y te paso los accesos de inmediato! 🙌🍿",
  "¡Hola *{nombre}*! 😊💙 Muchas gracias por recomendarnos; la persona que vino de tu parte ya está disfrutando su cuenta con nosotros. En *{negocio}* siempre premiamos la lealtad, así que quiero obsequiarte *1 MES GRATIS* en *Disney+*, *HBO Max* o *Amazon Prime* 🎁. Cuéntame cuál eliges para activártela hoy mismo.",
  "¡Saludos, *{nombre}*! ✨ Qué alegría escribirte hoy: gracias a tu recomendación, un nuevo cliente ya activó su cuenta con nosotros 🚀. Como muestra de agradecimiento, tienes *1 MES DE REGALO* en la plataforma que prefieras: *Disney+*, *HBO Max* o *Amazon Prime* 🎬. ¡Solo dime cuál deseas y listo! Y recuerda que por cada recomendado que active su cuenta, siempre tienes premio 😉.",
  "¡Hola, qué tal *{nombre}*! 🙌 Paso rapidito a darte mil gracias porque tu recomendado acaba de activar su servicio con nosotros 🔥. Para engreírte como mereces, quiero regalarte *1 MES GRATIS* a tu elección entre *Disney+*, *HBO Max* o *Amazon Prime* 🎁. ¿Cuál te gustaría recibir hoy? 😊",
  "¡Buen día, *{nombre}*! 🌟 Te saludo con muchísimo agradecimiento porque la persona que nos referiste ya activó su cuenta en *{negocio}* 💙. Por ese gran apoyo, te corresponde un regalo de *1 MES GRATIS* en *Disney+*, *HBO Max* o *Amazon Prime* 🍿. Escríbeme cuál eliges y te envío tus credenciales al instante.",
  "¡Hola *{nombre}*! 🎉 ¡Buenas noticias! La persona que recomendaste ya activó su cuenta con nosotros y quería agradecerte personalmente por la confianza 🙌. Como premio, te regalamos *1 MES SIN COSTO* de *Disney+*, *HBO Max* o *Amazon Prime* 🎁. Dime cuál te provoca ver este mes y te la dejo lista en minutos 😊✨.",
  "¡Qué gusto saludarte, *{nombre}*! 💙 Te cuento que tu recomendado ya activó su cuenta hoy en *{negocio}*, ¡mil gracias por recomendarnos! 🌟 Para retribuir ese detalle, puedes elegir *1 MES GRATIS* entre *Disney+*, *HBO Max* o *Amazon Prime* 🎬. Solo dime tu favorita y te mando el acceso de una vez.",
  "¡Hola *{nombre}*! 🚀 En *{negocio}* valoramos muchísimo a quienes nos recomiendan, y hoy la persona que enviaste ya activó su cuenta con nosotros 🙌. Por eso te has ganado *1 MES COMPLETAMENTE GRATIS* de *Disney+*, *HBO Max* o *Amazon Prime* 🎁. ¿Cuál de las tres quieres que te active hoy? 😊🍿",
  "¡Hola, *{nombre}*! ✨ De todo corazón, gracias por confiar en nuestro servicio y recomendarnos: tu referido ya activó su cuenta hoy 💙. Como agradecimiento especial, te regalamos *1 MES GRATIS* a escoger entre *Disney+*, *HBO Max* o *Amazon Prime* 🎁. Cuéntame cuál prefieres para activártela ahorita mismo. ¡Cada vez que nos recomiendes a alguien, siempre tendrás tu regalo asegurado! 🙌"
];
