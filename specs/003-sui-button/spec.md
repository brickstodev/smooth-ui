# Spec 003 — Button

Status: implemented

## Contexto y objetivo

La librería no tiene un botón de acción: cada aplicación consumidora tendría que dibujar los suyos y repetir estados, tamaños y accesibilidad. Este cambio añade el botón de la referencia de diseño, con sus 6 variantes, 3 tamaños, iconos opcionales (spec 002), forma normal, pill o flat, ancho completo y los estados deshabilitado y cargando. Es la base de los componentes de acción que vendrán después (botón de solo icono, grupo de botones). Tres decisiones del propietario se apartan de la referencia: la forma flat (esquinas rectas), que no existe en ella; el anillo de foco, que es el del selector de tema (spec 001) porque los de la referencia no llegan a 3:1 (2,02:1 y 1,5:1); y los tamaños de texto de sm y lg (12 y 16 px en vez de 13 y 15 px), para reutilizar la escala del tema.

## Usuarios

- Desarrollador que integra la librería y necesita botones coherentes con el diseño en su aplicación y en sus formularios.
- Persona que visita una aplicación que usa la librería, con ratón, teclado, lector de pantalla, texto ampliado o en modo de alto contraste.

## Historias de usuario

- US-1. Como desarrollador, quiero elegir la variante, el tamaño y la forma del botón para marcar la jerarquía de cada acción sin escribir estilos.
- US-2. Como desarrollador, quiero añadir un icono del set al inicio o al final del texto para reforzar la acción sin preocuparme de su tamaño.
- US-3. Como desarrollador, quiero usar el botón para enviar o reiniciar un formulario, que por defecto no lo envíe y que un valor que no existe me lo señale al compilar.
- US-4. Como desarrollador, quiero que, mientras marco el botón como cargando o deshabilitado, no me llegue ningún clic ni se envíe el formulario, para no repetir una acción en curso.
- US-5. Como visitante con teclado o lector de pantalla, quiero activar el botón, ver dónde está el foco y oír su nombre y cuándo empieza a cargar.

## Definiciones

- **Opciones**: variante (primary, secondary, tonal, outline, ghost, danger), tamaño (sm, md, lg), forma (normal, pill, flat), tipo (button, submit, reset), icono de inicio y de fin (nombres del set de la spec 002), ancho completo, deshabilitado, cargando y los textos sustituibles.
- **Texto**: texto plano que la aplicación pone dentro del botón; es su nombre accesible.
- **Cargando**: la acción del botón está en curso; no es lo mismo que deshabilitado.
- **Texto de carga**: texto que se anuncia al pasar a cargando; por defecto "Loading". Uno no indicado, vacío o solo con espacios conserva el valor por defecto.

## Requisitos funcionales

- FR-1: EL SISTEMA muestra un botón con el texto que indica la aplicación; por defecto no envía ni reinicia el formulario que lo contiene, y lo envía o lo reinicia si la aplicación indica el tipo submit o reset.
- FR-2: EL SISTEMA dibuja el botón con la variante indicada (primary por defecto), con el color, el borde, la sombra y el desplazamiento de la referencia de diseño en reposo, hover y pulsado, en tema claro y en oscuro.
- FR-3: EL SISTEMA dibuja el botón con el tamaño indicado (md por defecto: sm 32 px de alto y texto de 12 px, md 40 px y 14 px, lg 48 px y 16 px, con el relleno y la separación de la referencia) y una sola forma: normal (por defecto, el radio de la referencia según el tamaño), pill (extremos redondeados por completo) o flat (radio 0, sin cambiar sombras, colores ni desplazamiento). CUANDO se pide ancho completo, ocupa todo el ancho de su contenedor con el texto y los iconos centrados juntos.
- FR-4: CUANDO se indica un icono de inicio, de fin o ambos, EL SISTEMA lo dibuja como icono decorativo antes o después del texto según la dirección del texto (en derecha a izquierda se invierte el lado, no el dibujo), a 16 px en el botón sm y a 20 px en md y lg.
- FR-5: MIENTRAS el botón tenga el foco por teclado, EL SISTEMA muestra el mismo anillo de foco sólido que el selector de tema, con el color de anillo de acento del tema (5,17:1 en claro, 6,09:1 en oscuro) en las 6 variantes, siguiendo la forma del botón; tras un clic de ratón no se muestra.
- FR-6: MIENTRAS el botón esté deshabilitado, EL SISTEMA lo muestra con el aspecto de deshabilitado común a todas las variantes, que tapa sus colores, sin hover ni pulsado; no recibe el foco, sale del orden de tabulación y no emite clics ni envía o reinicia el formulario, también en la página generada en el servidor antes de que sea interactiva.
- FR-7: MIENTRAS el botón esté cargando, EL SISTEMA oculta el texto y los iconos y muestra un indicador giratorio centrado de 16 px, del color del texto sobre sólido en primary y danger y del texto secundario en las demás variantes; conserva el aspecto de reposo, sin hover, pulsado ni desplazamiento, y el ancho que tendría con su texto e iconos, aunque nazca cargando o el texto cambie.
- FR-8: MIENTRAS el botón esté cargando, EL SISTEMA lo mantiene enfocable y en el orden de tabulación, con su nombre accesible y marcado como ocupado, y no deja llegar a la aplicación ningún clic (ni el del botón ni el del navegador, tampoco el que se pulsó antes de que la página generada en el servidor fuese interactiva y se entrega después, y sin errores en la consola); una vez la página es interactiva, no envía ni reinicia el formulario, tampoco al pulsar Enter en un campo de ese formulario.
- FR-9: CUANDO el botón pasa a cargando, EL SISTEMA anuncia una vez el texto de carga sin interrumpir lo que se esté leyendo; no lo anuncia si el botón nace cargando (también en la página generada en el servidor), ni al terminar, ni de nuevo si cambia el texto de carga, y cada botón anuncia el suyo aunque coincidan varios.
- FR-10: CUANDO la aplicación cambia cualquier opción, EL SISTEMA refleja el cambio sin recargar la página.

