/* Asistente de IA del editor (gratis, corre en el navegador del usuario).
   Se carga DESPUÉS de builder.js. Dos motores:
     - "chrome": la IA integrada de Chrome (API Prompt / Gemini Nano). Rápida, sin descargas propias.
     - "webllm": un modelo que se descarga y corre en la GPU (WebGPU). Más inteligente, pesa más.
   La IA devuelve elementos para el lienzo (JSON) y código para el JS personalizado; builder.js
   los inserta con window.__builder.ai.apply(). */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const tx = (s, p) => (window.__i18n ? window.__i18n.t(s, p) : s);
  if (!$('#aiBox') || !window.__builder || !window.__builder.ai) return;
  const api = window.__builder.ai;

  // Si algún día quieres fijar una versión: 'https://esm.run/@mlc-ai/web-llm@X.Y.Z'
  const WEBLLM_URL = 'https://esm.run/@mlc-ai/web-llm';
  // Modelos preferidos por perfil; se usa el primero que exista en la lista de la versión cargada
  const MODEL_PICK = {
    light:  [/Qwen2\.5-Coder-1\.5B-Instruct-q4f16_1/, /Qwen2\.5-1\.5B-Instruct-q4f16_1/, /Qwen3-1\.7B-q4f16_1/, /Llama-3\.2-1B-Instruct-q4f16_1/],
    medium: [/Qwen2\.5-Coder-3B-Instruct-q4f16_1/, /Qwen3-4B-q4f16_1/, /Qwen2\.5-3B-Instruct-q4f16_1/, /Llama-3\.2-3B-Instruct-q4f16_1/],
    strong: [/Qwen2\.5-Coder-7B-Instruct-q4f16_1/, /Qwen3-8B-q4f16_1/, /Qwen2\.5-7B-Instruct-q4f16_1/, /Llama-3\.1-8B-Instruct-q4f16_1/]
  };
  const PREFS_KEY = 'builder-ai-prefs';
  const FENCE = '```';

  /* ============================================================
     Instrucciones para la IA (compactas: los modelos pequeños tienen poco contexto)
     ============================================================ */
  function systemPrompt(ctx, lite) {
    if (lite) {
      return [
        'Asistente de un editor de páginas web. Responde con: una frase corta, un bloque ' + FENCE + 'json con elementos NUEVOS (lista, puede ser []) y un bloque ' + FENCE + 'js con el JavaScript (opcional).',
        'Lienzo ' + ctx.w + 'x' + ctx.h + ' px. Tipos: ' + api.types.join(', ') + '. Propiedades: ref, text, x, y, w, h, fill, color, size, align, radius, link.',
        'En el JS usa document.getElementById(\'{{ref}}\') para los elementos nuevos. JavaScript puro, sin librerías. Juegos: un rect con ref "juego" y un <canvas> dentro.'
      ].join('\n');
    }
    return [
      'Eres el asistente de un editor visual de páginas web. Responde en el idioma del pedido. Tu respuesta tiene EXACTAMENTE este formato:',
      '1) Una frase corta que diga qué hiciste.',
      '2) Un bloque ' + FENCE + 'json con la lista de elementos NUEVOS para el lienzo (puede ser []).',
      '3) Un bloque ' + FENCE + 'js con el JavaScript de la página (omítelo si no hace falta).',
      '',
      'LIENZO: ' + ctx.w + ' px de ancho y ' + ctx.h + ' px de alto. Cada elemento se coloca con x,y (esquina superior izquierda) y su tamaño w,h, todo en px.',
      'TIPOS: ' + api.types.join(', ') + '.',
      'PROPIEDADES (todas opcionales): ref (nombre corto sin espacios, para usarlo en el JS), text, x, y, w, h, fill (color de fondo), color (color del texto), size (tamaño de letra), font (Inter, Anton, Orbitron, Space Grotesk, Press Start 2P...), weight, align (left, center, right), radius, bw (grosor del borde), bc (color del borde), opacity (0-100), link (URL).',
      'En faq y table el texto son líneas "pregunta :: respuesta" o "col1 :: col2".',
      '',
      'REGLAS DEL JS:',
      '- JavaScript puro, sin librerías ni imports. Se ejecuta al final de la página, cuando el DOM ya existe.',
      '- Para usar un elemento nuevo escribe {{ref}} donde va su id, por ejemplo document.getElementById(\'{{ref}}\'). Para los elementos que ya existen usa su id tal cual.',
      '- Los elementos son <div> con posición absoluta: cambia el texto con .textContent y los colores con .style.background / .style.color.',
      '- Juegos: crea un elemento rect con ref "juego" y en el JS añade un <canvas> dentro de él (con el mismo ancho y alto), usa requestAnimationFrame y el teclado o el ratón. Los puntos van en un elemento de texto con ref.',
      '- Código completo, funcional y con comentarios cortos. No uses alert ni prompt.',
      '',
      'EJEMPLO. Pedido: "un botón que sume 1 a un contador"',
      'Creé un contador y un botón que suma 1 en cada clic.',
      FENCE + 'json',
      '[{"type":"title","ref":"num","text":"0","x":540,"y":200,"w":200,"h":120,"align":"center"},',
      ' {"type":"button","ref":"mas","text":"SUMAR","x":530,"y":360,"w":220,"h":56}]',
      FENCE,
      FENCE + 'js',
      'var n = 0;',
      'document.getElementById(\'{{mas}}\').addEventListener(\'click\', function () {',
      '  n++;',
      '  document.getElementById(\'{{num}}\').textContent = n;',
      '});',
      FENCE
    ].join('\n');
  }

  function userPrompt(prompt, ctx, lite) {
    if (lite) return 'Pedido: ' + prompt;
    const list = ctx.els.length
      ? ctx.els.map((e) => `${e.id} ${e.type}${e.text ? ' "' + e.text + '"' : ''} (x:${e.x}, y:${e.y}, w:${e.w}, h:${e.h})`).join('; ')
      : 'ninguno';
    return `Pedido: ${prompt}\nElementos que ya existen en la página: ${list}.`;
  }

  /* ============================================================
     Leer la respuesta de la IA
     ============================================================ */
  function parse(raw) {
    const text = String(raw || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
    const jsonM = text.match(/```\s*json\s*([\s\S]*?)(```|$)/i);
    const jsM = text.match(/```\s*(?:javascript|js)(?![a-z])\s*([\s\S]*?)(```|$)/i);
    const cut = text.search(/```/);
    const res = { say: (cut < 0 ? text : text.slice(0, cut)).trim().slice(0, 300), elements: [], js: '', jsonError: '' };
    if (jsonM && jsonM[1].trim()) {
      try {
        let v = JSON.parse(jsonM[1].trim());
        if (v && !Array.isArray(v)) v = v.elements || v.elementos || [v];
        res.elements = Array.isArray(v) ? v : [];
      } catch (e) { res.jsonError = e.message; }
    }
    if (jsM) res.js = jsM[1].trim();
    return res;
  }

  // Devuelve un mensaje de error si la respuesta no sirve, o '' si está bien
  function check(res) {
    if (res.jsonError) return 'El bloque json no es válido (' + res.jsonError + ')';
    if (!res.elements.length && !res.js) return 'La respuesta vino vacía o en otro formato';
    const refs = new Set(res.elements.map((e) => String((e && e.ref) || '').trim()).filter(Boolean));
    if (res.js) {
      const bad = [];
      const test = res.js.replace(/\{\{\s*([A-Za-z_]\w*)\s*\}\}/g, (m, r) => { if (!refs.has(r)) bad.push(r); return 'e0'; });
      if (bad.length) return 'El JS usa {{' + bad[0] + '}} pero no creaste un elemento con ref "' + bad[0] + '"';
      try { new Function(test); } catch (e) { return 'El JavaScript tiene un error de sintaxis: ' + e.message; }
    }
    return '';
  }

  /* ============================================================
     Motor 1: IA integrada de Chrome
     ============================================================ */
  const guessLang = (t) => (/[áéíóúñ¿¡]|\b(el|la|un|una|que|con|para|quiero|haz|crea)\b/i.test(t) ? 'es' : 'en');

  async function chromeAvailability() {
    if (!('LanguageModel' in self)) return 'unsupported';
    try { return await self.LanguageModel.availability(); } catch { return 'unsupported'; }
  }

  const chrome = {
    async generate(messages, onText, signal, onProgress) {
      const sys = messages[0].content;
      const rest = messages.slice(1);
      const last = rest.pop();
      const lang = guessLang(last.content);
      const make = (withLang) => self.LanguageModel.create(Object.assign({
        initialPrompts: [{ role: 'system', content: sys }, ...rest],
        signal,
        monitor(m) {
          m.addEventListener('downloadprogress', (e) => onProgress(e.total && e.total > 1 ? e.loaded / e.total : e.loaded, tx('Descargando la IA de Chrome…')));
        }
      }, withLang ? { expectedInputs: [{ type: 'text', languages: [lang] }], expectedOutputs: [{ type: 'text', languages: [lang] }] } : {}));
      let session;
      try { session = await make(true); }
      catch (e) { if (e && e.name === 'AbortError') throw e; session = await make(false); }
      try {
        let acc = '';
        // Según la versión de Chrome, cada trozo trae todo el texto hasta ahora o solo lo nuevo
        for await (const ch of session.promptStreaming(last.content, { signal })) {
          acc = acc && ch.startsWith(acc) ? ch : acc + ch;
          onText(acc);
        }
        return acc;
      } finally { try { session.destroy(); } catch { /* nada */ } }
    }
  };

  /* ============================================================
     Motor 2: WebLLM (modelo en la GPU del usuario)
     ============================================================ */
  let wl = null, wlEngine = null, wlModelId = '';

  async function webgpuOk() {
    try { return !!(navigator.gpu && await navigator.gpu.requestAdapter()); } catch { return false; }
  }

  const webllm = {
    async generate(messages, onText, signal, onProgress, profile) {
      if (!wl) {
        onProgress(null, tx('Cargando WebLLM…'));
        wl = await import(/* webpackIgnore: true */ WEBLLM_URL);
      }
      const ids = ((wl.prebuiltAppConfig && wl.prebuiltAppConfig.model_list) || []).map((m) => m.model_id);
      let id = '';
      for (const re of MODEL_PICK[profile] || MODEL_PICK.medium) { id = ids.find((x) => re.test(x)) || ''; if (id) break; }
      if (!id) throw new Error('nomodel');
      if (!wlEngine || wlModelId !== id) {
        if (wlEngine) { try { await wlEngine.unload(); } catch { /* nada */ } wlEngine = null; }
        wlEngine = await wl.CreateMLCEngine(id, {
          initProgressCallback: (r) => onProgress(typeof r.progress === 'number' ? r.progress : null, tx('Descargando el modelo (solo la primera vez)…'))
        });
        wlModelId = id;
      }
      const onAbort = () => { try { wlEngine.interruptGenerate(); } catch { /* nada */ } };
      signal.addEventListener('abort', onAbort);
      try {
        const stream = await wlEngine.chat.completions.create({ messages, stream: true, temperature: 0.3, top_p: 0.9, max_tokens: 2048 });
        let acc = '';
        for await (const c of stream) {
          acc += (c.choices[0] && c.choices[0].delta && c.choices[0].delta.content) || '';
          onText(acc);
        }
        if (signal.aborted) throw new DOMException('Abortado', 'AbortError');
        return acc;
      } finally { signal.removeEventListener('abort', onAbort); }
    }
  };

  /* ============================================================
     Interfaz
     ============================================================ */
  const els = {
    prompt: $('#aiPrompt'), engine: $('#aiEngine'), model: $('#aiModel'), modelRow: $('#aiModelRow'),
    replace: $('#aiReplace'), go: $('#aiGo'), stop: $('#aiStop'), bar: $('#aiBar'), fill: $('#aiBarFill'),
    status: $('#aiStatus'), out: $('#aiOut'), preview: $('#aiPreview')
  };
  let ctrl = null;

  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (['auto', 'chrome', 'webllm'].includes(p.engine)) els.engine.value = p.engine;
      if (['light', 'medium', 'strong'].includes(p.model)) els.model.value = p.model;
      els.replace.checked = !!p.replace;
    } catch { /* sin preferencias */ }
  }
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ engine: els.engine.value, model: els.model.value, replace: els.replace.checked })); } catch { /* nada */ }
  }
  function syncModelRow() { els.modelRow.hidden = els.engine.value === 'chrome'; }

  function setStatus(msg, kind) {
    els.status.textContent = msg || '';
    els.status.classList.toggle('err', kind === 'err');
    els.status.classList.toggle('ok', kind === 'ok');
  }
  function setProgress(p) {
    if (p === undefined) { els.bar.hidden = true; return; }
    els.bar.hidden = false;
    els.bar.classList.toggle('indet', p === null);
    els.fill.style.width = p === null ? '' : Math.round(Math.max(0, Math.min(1, p)) * 100) + '%';
  }
  function busy(on) {
    els.go.disabled = on;
    els.stop.hidden = !on;
    els.prompt.readOnly = on;
    if (!on) setProgress(undefined);
  }
  function showOut(text) {
    els.out.hidden = !text;
    els.out.textContent = text ? text.slice(-700) : '';
    els.out.scrollTop = els.out.scrollHeight;
  }

  // Qué motores hay disponibles y en qué orden se prueban
  async function pickEngines(pref) {
    const [c, g] = await Promise.all([chromeAvailability(), webgpuOk()]);
    const chromeOk = c !== 'unsupported' && c !== 'unavailable';
    if (pref === 'chrome') return { list: chromeOk ? ['chrome'] : [], chromeOk, gpuOk: g };
    if (pref === 'webllm') return { list: g ? ['webllm'] : [], chromeOk, gpuOk: g };
    return { list: [chromeOk && 'chrome', g && 'webllm'].filter(Boolean), chromeOk, gpuOk: g };
  }

  function errMsg(e) {
    const m = String((e && (e.message || e.name)) || e);
    if (e && e.name === 'QuotaExceededError') return tx('El pedido es demasiado largo para este modelo. Hazlo más corto o usa un modelo más grande.');
    if (/nomodel/.test(m)) return tx('Esta versión de WebLLM no trae el modelo elegido. Prueba con otro tamaño.');
    if (/WebGPU|gpu|adapter/i.test(m)) return tx('Tu navegador o tu equipo no permiten WebGPU.');
    if (/memory|OOM|out of|allocate|device lost/i.test(m)) return tx('Al equipo le faltó memoria para este modelo. Elige uno más ligero.');
    if (/fetch|network|import|Failed to/i.test(m)) return tx('No se pudo descargar la IA. Revisa tu conexión e inténtalo de nuevo.');
    return tx('No se pudo generar: {m}', { m });
  }

  async function run() {
    const prompt = els.prompt.value.trim();
    if (!prompt) { setStatus(tx('Escribe qué quieres crear.'), 'err'); els.prompt.focus(); return; }
    savePrefs();
    els.preview.hidden = true;
    showOut('');
    busy(true);
    ctrl = new AbortController();
    const signal = ctrl.signal;
    const onProgress = (p, msg) => { setProgress(p); if (msg) setStatus(msg + (p != null ? ' ' + Math.round(p * 100) + '%' : '')); };
    try {
      setStatus(tx('Preparando la IA…')); setProgress(null);
      const { list, chromeOk, gpuOk } = await pickEngines(els.engine.value);
      if (!list.length) {
        const pref = els.engine.value;
        setStatus(pref === 'chrome' ? tx('La IA integrada de Chrome no está disponible en este navegador. Prueba con WebLLM.')
          : pref === 'webllm' ? tx('WebLLM necesita WebGPU y tu navegador no lo ofrece. Prueba en Chrome o Edge recientes.')
          : tx('Ninguna IA está disponible aquí: ni la de Chrome ni WebGPU para WebLLM. Prueba en Chrome o Edge recientes.'), 'err');
        return;
      }
      const ctx = api.context();
      let lastErr = null;
      for (const name of list) {
        const engine = name === 'chrome' ? chrome : webllm;
        let lite = false;
        let messages = [{ role: 'system', content: systemPrompt(ctx, lite) }, { role: 'user', content: userPrompt(prompt, ctx, lite) }];
        try {
          let res = null, err = '', text = '';
          for (let attempt = 0; attempt < 2; attempt++) {
            setStatus(attempt ? tx('Corrigiendo un error…') : tx('Pensando…')); setProgress(null);
            try {
              text = await engine.generate(messages, showOut, signal, onProgress, els.model.value);
            } catch (e) {
              // Poco espacio de contexto: se repite una vez con instrucciones más cortas
              if (e && e.name === 'QuotaExceededError' && !lite) {
                lite = true;
                messages = [{ role: 'system', content: systemPrompt(ctx, lite) }, { role: 'user', content: userPrompt(prompt, ctx, lite) }];
                setStatus(tx('Este modelo tiene poco espacio; usando instrucciones más cortas…'));
                attempt--;
                continue;
              }
              throw e;
            }
            res = parse(text);
            err = check(res);
            if (!err) break;
            messages.push({ role: 'assistant', content: text }, { role: 'user', content: 'Hay un problema: ' + err + '. Devuelve la respuesta completa y corregida, con el mismo formato.' });
          }
          if (err) {
            // Segundo intento fallido: se agregan los elementos válidos, pero nunca un JS con errores (rompería todo el script de la página)
            const unusableJs = /JavaScript|JS usa/.test(err);
            if (res && res.elements.length && !res.jsonError) {
              const r = api.apply(res.elements, unusableJs ? '' : res.js, { label: prompt, replace: els.replace.checked });
              setStatus(tx('Agregué {n} elementos, pero el código tenía un error y no lo agregué: {e}. Puedes ajustar el pedido y volver a intentar.', { n: r.added, e: err }), 'err');
            } else {
              setStatus(tx('No obtuve una respuesta usable ({e}). Prueba otro pedido o un modelo más grande.', { e: err }), 'err');
            }
            showOut(text);
            return;
          }
          const r = api.apply(res.elements, res.js, { label: prompt, replace: els.replace.checked });
          showOut('');
          setStatus((res.say ? res.say + ' ' : '') + tx('Listo: {n} elementos nuevos y {l} líneas de JS. Pruébalo en la vista previa; Ctrl+Z lo deshace.', { n: r.added, l: r.jsLines }), 'ok');
          els.preview.hidden = false;
          return;
        } catch (e) {
          if (e && e.name === 'AbortError') throw e;
          lastErr = e;
          if (list.length > 1 && name !== list[list.length - 1]) { setStatus(tx('Ese motor falló, probando el siguiente…')); continue; }
          throw e;
        }
      }
      if (lastErr) throw lastErr;
    } catch (e) {
      if (e && (e.name === 'AbortError' || signal.aborted)) setStatus(tx('Generación detenida.'));
      else setStatus(errMsg(e), 'err');
    } finally {
      busy(false);
      ctrl = null;
    }
  }

  // Estado de los motores al abrir el panel
  async function probe() {
    const [c, g] = await Promise.all([chromeAvailability(), webgpuOk()]);
    const label = { available: tx('lista'), downloadable: tx('se descargará al usarla'), downloading: tx('descargándose'), unavailable: tx('no disponible'), unsupported: tx('no disponible') };
    const opt = (v) => els.engine.querySelector(`option[value="${v}"]`);
    if (opt('chrome')) opt('chrome').textContent = tx('IA de Chrome') + ' · ' + (label[c] || c);
    if (opt('webllm')) opt('webllm').textContent = 'WebLLM · ' + (g ? tx('lista') : tx('sin WebGPU'));
  }

  els.go.addEventListener('click', run);
  els.stop.addEventListener('click', () => { if (ctrl) ctrl.abort(); });
  els.prompt.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
  els.engine.addEventListener('change', () => { syncModelRow(); savePrefs(); });
  els.model.addEventListener('change', savePrefs);
  els.replace.addEventListener('change', savePrefs);
  els.preview.addEventListener('click', () => { const b = $('#previewBtn'); if (b) b.click(); });
  document.querySelectorAll('[data-ai-ex]').forEach((b) => b.addEventListener('click', () => {
    els.prompt.value = tx(b.dataset.aiEx);
    els.prompt.focus();
  }));

  loadPrefs();
  syncModelRow();
  probe();
})();
