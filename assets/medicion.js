/* NegoLab — medición de uso por programa en Google Analytics.

   Solo dos eventos, y solo si la persona ha aceptado la analítica
   (cookies.js no define window.gtag hasta entonces):
     entrada_programa      ha entrado en un programa con su código
     inicio_conversacion   ha abierto una conversación o negociación nueva
   Los dos llevan un único dato propio: "programa", el nombre del programa.
   Nunca se envían el código, el grupo, el alias ni lo que se escribe.

   "estado" es el de app.js, que avisa de cada cambio de vista. */

(function () {
  let accesoContado = null;
  let conversacionContada = null;

  // Recargar la página con el código recordado no es una entrada nueva.
  let recarga = false;
  try { recarga = performance.getEntriesByType('navigation')[0].type === 'reload'; } catch {}

  function enviar(evento) {
    window.gtag('event', evento, { programa: estado.acceso.empresa.nombre });
  }

  function medir(vista) {
    if (typeof window.gtag !== 'function' || !estado.acceso || !estado.acceso.empresa) return;
    if (estado.acceso !== accesoContado) {
      accesoContado = estado.acceso;
      if (!recarga) enviar('entrada_programa');
      recarga = false;
    }
    // Al abrir una conversación nueva la lista de mensajes está vacía; al
    // volver a una ya empezada, no.
    if (vista === 'sala' && !estado.mensajes.length && estado.mensajes !== conversacionContada) {
      conversacionContada = estado.mensajes;
      enviar('inicio_conversacion');
    }
  }

  window.addEventListener('negociador:vista', (e) => medir(e.detail));

  // Si acepta la analítica cuando ya está dentro de un programa.
  document.addEventListener('click', (e) => {
    if (e.target.closest('#puerta-aceptar')) { recarga = false; setTimeout(medir, 0); }
  });
})();
