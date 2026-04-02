# 🌌 Lulu Galaxy

Una galaxia interactiva en 3D hecha con amor — partículas, palabras flotantes, símbolos, subtítulos sincronizados y lluvia de meteoritos.

---

## Estructura de archivos

```
lulu-galaxy/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── lyrics.js       ← letras de la canción
│   └── galaxy.js       ← toda la escena 3D
└── assets/
    └── audio/
        └── song.mp3    ← tu canción (la tenés que poner vos)
```

---

## Cómo usarlo

### 1. Agregar la canción
Poné tu archivo de audio en `assets/audio/` con el nombre `song.mp3`.  
Si querés usar otro nombre o formato, editá la línea en `index.html`:
```html
<source src="assets/audio/song.mp3" type="audio/mpeg">
```

### 2. Abrir la página
Necesitás servirlo desde un servidor local (no funciona abriendo el `.html` directo por restricciones de audio en el navegador).

**Opción fácil con VS Code:** instalá la extensión *Live Server* y hacé clic en "Go Live".

**Opción con Node.js:**
```bash
npx serve .
```

**Opción con Python:**
```bash
python3 -m http.server 8080
```

Luego abrí `http://localhost:8080` en el navegador.

---

## Personalización

### Cambiar el nombre / texto de la pantalla inicial
Editá `index.html`:
```html
<div class="tn">Lulu</div>            <!-- nombre grande -->
<div class="tsub">mi universo entero</div>   <!-- subtítulo -->
<div class="th">tocá para comenzar</div      <!-- texto inferior -->
```

### Cambiar las palabras que flotan en la galaxia
En `js/galaxy.js`, buscá el apartado **Palabras flotantes**:
```js
const WORDS = [
  'mi niña', 'mi todo', 'te quiero', ...
];
```
Agregá, quitá o cambiá las palabras a gusto.

### Cambiar los símbolos SVG
En `js/galaxy.js`, buscá el apartado **Símbolos SVG**.  
El array `ALL_SVGS` contiene todos los íconos que pueden aparecer flotando.  
Podés agregar nuevos SVGs con `mkSVG(...)` o sacar los que no te gusten del array.

### Cambiar los colores de la galaxia
En `js/galaxy.js`, buscá el apartado **Paleta de la galaxia**:
```js
const ARM_PAL = [
  { h1: 330, h2: 360, ... },  // brazo 1 — rosa
  { h1: 90,  h2: 140, ... },  // brazo 2 — verde
  { h1: 190, h2: 220, ... },  // brazo 3 — azul
];
```
Los valores `h1`/`h2` son rangos de tono en HSL (0–360). `l1`/`l2` controlan el brillo.

### Cambiar las letras sincronizadas
En `js/lyrics.js`, editá el array `TIMELINE`:
```js
{ time: 0,  text: "When we're out in a crowd laughing loud" },
{ time: 5,  text: "And nobody knows why" },
```
`time` es el segundo exacto en que aparece cada línea.  
Poné `text: null` al final para limpiar la pantalla cuando termina la canción.

### Cambiar la velocidad de rotación de la galaxia
En `js/galaxy.js`, buscá el apartado **Loop principal**:
```js
gSpin += 0.016;   // durante la formación
gSpin += 0.012;   // en estado normal
```
Valores más altos = más rápido.

---

## Controles

| Acción | Desktop | Móvil |
|--------|---------|-------|
| Iniciar | Clic en cualquier lado | Toque |
| Rotar galaxia | Arrastrar | Arrastrar |
| Zoom | Rueda del mouse | Pellizcar |
| Explosión de partículas | Clic | Toque |
| Música on/off | Botón ♪ | Botón ♪ |
| Lluvia de meteoritos | Botón 🌠 | Botón 🌠 |

---

## Notas técnicas

- No usa ninguna librería externa — todo es Canvas 2D puro.
- La música arranca automáticamente al primer toque (requerido por los navegadores móviles).
- El pool de meteoros pre-alocado evita microfreezes por garbage collection durante la lluvia.
- La nebulosa se guarda en caché en un canvas off-screen y se regenera solo cuando la cámara rota lo suficiente.
