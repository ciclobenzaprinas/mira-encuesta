# MIRA · Encuesta

App web (PWA) de la encuesta del estudio MIRA. Este repositorio contiene **solo el código**; las respuestas de los participantes nunca se guardan aquí.

- Las respuestas se guardan primero en el dispositivo (funciona sin señal) y se envían a Firebase Firestore cuando hay conexión.
- Las tablets solo pueden crear registros. Para leer, exportar o borrar datos hay que iniciar sesión como administrador en el panel (código local + cuenta de Firebase).
- Las reglas de seguridad de la base de datos están en `firestore.rules` y se pegan en Firebase → Firestore → Reglas.

## Encuestadores

Los usuarios habilitados están en la lista `USERS` de `index.html`. Cada uno guarda solo la huella SHA-256 de `mira|usuario-en-minúsculas|contraseña`, nunca la contraseña. Con `admin:1` el usuario también puede abrir el panel de administrador. Si nadie inicia sesión en el candado, la encuesta la responde el propio participante: se registra con modalidad `sin_encuestador` y el campo encuestador vacío.
