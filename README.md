# AeroQuest — Academia de aviación

Juego educativo independiente en español. 126 aerolíneas, 42 fotografías de aeronaves, 74 desafíos de identificación de piezas en seis modelos 3D y 50 preguntas de trivia (292 retos).

## Publicar gratis en GitHub Pages

1. Crea un repositorio en GitHub, por ejemplo `aeroquest`.
2. Descomprime este ZIP en tu computadora.
3. Sube **el contenido descomprimido**, no el archivo ZIP, a la raíz del repositorio. Conserva la carpeta `assets/` y el archivo `.nojekyll`. El archivo `index.html` debe quedar en la raíz.
4. En el repositorio, entra a **Settings → Pages**.
5. En **Build and deployment**, selecciona **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
6. Cuando termine el despliegue, usa la dirección que GitHub Pages muestra. Para un repositorio llamado aeroquest normalmente será `https://TU-USUARIO.github.io/aeroquest/`.

No requiere servidor de aplicaciones, npm, base de datos ni claves.

## Sin conexión

Abre la aplicación por HTTPS al menos una vez con internet y permite que el navegador complete la descarga de los recursos. El service worker guarda el contenido para usarlo sin conexión en el mismo navegador. Puedes instalarla como aplicación web si el navegador ofrece esa opción. Abrir index.html directamente desde el disco permite jugar, pero la instalación PWA y el service worker requieren HTTPS o localhost.

## Ejecutar localmente

Con Python 3, abre una terminal en la carpeta de estos archivos:

```bash
python -m http.server 8000
```

Visita http://localhost:8000/ en el navegador.

El progreso y los errores se guardan en localStorage por nombre de jugador, en cada dispositivo y origen. No se sincronizan entre dominios, navegadores o dispositivos. El botón de reinicio restablece el progreso.

## Contenido

- Logotipos de aerolíneas de América, Europa, Asia, África y Oceanía, con filtro por región.
- Aeronaves comerciales, históricas, militares, ligeras y helicópteros, con filtro por categoría.
- Modelos 3D: Airbus A320, Boeing 747-400, Airbus A380, Cessna 172 Skyhawk, General Dynamics F-16 y Bell 206 JetRanger.
- Filtro temático en trivia, estadísticas de progreso, modo claro y oscuro.
- Modelos 3D educativos simplificados; no son planos técnicos ni simuladores de vuelo.

## Créditos y derechos

Los créditos y enlaces de cada fotografía procedente de Wikimedia Commons se incluyen en `assets-data.js` y en el diálogo **Fuentes y créditos** del sitio. Conserva los avisos de atribución y las licencias correspondientes al redistribuir las fotos. Los logotipos proceden de los distintivos de Kiwi.com y son marcas de sus respectivos titulares; su inclusión tiene un propósito de identificación educativa y no implica afiliación ni una licencia general de reutilización de las marcas. Revisa los derechos aplicables antes de redistribuirlos públicamente o utilizarlos con fines comerciales. Los recursos gráficos y marcas de terceros no se incluyen en una licencia general sobre el código.


## Actualización: idiomas y estadísticas
Selector Español (predeterminado), English e Italiano junto al tema. Las traducciones funcionan sin conexión. El progreso previo del navegador se conserva. Estadísticas opcionales mediante Supabase ya configurado; por defecto se comparten datos de juego con el nombre o apodo elegido, con exclusión desde el inicio; se conserva la preferencia anterior. Configura requireOptIn: true si necesitas aceptación expresa. No se envían correos. Puedes desactivar la casilla para no compartir nombres ni estadísticas.
