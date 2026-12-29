# Fabricio Hernández · Mi escritorio

Portafolio interactivo: un escritorio 3D de noche (Three.js) con una computadora compacta de los 80. Al entrar se abre **FabriOS 17**, un sistema operativo con aspecto de escritorio clásico:

- una carpeta por proyecto, contado en palabras simples (antes, lo que hice, después) y con detalles técnicos a un clic;
- una terminal (`ayuda`, `ls`, `cat cabal`, `stack`…) para quien programa;
- **Boliche 17**, un juego arcade de boliche;
- **disquetes**: cada proyecto convertido en un programa pequeño que se usa (simulaciones);
- **Mis apps**: las apps para iPhone con su página de ayuda;
- español e inglés, sonidos sintetizados, vibración en celular y lectura Simple / Técnica.

Los objetos del escritorio abren el CV, el contacto y la historia de boliche.

https://fabri17.github.io

## Estructura

- `index.html`, `css/`, `js/`: el sitio (sin paso de compilación; Three.js se carga desde jsDelivr).
  - `js/scene.js`: escena 3D, luces, texturas y cámara.
  - `js/os.js`: FabriOS (ventanas, menús, terminal).
  - `js/game.js`: Boliche 17.
  - `js/sfx.js`: sonidos y vibración.
  - `js/data.js` y `js/data-en.js`: proyectos y datos, en español e inglés.
  - `js/i18n.js`: textos de la interfaz en los dos idiomas.
  - `js/programs.js`: los programas de los disquetes.
- `cv-es.pdf`, `cv-en.pdf`: CV.
- `v1/`: la versión anterior (agujero negro e islas).
- Carpetas de apps (`duna/`, `medialuz/`, `nocturno/`, …): páginas de soporte y privacidad.
