# LIZLOTTERY R50 H1 R2 — PostgreSQL Render (instalación offline)

Esta revisión corrige el paquete R50 H1 original.

## Corrección principal

El `package-lock.json` original contenía direcciones internas de un entorno de construcción.
R2 usa únicamente `https://registry.npmjs.org/` y, para la instalación local, incluye
`pg` y todas sus dependencias dentro de `vendor/node_modules`.

Por eso el instalador local:

- no ejecuta `npm install`;
- no necesita descargar paquetes;
- prueba la conexión SSL;
- aplica las tres migraciones;
- verifica índices y restricciones;
- mantiene `VF_STORAGE=json`;
- no importa usuarios, tickets, ventas ni resultados;
- no guarda `DATABASE_URL` en archivos.

## Seguridad

Use una credencial nueva de Render. No reutilice una contraseña que haya sido compartida.
La URL se introduce de forma oculta y permanece solamente en memoria durante la ejecución.

## Estado de esta fase

PostgreSQL queda conectado en modo paralelo y el JSON continúa como almacenamiento activo.
La importación privada se realiza en una fase posterior, después de la prevalidación.
