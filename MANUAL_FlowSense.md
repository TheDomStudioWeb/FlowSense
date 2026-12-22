# FlowSense — Manual interno (v1.1)

**Cliente:** Sergio (Canadá), Leak Detection Analyst en una empresa midstream (Inter Pipeline).
**Qué es:** PWA de capacitación en dinámica de fluidos para oleoductos y gasoductos (agua, GLP, diluyente, crudo liviano, dilbit, bitumen). Niveles Básico e Intermedio. En inglés, con botón para pasar a español. Hecha por The DOM Studio Web.

## Archivos
- `index.html`: estructura y diseño (las 3 vistas).
- `js/en.js` y `js/es.js`: **todo el contenido** (lecciones, preguntas, base del entrenador, frases del supervisor, casos y alarmas rápidas). Para agregar o corregir contenido se edita solo este archivo.
- `js/app.js`: la lógica.
- `manifest.json`, `sw.js` e íconos: instalación como app y funcionamiento sin conexión.

## Vistas (selector arriba a la derecha)
1. **Sala de control**: oscura, consola nocturna.
2. **Plano técnico**: fondo celeste con grilla de plano de ingeniería.
3. **Campo de día**: blanco y amarillo de seguridad, alto contraste para usar al sol.
En celular hay barra inferior de pestañas y respeta el notch y la barra de inicio del iPhone; en PC, pestañas arriba.

## Secciones
- **Aprender**: 12 módulos (5 básicos y 7 intermedios; el último es Pruebas, registros y auditorías, según lo que cubre el Anexo E de CSA Z662). Cada uno tiene 4 párrafos, una fórmula, 2 o 3 ejemplos resueltos con números reales y el recuadro "En el campo". El control rápido saca 3 preguntas al azar de un banco de 5 o 6, con las opciones mezcladas; con "Nuevas preguntas" sale otra combinación. El módulo queda completo con 2 de 3 aciertos.
- **Unidades**: selector de caudal (m³/h o bbl/d) y presión (kPa, psi o bar) en el Laboratorio y en los Casos. Arranca en m³/h y kPa, y recuerda la elección. Cambia los valores en vivo, no los ejemplos ni las preguntas de las lecciones. Los cálculos internos se hacen siempre en m³/h y kPa.
- **Laboratorio**: se elige fluido, diámetro (2″ a 42″, con el diámetro interno de pared estándar; tabla `IDS` en `js/app.js`), caudal y temperatura. Calcula velocidad, Reynolds, régimen, viscosidad, caída de presión y la compara con el agua. Avisa cuando el agua se congela, cuando la velocidad no es realista (más de 5 m/s) y cuando la caída de presión es aproximada (Reynolds entre 2.300 y 5.000). La densidad del GLP cambia con la temperatura.
- **Entrenador**: conversación con guiones, **sin IA**. Reconoce más de 30 temas por palabras clave en inglés y en español. Si se le pide "example/ejemplo" da un ejemplo resuelto del tema; con "more/más/por qué" profundiza. Tiene modo examen de 5 preguntas al azar y 6 tonos. Un **orbe de fluido** se mueve mientras habla, toma el color y el espesor del fluido del tema (el bitumen es lento y oscuro, el GLP suelta burbujas de gas) y vibra al leer en voz alta.
- **Leak Detection Cases / Casos** (reemplaza al Turno en Sala de Control). El usuario es el **Leak Detection Analyst** de guardia: lo llama el operador y tiene que dar una respuesta definida y las condiciones de campo. La decisión final sobre la línea es siempre del operador.
  - **13 casos.** Cada uno trae la llamada, el contexto, las siete ventanas del balance (5, 15 y 30 min, 1, 3, 6 y 24 h) con su límite, y los datos de campo. Se contestan dos cosas: qué tipo de alarma es (posible fuga, condición operativa irregular o falla de datos) y qué se le dice al operador. Hay 2:30 por caso. Al final muestra el porqué, qué condiciones informar y una idea para recordar. El caso queda resuelto con las dos respuestas bien.
  - **Alarmas rápidas**: 10 al azar de un banco de 14, con esquema SCADA y tendencias. El tiempo baja de 22 a 13 s. Son los eventos del Turno anterior, reescritos desde el lugar del analista.
  - El **Supervisor Hale** comenta cada decisión y el medidor de **estrés** sube con errores y demoras.
  - **Agregar un caso**: sumar un bloque en `cases` de `js/en.js` y otro con el mismo `id` y los mismos números en `js/es.js`. Los volúmenes, caudales y presiones se escriben `{v72}`, `{q1000}` y `{p400}` (m³, m³/h y kPa) y la app los pasa a la unidad elegida. Los límites de cada ventana están en `WIN`, en `js/app.js`; son valores de práctica. Sergio explicó que los reales se ajustan según los flujos promedio, la estación, la temperatura y la densidad del producto, y la app lo aclara debajo de cada cuadro.

## Pendiente
- Login con Firebase y dominio flowsense.web.app.
- Valores técnicos: revisados contra fuentes públicas el 22/12/2026. Esperan respuesta de Sergio la presión de vapor del GLP (absoluta o manométrica), MOP o MAOP, y la viscosidad del dilbit.
- Futuro: más niveles y versión para cursos de Udemy.

Aviso: material de entrenamiento; no reemplaza los procedimientos de la empresa.
