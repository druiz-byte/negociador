/* NegoLab — idioma de la portada (castellano / inglés).

   Los textos están en index.html en los dos idiomas (.t-es y .t-en) y el CSS
   enseña los del idioma de la página, <html lang>. Aquí solo se decide ese
   idioma mientras no se ha entrado con un código. Al entrar, manda el idioma
   del programa (aplicarIdioma, en app.js); al salir, vuelve el elegido aquí.

   Orden: ?lang=en en el enlace, última elección, idioma del navegador. */

(function () {
  const CLAVE = 'negolab-idioma-v1';
  const TITULO = {
    es: 'NegoLab · ¿En qué quieres ser mejor hoy que ayer?',
    en: 'NegoLab · What do you want to be better at today than yesterday?',
  };

  /* Avisos que app.js y el servidor escriben bajo el código, en castellano.
     [comienzo del aviso, texto en castellano (null: tal cual), texto en inglés] */
  const AVISOS = [
    ['Comprobando el código', null, 'Checking your code…'],
    ['El negociador se está preparando', 'Estamos preparando tu espacio. La primera vez puede tardar hasta un minuto.', 'We are getting your space ready. The first time it can take up to a minute.'],
    ['Escribe el código completo', null, 'Type the full code.'],
    ['No existe ningún grupo', 'Ese código no existe. Revisa que esté bien escrito.', 'That code does not exist. Check that you typed it correctly.'],
    ['Demasiados intentos', 'Demasiados intentos. Espera un rato y vuelve a probar.', 'Too many attempts. Wait a while and try again.'],
    ['No se ha podido contactar', 'No hemos podido conectar. Vuelve a intentarlo en un momento.', 'We could not connect. Please try again in a moment.'],
    ['No se ha podido comprobar', null, 'We could not check the code. Please try again.'],
  ];

  const sinAcceso = () => document.body.classList.contains('sin-acceso');
  const valido = (i) => (i === 'es' || i === 'en' ? i : null);

  function inicial() {
    const enlace = valido(new URLSearchParams(location.search).get('lang'));
    if (enlace) return enlace;
    try {
      const guardado = valido(localStorage.getItem(CLAVE));
      if (guardado) return guardado;
    } catch {}
    return /^(es|eu|ca|gl)\b/i.test(navigator.language || 'es') ? 'es' : 'en';
  }

  let idioma = inicial();
  let original = ''; // último aviso, tal como llegó
  let escrito = ''; // lo que hemos puesto nosotros

  function pintarAviso() {
    const nota = document.getElementById('nota-acceso');
    if (!nota) return;
    if (nota.textContent !== escrito) original = nota.textContent;
    const a = AVISOS.find(([inicio]) => original.startsWith(inicio));
    escrito = a ? (idioma === 'en' ? a[2] : a[1] || original) : original;
    if (nota.textContent !== escrito) nota.textContent = escrito;
  }

  /* Marca en <body> el programa abierto, para ajustes de estilo de uno solo
     (estilos.css). "estado" es el de app.js. */
  function marcarPrograma() {
    const acceso = typeof estado !== 'undefined' && estado.acceso;
    document.body.dataset.empresa = (acceso && acceso.empresa && acceso.empresa.id) || '';
  }

  function aplicar() {
    document.querySelectorAll('[data-idioma]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.idioma === idioma))
    );
    if (!sinAcceso()) return;
    document.documentElement.lang = idioma;
    document.title = TITULO[idioma];
    pintarAviso();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-idioma]');
    if (!b) return;
    idioma = valido(b.dataset.idioma) || 'es';
    try { localStorage.setItem(CLAVE, idioma); } catch {}
    aplicar();
  });
  // app.js avisa en cada cambio de vista, también al salir de un programa.
  window.addEventListener('negociador:vista', () => { marcarPrograma(); aplicar(); });
  new MutationObserver(pintarAviso).observe(document.getElementById('nota-acceso'), { childList: true, characterData: true, subtree: true });

  aplicar();
})();
