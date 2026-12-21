# FlowSense — Manual interno (v1.0)

**Cliente:** Sergio (Canadá), Leak Detection Analyst en una empresa midstream (Inter Pipeline).
**Qué es:** PWA de capacitación en dinámica de fluidos para oleoductos y gasoductos (agua, GLP, diluyente, crudo liviano, dilbit, bitumen). Niveles Básico e Intermedio. En inglés, con botón para pasar a español. Hecha por The DOM Studio Web.

## Archivos
- `index.html`: estructura y diseño (las 3 vistas).
- `js/en.js` y `js/es.js`: **todo el contenido** (lecciones, preguntas, base del entrenador, frases del supervisor, eventos del turno). Para agregar o corregir contenido se edita solo este archivo.
- `js/app.js`: la lógica.
- `manifest.json`, `sw.js` e íconos: instalación como app y funcionamiento sin conexión.

## Vistas (selector arriba a la derecha)
1. **Sala de control**: oscura, consola nocturna.
2. **Plano técnico**: fondo celeste con grilla de plano de ingeniería.
3. **Campo de día**: blanco y amarillo de seguridad, alto contraste para usar al sol.
En celular hay barra inferior de pestañas y respeta el notch y la barra de inicio del iPhone; en PC, pestañas arriba.

## Secciones
- **Aprender**: 11 módulos (5 básicos y 6 intermedios). Cada uno tiene 4 párrafos, una fórmula, 2 o 3 ejemplos resueltos con números reales y el recuadro "En el campo". El control rápido saca 3 preguntas al azar de un banco de 5 o 6, con las opciones mezcladas; con "Nuevas preguntas" sale otra combinación. El módulo queda completo con 2 de 3 aciertos.
- **Unidades**: selector de caudal (m³/h o bbl/d) y presión (kPa, psi o bar) en el Laboratorio y en el Turno. Arranca en m³/h y kPa, y recuerda la elección. Cambia los valores en vivo, no los ejemplos ni las preguntas de las lecciones. Los cálculos internos se hacen siempre en m³/h y kPa.
- **Laboratorio**: se elige fluido, diámetro (2″ a 42″, con su diámetro interno aproximado), caudal y temperatura. Calcula velocidad, Reynolds, régimen, viscosidad, caída de presión y la compara con el agua.
- **Entrenador**: conversación con guiones, **sin IA**. Reconoce más de 30 temas por palabras clave en inglés y en español. Si se le pide "example/ejemplo" da un ejemplo resuelto del tema; con "more/más/por qué" profundiza. Tiene modo examen de 5 preguntas al azar y 6 tonos. Un **orbe de fluido** se mueve mientras habla, toma el color y el espesor del fluido del tema (el bitumen es lento y oscuro, el GLP suelta burbujas de gas) y vibra al leer en voz alta.
- **Turno en Sala de Control**: 10 eventos al azar de un banco de 16. Muestra un esquema SCADA (estaciones, presiones y caudales en vivo) y tendencias que se van dibujando. El **Supervisor Hale** comenta cada decisión. Hay un medidor de **estrés**: sube con errores y demoras, y si llega al 100% el supervisor toma la consola. El tiempo baja de 22 a 13 s, hay alarma sonora y vibración de pantalla. Al final se muestra el repaso de cada evento con su explicación.

## Pendiente
- Login con Firebase y dominio flowsense.web.app.
- Que Sergio valide los valores técnicos.
- Futuro: más niveles y versión para cursos de Udemy.

Aviso: material de entrenamiento; no reemplaza los procedimientos de la empresa.
