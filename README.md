# ValerioFix Lotería Pro V179

Versión: **1.0.179**  
Build: **V179-DESPLIEGUE-INMUTABLE-ROLLBACK**

V179 conserva toda la funcionalidad acumulada de ventas, tickets, resultados, premios, monitoreo, dispositivos, APK, HTTPS, sesiones, concurrencia, recuperación, observabilidad, impresión y aceptación física.

## Novedad principal

Esta versión vincula la autorización de salida a producción con una **huella SHA256 del código activo**. Si un archivo crítico cambia después de la aprobación, el sistema puede detectar drift y la aprobación deja de representar exactamente el snapshot autorizado.

También endurece la verificación APK: un archivo `.apk` no se considera listo por su nombre ni por una firma JAR. Para Go-Live se exige `apksigner`, estructura APK y metadatos Android reales alineados a V179.

## Comandos

```powershell
npm install
npm run check
npm run test:v179
npm run release:validate
npm start
```

Abrir:

```text
http://localhost:3000
```

## Integridad y drift

```powershell
npm run deployment:fingerprint
npm run deployment:drift
```

Reportes:

- `DEPLOYMENT_FINGERPRINT_V179.json`
- `DEPLOYMENT_DRIFT_V179.json`
- `RELEASE_MANIFEST_V179.json`
- `APK_ARTIFACT_V179.json`
- `GO_LIVE_PREFLIGHT_V179.json`

## Despliegue final

```powershell
powershell -ExecutionPolicy Bypass -File ".\PREPARAR_DESPLIEGUE_V179.ps1"
```

El paquete de despliegue excluye la base viva y archivos `.env`.

## Rollback offline

Primero plan:

```powershell
powershell -ExecutionPolicy Bypass -File ".\ROLLBACK_OFFLINE_V179.ps1" -TargetZip "C:\ruta\release-anterior.zip" -ExpectedSha256 "HASH"
```

Aplicar:

```powershell
powershell -ExecutionPolicy Bypass -File ".\ROLLBACK_OFFLINE_V179.ps1" -TargetZip "C:\ruta\release-anterior.zip" -ExpectedSha256 "HASH" -Apply
```

El rollback preserva `database\db.json` y `.env`, crea backup del código actual y restaura automáticamente si `npm run check` falla.

## Estado

El proyecto permanece en **99% / 100%** hasta completar APK release real, pruebas físicas Sunmi y despliegue HTTPS definitivo.
