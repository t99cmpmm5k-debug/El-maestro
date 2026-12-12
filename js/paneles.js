/*
 * Visor a pantalla completa de los-paneles.html.
 *
 * Cada miniatura es un enlace a su imagen: sin JavaScript se abre la imagen
 * sin más. Con JavaScript, el enlace abre el visor, que permite pasar al
 * panel anterior/siguiente (flechas en pantalla, teclado ← → o deslizar el
 * dedo en el móvil) y cerrar (botón ✕, tecla Esc o tocar el fondo).
 */
(function () {
  var visor = document.getElementById("visor");
  if (!visor) return;

  var enlaces = Array.prototype.slice.call(document.querySelectorAll(".panel-enlace"));
  var imagen = visor.querySelector(".visor-imagen");
  var titulo = visor.querySelector(".visor-titulo");
  var contador = visor.querySelector(".visor-contador");
  var botonCerrar = visor.querySelector(".visor-cerrar");
  var botonAnterior = visor.querySelector(".visor-anterior");
  var botonSiguiente = visor.querySelector(".visor-siguiente");

  var actual = 0;
  var enlaceOrigen = null;

  function textoDe(enlace) {
    return enlace.getAttribute("data-titulo");
  }

  // Precarga el anterior y el siguiente para que el paso sea inmediato.
  function precargar(indice) {
    var i = (indice + enlaces.length) % enlaces.length;
    var img = new Image();
    img.src = enlaces[i].href;
  }

  function mostrar(indice) {
    actual = (indice + enlaces.length) % enlaces.length;
    var enlace = enlaces[actual];
    imagen.src = enlace.href;
    imagen.alt = textoDe(enlace);
    titulo.textContent = textoDe(enlace);
    contador.textContent = (actual + 1) + " / " + enlaces.length;
    precargar(actual + 1);
    precargar(actual - 1);
  }

  function abrir(indice) {
    enlaceOrigen = enlaces[indice];
    mostrar(indice);
    visor.hidden = false;
    document.body.classList.add("visor-abierto");
    botonCerrar.focus({ preventScroll: true });
  }

  function cerrar() {
    visor.hidden = true;
    document.body.classList.remove("visor-abierto");
    imagen.removeAttribute("src");
    // Devuelve el foco a la miniatura del panel que se estaba viendo.
    (enlaces[actual] || enlaceOrigen).focus({ preventScroll: true });
  }

  enlaces.forEach(function (enlace, indice) {
    enlace.addEventListener("click", function (evento) {
      evento.preventDefault();
      abrir(indice);
    });
  });

  botonCerrar.addEventListener("click", cerrar);
  botonAnterior.addEventListener("click", function () { mostrar(actual - 1); });
  botonSiguiente.addEventListener("click", function () { mostrar(actual + 1); });

  // Tocar el fondo oscuro (fuera de la imagen y los botones) cierra.
  visor.addEventListener("click", function (evento) {
    if (evento.target === visor || evento.target.classList.contains("visor-figura")) {
      cerrar();
    }
  });

  document.addEventListener("keydown", function (evento) {
    if (visor.hidden) return;
    if (evento.key === "Escape") {
      cerrar();
    } else if (evento.key === "ArrowLeft") {
      mostrar(actual - 1);
    } else if (evento.key === "ArrowRight") {
      mostrar(actual + 1);
    } else if (evento.key === "Tab") {
      // Mantiene el foco dentro del visor mientras está abierto.
      var botones = [botonCerrar, botonAnterior, botonSiguiente];
      var i = botones.indexOf(document.activeElement);
      evento.preventDefault();
      botones[(i + (evento.shiftKey ? -1 : 1) + botones.length) % botones.length].focus();
    }
  });

  // Deslizar a izquierda/derecha en el móvil. Se ignora si hay más de un
  // dedo (zoom con pellizco) o si el gesto es más vertical que horizontal.
  var inicioX = null;
  var inicioY = null;

  visor.addEventListener("touchstart", function (evento) {
    if (evento.touches.length !== 1) {
      inicioX = null;
      return;
    }
    inicioX = evento.touches[0].clientX;
    inicioY = evento.touches[0].clientY;
  }, { passive: true });

  visor.addEventListener("touchend", function (evento) {
    if (inicioX === null) return;
    var dx = evento.changedTouches[0].clientX - inicioX;
    var dy = evento.changedTouches[0].clientY - inicioY;
    inicioX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      mostrar(dx < 0 ? actual + 1 : actual - 1);
    }
  });
})();
