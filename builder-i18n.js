/* Idioma del editor (ES / EN).
   Se carga ANTES de builder.js. El español es el idioma base: el texto original queda en el HTML/JS
   y aquí solo está su traducción al inglés (clave = texto en español).
   Para agregar otro idioma: crea otro diccionario como EN y regístralo en DICTS. */
(() => {
  'use strict';

  const KEY = 'builder-lang';

  /* ============================================================
     Inglés: texto en español -> texto en inglés
     ============================================================ */
  const EN = {
    // ----- Título y barra superior -----
    'Builder · Editor visual de páginas': 'Builder · Visual page editor',
    'Idioma del editor': 'Editor language',
    'Proyecto nuevo': 'New project',
    'Deshacer (Ctrl+Z)': 'Undo (Ctrl+Z)',
    'Rehacer (Ctrl+Y)': 'Redo (Ctrl+Y)',
    'Nombre del proyecto': 'Project name',
    'Guardado': 'Saved',
    'Guardando…': 'Saving…',
    'Sin guardar (proyecto muy pesado)': 'Not saved (project too large)',
    'Elegir la carpeta de tu sitio (con su index.html) y editarlo': 'Pick your site folder (with its index.html) and edit it',
    '🌐 Abrir mi sitio': '🌐 Open my site',
    'Ir a una sección o vista de tu sitio': 'Jump to a section or view of your site',
    'Ver el sitio con sus scripts activos': 'View the site with its scripts running',
    '👁 Vista previa': '👁 Preview',
    'Descargar el HTML editado (Ctrl+S)': 'Download the edited HTML (Ctrl+S)',
    '💾 Guardar sitio': '💾 Save site',
    'Cambiar tema claro / oscuro': 'Switch light / dark theme',
    '☀ Tema': '☀ Theme',
    '☾ Tema': '☾ Theme',
    '📂 Abrir': '📂 Open',
    '💾 Guardar': '💾 Save',
    '⬇ Exportar': '⬇ Export',

    // ----- Barra contextual (modo diseño) -----
    'Haz clic en un elemento para editarlo · doble clic en un texto para escribir · arrastra para mover':
      'Click an element to edit it · double-click a text to type · drag to move',
    'Fuente': 'Font',
    'Tam': 'Size',
    'Negrita': 'Bold',
    'Cursiva': 'Italic',
    'Izquierda': 'Left',
    'Izq': 'Left',
    'Centro': 'Center',
    'Cen': 'Ctr',
    'Derecha': 'Right',
    'Der': 'Right',
    'Esp': 'Sp.',
    'Espaciado de letras': 'Letter spacing',
    'Int': 'LH',
    'Interlineado': 'Line height',
    'Texto': 'Text',
    'Relleno': 'Fill',
    'Franja: segundo color · Flotantes: fondo del panel': 'Stripes: second color · Floating: panel background',
    'Radio': 'Radius',
    'Borde': 'Border',
    'Color del borde': 'Border color',
    'Texto (ticker / etiqueta del botón)': 'Text (ticker / button label)',
    'FAQ: Pregunta :: Respuesta · Tarjetas: Título :: Subtítulo :: etiqueta :: imagen :: descripción :: enlace :: texto botón :: descarga · Tabla: celda :: celda (una fila por línea)':
      'FAQ: Question :: Answer · Cards: Title :: Subtitle :: tag :: image :: description :: link :: button text :: download · Table: cell :: cell (one row per line)',
    'Enlaces del panel: Etiqueta :: https://… (una por línea)': 'Panel links: Label :: https://… (one per line)',
    'Título del panel': 'Panel title',
    '🌐 English: el mismo texto en inglés (vacío = se queda en español)': '🌐 English: the same text in English (empty = stays in Spanish)',
    '🌐 Enlaces del panel en inglés (solo etiquetas, mismo orden)': '🌐 Panel links in English (labels only, same order)',
    'Lado': 'Side',
    'Margen': 'Margin',
    'Distancia al borde de la pantalla': 'Distance to the screen edge',
    'Botón': 'Button',
    'Txt botón': 'Btn text',
    'Prop. img': 'Img ratio',
    'Ancho / alto de la imagen de cada tarjeta': 'Width / height ratio of each card image',
    'Etiqueta': 'Tag',
    'Encabezado': 'Header row',
    'Cols': 'Cols',
    'Columnas en esta vista (escritorio / celular)': 'Columns in this view (desktop / mobile)',
    'Sep': 'Gap',
    'Separación entre tarjetas': 'Spacing between cards',
    'URL del embed o ruta del archivo (.mp4 / .mp3)': 'Embed URL or file path (.mp4 / .mp3)',
    'Portada del video (ruta o URL)': 'Video cover (path or URL)',
    'Ruta o URL de imagen (files/x.webp)': 'Image path or URL (files/x.webp)',
    'Texto alternativo': 'Alt text',
    'Etiqueta HTML': 'HTML tag',
    'Opac.': 'Opac.',
    'Brillo neón': 'Neon glow',
    '✦ Brillo': '✦ Glow',
    'Color del brillo': 'Glow color',
    'Enlace': 'Link',
    'https://… o #page-2': 'https://… or #page-2',
    'Descarga': 'Download',
    'nombre.zip o auto': 'name.zip or auto',
    'Si lo llenas, el enlace descarga el archivo. «auto» usa su nombre original': 'If filled in, the link downloads the file. “auto” uses its original name',
    'Fondo CSS (degradado, rgba, url…)': 'CSS background (gradient, rgba, url…)',
    'Reemplaza el color de relleno. Ej: linear-gradient(90deg,#000,transparent)': 'Replaces the fill color. E.g. linear-gradient(90deg,#000,transparent)',
    'Borde CSS (rgba…)': 'CSS border (rgba…)',
    'Reemplaza el color del borde': 'Replaces the border color',
    'Sombra CSS': 'CSS shadow',
    'box-shadow. Ej: 8px 8px 0 #005c00': 'box-shadow. E.g. 8px 8px 0 #005c00',
    'Enviar atrás': 'Send backward',
    'Traer al frente': 'Bring forward',
    'Duplicar (Ctrl+D)': 'Duplicate (Ctrl+D)',
    'Eliminar (Supr)': 'Delete (Del)',

    // ----- Barra contextual (modo sitio) -----
    'Haz clic en cualquier parte de tu página para seleccionarla · arrástrala para moverla (Alt desactiva las guías) · las manijas cambian el tamaño · flechas para ajustar · doble clic para escribir · los scripts están en pausa mientras editas':
      'Click anywhere on your page to select it · drag to move it (Alt turns off the guides) · handles resize · arrow keys to nudge · double-click to type · scripts are paused while you edit',
    'Fondo': 'Background',
    'Color del botón (fondo y borde), aunque el sitio lo defina con variables o :hover': 'Button color (background and border), even if the site defines it with variables or :hover',
    'Enlace / ruta de imagen': 'Link / image path',
    'Poner una imagen o logo de tu sitio (o subir una) en lugar del texto': 'Use an image or logo from your site (or upload one) instead of the text',
    '🖼 Imagen': '🖼 Image',
    'Tono': 'Hue',
    'Cambia el color de la imagen (0 = el original)': 'Changes the image color (0 = original)',
    'Brillo': 'Brightness',
    '100 = el original': '100 = original',
    'Ir a donde apunta este enlace (también Ctrl+clic)': 'Go to where this link points (also Ctrl+click)',
    '↗ Ir': '↗ Go',
    'Subir en el orden': 'Move up in the order',
    'Bajar en el orden': 'Move down in the order',
    'Duplicar': 'Duplicate',
    '(estructura de la página)': '(page structure)',
    'Abre un sitio para ver su estructura.': 'Open a site to see its structure.',

    // ----- Barra lateral -----
    'Elementos': 'Elements',
    'Imágenes': 'Images',
    'Efectos': 'Effects',
    'Capas': 'Layers',
    'Sitio': 'Site',
    'Código': 'Code',

    // ----- Panel Elementos / Texto -----
    'Botón neón': 'Neon button',
    'Rectángulo': 'Rectangle',
    'Círculo': 'Circle',
    'Línea': 'Line',
    'Franja rayada': 'Striped band',
    'Ticker (texto corrido)': 'Ticker (scrolling text)',
    'Tarjetas (filtrables)': 'Cards (filterable)',
    'Preguntas (FAQ)': 'Questions (FAQ)',
    'Tabla': 'Table',
    'Buscador (tarjetas)': 'Search (cards)',
    'Reproductor flotante': 'Floating player',
    'Panel flotante': 'Floating panel',
    'Título grande': 'Big title',
    'Subtítulo': 'Subtitle',
    'Párrafo de texto': 'Text paragraph',

    // ----- Panel Imágenes -----
    '⬆ Subir imagen': '⬆ Upload image',
    '📁 Elegir de mi sitio': '📁 Pick from my site',

    // ----- Panel Fondo -----
    'Fondo de la página': 'Page background',
    'Imagen de fondo': 'Background image',
    'Quitar': 'Remove',
    'Nombre / enlace': 'Name / link',
    'Grupo de páginas': 'Page group',
    '(ninguno)': '(none)',
    'Imagen por ruta': 'Image by path',
    'Oscurecer fondo (%)': 'Darken background (%)',
    'Fondo fijo al hacer scroll': 'Fixed background on scroll',
    'Transición': 'Transition',
    'Ninguna': 'None',
    'Desvanecer': 'Fade',
    'Deslizar': 'Slide',
    'Cortina': 'Curtain',
    'Una página a la vez (pestañas)': 'One page at a time (tabs)',
    'Alto (px)': 'Height (px)',

    // ----- Panel Efectos -----
    'Efectos del elemento': 'Element effects',
    'Selecciona un elemento del lienzo para darle efectos.': 'Select an element on the canvas to add effects.',
    'Rotar (°)': 'Rotate (°)',
    'Inclinar (°)': 'Skew (°)',
    'Desenfoque (px)': 'Blur (px)',
    'Cristal / fondo borroso': 'Glass / background blur',
    'Contorno del texto': 'Text outline',
    'Texto degradado hasta': 'Text gradient to',
    'Animación': 'Animation',
    'Flotar': 'Float',
    'Pulso': 'Pulse',
    'Parpadeo neón': 'Neon flicker',
    'Girar': 'Spin',
    'Flujo (texto degradado)': 'Flow (gradient text)',
    'Duración (s)': 'Duration (s)',
    'Entrada': 'Entrance',
    'Aparecer': 'Appear',
    'Subir': 'Rise',
    'Desde la izquierda': 'From the left',
    'Retraso de entrada (s)': 'Entrance delay (s)',
    'Al pasar el mouse': 'On hover',
    'Escala (%)': 'Scale (%)',
    'Subir (px)': 'Lift (px)',
    'Sombra': 'Shadow',
    'Enlace activo (menú)': 'Active link (menu)',
    'Celular y menú': 'Mobile and menu',
    'Ocultar en esta vista (PC o celular)': 'Hide in this view (PC or mobile)',
    'Menú desplegable (solo celular)': 'Dropdown menu (mobile only)',
    'Filtros': 'Filters',
    'Cabecera': 'Header',
    'Mostrar en todas las páginas y fijar arriba': 'Show on all pages and pin to the top',
    'Solo en el grupo': 'Only in group',
    '(todas)': '(all)',

    // ----- Capas -----
    '(arriba = al frente)': '(top = front)',
    'Esta página está vacía.': 'This page is empty.',
    '(vacío)': '(empty)',
    'Franja': 'Band',
    'Imagen': 'Image',

    // ----- Panel Sitio -----
    'Ajustes del sitio': 'Site settings',
    'Descripción (SEO)': 'Description (SEO)',
    'Qué es tu sitio, en una o dos frases': 'What your site is, in one or two sentences',
    'Escalado nativo (zoom)': 'Native scaling (zoom)',
    'Idioma': 'Language',
    'Icono (emoji o ruta)': 'Icon (emoji or path)',
    '🧪 o files/icon.webp': '🧪 or files/icon.webp',
    'Color del navegador': 'Browser color',
    'Idiomas del sitio (ES / EN)': 'Site languages (ES / EN)',
    'Sitio bilingüe (español + inglés)': 'Bilingual site (Spanish + English)',
    'Idioma inicial': 'Default language',
    'Mostrar botón ES | EN flotante': 'Show floating ES | EN button',
    'Posición del botón': 'Button position',
    'Abajo, centro': 'Bottom, center',
    'Abajo, izquierda': 'Bottom, left',
    'Abajo, derecha': 'Bottom, right',
    'Arriba, derecha': 'Top, right',
    'Título del sitio en inglés': 'Site title in English',
    'Descripción (SEO) en inglés': 'Description (SEO) in English',

    // ----- Panel Código -----
    'Código extra': 'Extra code',
    'CSS personalizado': 'Custom CSS',
    'JS personalizado': 'Custom JS',
    "console.log('Hola');": "console.log('Hello');",

    // ----- Asistente IA -----
    "Asistente IA": "AI assistant",
    "gratis, corre en tu navegador": "free, runs in your browser",
    "¿Qué quieres crear?": "What do you want to create?",
    "Ej: un botón que cambie el color de la página cada vez que lo toco": "E.g. a button that changes the page color every time I tap it",
    "Contador": "Counter",
    "Cambiar color": "Change color",
    "Serpiente": "Snake",
    "Memoria": "Memory",
    "Un contador con un botón que sume 1 en cada clic": "A counter with a button that adds 1 on every click",
    "Un botón que cambie el color de fondo de la página cada vez que lo toco": "A button that changes the page background color every time I tap it",
    "El juego de la serpiente con las flechas del teclado y un marcador de puntos": "The snake game with the arrow keys and a score counter",
    "Un juego de memoria con parejas de emojis": "A memory game with pairs of emojis",
    "Motor": "Engine",
    "Automático": "Automatic",
    "IA de Chrome": "Chrome AI",
    "Modelo WebLLM": "WebLLM model",
    "Ligero (~1 GB)": "Light (~1 GB)",
    "Equilibrado (~2,5 GB)": "Balanced (~2.5 GB)",
    "Potente (~5 GB)": "Powerful (~5 GB)",
    "Reemplazar el JS actual": "Replace the current JS",
    "✨ Generar": "✨ Generate",
    "Detener": "Stop",
    "▶ Ver vista previa": "▶ Open preview",
    "Agrega elementos al lienzo y el código al JS personalizado de abajo. La primera vez se descarga el modelo; después queda guardado en tu navegador.": "Adds elements to the canvas and the code to the custom JS below. The model downloads the first time; after that it stays saved in your browser.",
    "Descargando la IA de Chrome…": "Downloading Chrome AI…",
    "Cargando WebLLM…": "Loading WebLLM…",
    "Descargando el modelo (solo la primera vez)…": "Downloading the model (first time only)…",
    "El pedido es demasiado largo para este modelo. Hazlo más corto o usa un modelo más grande.": "The request is too long for this model. Make it shorter or use a larger model.",
    "Esta versión de WebLLM no trae el modelo elegido. Prueba con otro tamaño.": "This WebLLM version does not include the chosen model. Try another size.",
    "Tu navegador o tu equipo no permiten WebGPU.": "Your browser or device does not support WebGPU.",
    "Al equipo le faltó memoria para este modelo. Elige uno más ligero.": "The device ran out of memory for this model. Pick a lighter one.",
    "No se pudo descargar la IA. Revisa tu conexión e inténtalo de nuevo.": "Could not download the AI. Check your connection and try again.",
    "No se pudo generar: {m}": "Could not generate: {m}",
    "Escribe qué quieres crear.": "Type what you want to create.",
    "La IA integrada de Chrome no está disponible en este navegador. Prueba con WebLLM.": "Chrome built-in AI is not available in this browser. Try WebLLM.",
    "WebLLM necesita WebGPU y tu navegador no lo ofrece. Prueba en Chrome o Edge recientes.": "WebLLM needs WebGPU and your browser does not offer it. Try a recent Chrome or Edge.",
    "Ninguna IA está disponible aquí: ni la de Chrome ni WebGPU para WebLLM. Prueba en Chrome o Edge recientes.": "No AI is available here: neither Chrome built-in AI nor WebGPU for WebLLM. Try a recent Chrome or Edge.",
    "Preparando la IA…": "Getting the AI ready…",
    "Corrigiendo un error…": "Fixing an error…",
    "Pensando…": "Thinking…",
    "Agregué {n} elementos, pero el código tenía un error y no lo agregué: {e}. Puedes ajustar el pedido y volver a intentar.": "I added {n} elements, but the code had an error so I did not add it: {e}. You can tweak the request and try again.",
    "No obtuve una respuesta usable ({e}). Prueba otro pedido o un modelo más grande.": "I did not get a usable answer ({e}). Try another request or a larger model.",
    "Listo: {n} elementos nuevos y {l} líneas de JS. Pruébalo en la vista previa; Ctrl+Z lo deshace.": "Done: {n} new elements and {l} lines of JS. Try it in the preview; Ctrl+Z undoes it.",
    "Ese motor falló, probando el siguiente…": "That engine failed, trying the next one…",
    "Este modelo tiene poco espacio; usando instrucciones más cortas…": "This model has little room; using shorter instructions…",
    "Generación detenida.": "Generation stopped.",
    "lista": "ready",
    "se descargará al usarla": "downloads on first use",
    "descargándose": "downloading",
    "no disponible": "unavailable",
    "sin WebGPU": "no WebGPU",

    // ----- Modo sitio: lienzo vacío -----
    'Tu sitio': 'Your site',
    'Abre tu sitio': 'Open your site',
    '📁 Elegir carpeta': '📁 Choose folder',
    'o elegir archivos sueltos': 'or choose individual files',

    // ----- Barra inferior -----
    'Ver en ancho de escritorio': 'View at desktop width',
    '🖥 Escritorio': '🖥 Desktop',
    'Ver en ancho de móvil': 'View at mobile width',
    '📱 Móvil': '📱 Mobile',
    'Diseñar la versión de escritorio (1280 px)': 'Design the desktop version (1280 px)',
    'Diseñar la versión de celular (390 px)': 'Design the mobile version (390 px)',
    '📱 Celular': '📱 Mobile',
    'Acomoda textos, botones e imágenes en una columna': 'Arranges texts, buttons and images in a single column',
    'Auto-acomodar': 'Auto-stack',
    'Ajustar': 'Fit',
    'Página': 'Page',
    'Añadir página': 'Add page',
    'Duplicar página': 'Duplicate page',
    'Eliminar página': 'Delete page',
    'Mi sitio': 'My site',
    'Editar tu sitio (index.html) con este mismo editor': 'Edit your site (index.html) with this same editor',

    // ----- Vista previa / diálogos -----
    'Vista previa': 'Preview',
    'Escritorio': 'Desktop',
    'Móvil': 'Mobile',
    '✕ Cerrar': '✕ Close',
    'Elegir imagen': 'Choose image',
    'Imágenes de la carpeta de tu sitio, o sube una nueva desde tu PC.': 'Images from your site folder, or upload a new one from your PC.',
    'No encontré imágenes en los archivos cargados. Abre la carpeta completa de tu sitio o sube una.':
      'No images found in the loaded files. Open your full site folder or upload one.',
    '⬆ Subir desde mi PC': '⬆ Upload from my PC',
    'Cancelar': 'Cancel',
    'Exportar sitio': 'Export site',
    'Elige cómo quieres descargarlo.': 'Choose how you want to download it.',
    '3 archivos': '3 files',
    '1 solo archivo': '1 single file',
    'sitio.html (todo incluido)': 'sitio.html (everything included)',

    // ----- Donaciones -----
    '💖 Donar': '💖 Donate',
    'Apoya el desarrollo de Builder con una donación por PayPal': 'Support Builder’s development with a PayPal donation',
    '💖 Apoyar el proyecto por PayPal': '💖 Support the project on PayPal',

    // ----- Mensajes (alert / confirm) -----
    'Necesitas al menos una página.': 'You need at least one page.',
    '¿Eliminar esta página?': 'Delete this page?',
    'No se pudo abrir el archivo: no es un proyecto válido.': 'Could not open the file: it is not a valid project.',
    '¿Empezar un proyecto nuevo? Guarda el actual antes si lo quieres conservar.': 'Start a new project? Save the current one first if you want to keep it.',
    'No encontré ningún archivo .html en lo que elegiste.': 'No .html file found in what you selected.',
    'También editaste {n} página(s) más. ¿Descargarlas también?': 'You also edited {n} more page(s). Download them too?',
    'Ese enlace no apunta a una página que esté entre los archivos cargados.': 'That link does not point to a page among the loaded files.',
    'Primero abre tu sitio (botón «🌐 Abrir mi sitio»).': 'First open your site (“🌐 Open my site” button).',
    'Ir a sección…': 'Go to section…',
    'Inicio (vista original)': 'Home (original view)',

    // ----- Marcadores del lienzo -----
    '🎞 Video: pon la ruta del .mp4 en la barra de arriba': '🎞 Video: enter the .mp4 path in the top bar',
    '▶ Embed: pega el enlace en la barra de arriba': '▶ Embed: paste the link in the top bar',
    ' (flotante)': ' (floating)',

    // ----- Contenido de ejemplo de los elementos nuevos -----
    'TÍTULO GRANDE': 'BIG TITLE',
    'Subtítulo del sitio': 'Site subtitle',
    'Escribe aquí tu texto. Haz doble clic para editarlo.': 'Write your text here. Double-click to edit it.',
    'TEXTO NEÓN': 'NEON TEXT',
    'BOTÓN': 'BUTTON',
    'NEÓN': 'NEON',
    'Buscar…': 'Search…',
    'Hablemos': "Let's talk",
    'Contacto': 'Contact',
    '¿Cómo me uno? :: Escríbenos por Discord y te explicamos.\n¿Cuánto cuesta? :: Es gratis.\n¿Puedo ser parte del staff? :: Sí, abrimos postulaciones cada temporada.':
      'How do I join? :: Message us on Discord and we will explain.\nHow much does it cost? :: It is free.\nCan I join the staff? :: Yes, we open applications every season.',
    'Nova :: Capitana :: pro\nKai :: Entrenador :: staff\nLuna :: Jugadora :: pro\nZed :: Creador :: creators\nMia :: Jugadora :: pro\nTeo :: Moderador :: staff':
      'Nova :: Captain :: pro\nKai :: Coach :: staff\nLuna :: Player :: pro\nZed :: Creator :: creators\nMia :: Player :: pro\nTeo :: Moderator :: staff',
    'Puesto :: Premio\nTop 32 :: $75\nTop 8 :: $150\n1.º :: $200': 'Place :: Prize\nTop 32 :: $75\nTop 8 :: $150\n1st :: $200',
    'Únete al Discord :: https://discord.gg/\nEscríbenos :: mailto:correo@ejemplo.com': 'Join our Discord :: https://discord.gg/\nEmail us :: mailto:correo@ejemplo.com'
  };

  /* Párrafos con etiquetas dentro (<b>, <code>): se identifican con data-i18n-html="clave" en el HTML */
  const EN_HTML = {
    sitehelp: 'Choose your site <b>folder</b>: its index.html is used and the CSS, JS and images load automatically. Changes are saved in the HTML; your CSS and JS are not modified.'
  };

  const DICTS = { es: null, en: EN };
  const HTML_DICTS = { es: null, en: EN_HTML };
  const LANGS = Object.keys(DICTS);

  /* ============================================================
     Estado
     ============================================================ */
  const detect = () => {
    try {
      const s = localStorage.getItem(KEY);
      if (LANGS.includes(s)) return s;
    } catch { /* sin almacenamiento */ }
    return /^es/i.test(navigator.language || 'es') ? 'es' : 'en';
  };
  let lang = detect();
  const handlers = [];
  let started = false;
  const miss = new Set();

  /* t('texto en español', {n: 3}) -> texto en el idioma actual */
  function t(s, p) {
    const d = DICTS[lang];
    let r = d && d[s] !== undefined ? d[s] : s;
    if (p) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m));
    return r;
  }

  /* ============================================================
     Traducción del HTML estático (texto, title, placeholder, aria-label)
     ============================================================ */
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  const ALL = 'script,style,iframe,#artboard,#layer,#siteFrame';                       // no se tocan
  const KIDS = 'textarea,#layersList,#pagesBar,#saveState,#siteViews,#crumbs,#assetGrid,#siteName,#zoomLbl,#sizeLbl,#layersHint,#themeBtn,#cFont,#uiLang';   // su contenido lo genera el JS
  const origT = new WeakMap(), origA = new WeakMap(), origH = new WeakMap();
  const looksEs = /[áéíóúñ¿¡]|\b(el|la|los|las|de|del|para|tu|con|una?|que)\b/i;
  const NEUTRAL = new Set(['Español', 'English']);   // nombres de idioma: no se traducen

  function text(n) {
    let o = origT.get(n);
    if (o === undefined) { o = n.nodeValue; origT.set(n, o); }
    const k = o.trim();
    if (!k) return;
    const d = DICTS[lang], v = d ? d[k] : undefined;
    if (v === undefined) { if (d && looksEs.test(k) && !NEUTRAL.has(k)) miss.add(k); n.nodeValue = o; return; }
    n.nodeValue = o.replace(k, () => v);
  }
  function attrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      let m = origA.get(el);
      if (!m) { m = {}; origA.set(el, m); }
      if (!(a in m)) m[a] = el.getAttribute(a);
      const o = m[a], d = DICTS[lang], v = d ? d[o.trim()] : undefined;
      if (v === undefined && d && looksEs.test(o) && !NEUTRAL.has(o)) miss.add(o);
      el.setAttribute(a, v === undefined ? o : v);
    }
  }
  function html(el) {
    const key = el.getAttribute('data-i18n-html');
    if (!origH.has(el)) origH.set(el, el.innerHTML);
    const d = HTML_DICTS[lang], v = d ? d[key] : undefined;
    if (v === undefined && d) miss.add('[html] ' + key);
    el.innerHTML = v === undefined ? origH.get(el) : v;
  }
  function walk(n) {
    if (n.nodeType === 3) { text(n); return; }
    if (n.nodeType !== 1 || n.matches(ALL)) return;
    attrs(n);
    if (n.hasAttribute('data-i18n-html')) { html(n); return; }
    if (n.matches(KIDS)) return;
    for (const c of [...n.childNodes]) walk(c);
  }
  function apply() {
    miss.clear();
    document.documentElement.lang = lang;
    if (document.head) {
      const ti = document.querySelector('title');
      if (ti) {
        if (!origT.has(ti)) origT.set(ti, ti.textContent);
        const o = origT.get(ti), d = DICTS[lang];
        ti.textContent = d && d[o] !== undefined ? d[o] : o;
      }
    }
    walk(document.body);
    const sel = document.getElementById('uiLang');
    if (sel && sel.value !== lang) sel.value = lang;
  }

  function setLang(l) {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, lang); } catch { /* sin almacenamiento */ }
    apply();
    handlers.forEach((fn) => fn(lang));
  }

  function start() {
    started = true;
    const sel = document.getElementById('uiLang');
    if (sel) {
      sel.value = lang;
      sel.addEventListener('change', () => setLang(sel.value));
    }
    apply();
    handlers.forEach((fn) => fn(lang));
  }

  window.__i18n = {
    t,
    get lang() { return lang; },
    setLang,
    onChange: (fn) => { handlers.push(fn); if (started) fn(lang); },   // si el idioma ya estaba aplicado, se ejecuta al registrar
    missing: () => [...miss]          // textos en español sin traducir (para depurar)
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