## Requisitos no funcionales

- NFR-1: El botón cumple WCAG 2.1 AA: texto 4,5:1 contra su fondo en reposo, hover y pulsado (en ghost y outline, contra la superficie del tema); anillo de foco e indicador 3:1 contra lo adyacente; el deshabilitado queda exento, como permite WCAG. Con el texto del navegador al 200 % crece sin cortar el texto.
- NFR-2: Con movimiento reducido, el indicador no gira y se queda quieto con un pulso suave de opacidad, y los cambios de estado no tienen transición ni desplazamiento. En colores forzados, el deshabilitado usa el color de texto deshabilitado del sistema en texto, borde e iconos, y el resto los colores de botón del sistema, con borde, anillo de foco e indicador visibles.
- NFR-3: Las opciones de valor fijo son conjuntos cerrados: un valor que no existe (también un nombre de icono) impide compilar la aplicación y lo señalan el editor y el build; no hay valor de respaldo. Ampliarlos es un cambio de esta spec (decisión del propietario, como en la spec 002, aunque roce el principio 7).
- NFR-4: La página se genera en el servidor o se prerenderiza sin errores, sin dependencias de runtime nuevas y sin red.

## Casos límite

- SI se piden a la vez deshabilitado y cargando, ENTONCES EL SISTEMA aplica solo deshabilitado: no recibe el foco, no muestra el indicador ni anuncia nada.
- SI el botón no tiene texto visible (vacío o solo espacios), ENTONCES EL SISTEMA usa el nombre accesible que indique la aplicación, y si tampoco lo hay, avisa en desarrollo.
- SI el texto no cabe en el ancho del contenedor, ENTONCES EL SISTEMA no lo sobrepasa: pasa el texto a varias líneas centradas y crece en alto, nunca por debajo de la altura de su tamaño; con espacio suficiente, usa una sola línea.
- CUANDO el botón deja de estar cargando, EL SISTEMA vuelve a mostrar el texto y los iconos, recupera los clics y conserva el foco si lo tenía.
- SI la aplicación deshabilita el botón mientras tiene el foco, ENTONCES EL SISTEMA se comporta como un botón deshabilitado del navegador, sin mover el foco.

## Fuera de alcance

- Botón de solo icono y grupo de botones (specs propias), botón conmutable, menú desplegable, botón dividido y contenido que no sea texto plano.
- Aspecto de botón en enlaces (a una URL o a una ruta de la aplicación).
- Evitar una segunda activación antes de que la aplicación marque el botón como cargando, mover el foco cuando lo deshabilita, y que un formulario se envíe de forma nativa (con un botón en reposo, con uno que nace cargando o con Enter) antes de que la página generada en el servidor sea interactiva: es responsabilidad de la aplicación.
- Variantes, tamaños, formas, colores o iconos definidos por la aplicación consumidora.
- Valores en ejecución que se salten la comprobación al compilar.

## Criterios de finalización

- Se cumplen todos los FR, NFR y casos límite.
- La web de documentación muestra las 6 variantes en reposo, hover, pulsado, foco, deshabilitado y cargando (hover, pulsado y foco con botones reales, sin estados forzados; deshabilitado y cargando con botones fijos), los 3 tamaños, iconos al inicio y al final, las formas normal, pill y flat y el ancho completo, en tema claro y oscuro.
- La web de documentación incluye un formulario de ejemplo hecho solo con Signal Forms que se envía con el botón sin salir de la página ni dar errores en la consola, también antes de ser interactiva, y no se envía mientras carga.
- La comprobación automática de accesibilidad (AXE) no da ninguna violación en la página del botón, en tema claro y en oscuro.
- Lint, tests y build de la librería y de la web de documentación en verde.

## Preguntas abiertas

- Ninguna.
- Resuelta (propietario, 2026-12-02): antes de que la página generada en el servidor sea interactiva, un botón `submit` que nace cargando puede enviar el formulario de forma nativa; se acepta y queda fuera de alcance. Motivo: el navegador solo lo impide deshabilitando el botón, lo que quita el foco que pide FR-8, y las demás opciones hacen que Enter envíe un formulario de un solo campo una vez interactiva.
