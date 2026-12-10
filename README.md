# Paquete Completo de Reparación — `automotores-demo` (Error `ETARGET`)

Este `.zip` incluye el script automatizado para corregir el error `ETARGET` (`@types/react-dom@^18.3.12`) en `C:\Users\Ignac\Desktop\proyecto-concesionaria\automotores-demo`, tanto si la versión está en tu `package.json` como si la pide una subdependencia.

## Archivos incluidos
- **`fix-automotores-demo.ps1`**: Script de PowerShell que:
  1. Reemplaza `@types/react-dom` y `@types/react` por `^18.3.0` en `package.json`.
  2. Agrega `"overrides"` en `package.json` para forzar `^18.3.0` en todo el árbol de dependencias.
  3. Borra `node_modules` y `package-lock.json`.
  4. Ejecuta `npm cache clean --force`.
  5. Ejecuta `npm install`.
- **`.npmrc`**: Configuración limpia de npm.

## Ejecución (copiar y pegar en PowerShell)

```powershell
cd C:\Users\Ignac\Desktop\proyecto-concesionaria\automotores-demo
Expand-Archive -Path "$env:USERPROFILE\Downloads\automotores-demo-fix-completo.zip" -DestinationPath . -Force
powershell -ExecutionPolicy Bypass -File .\fix-automotores-demo.ps1
```
