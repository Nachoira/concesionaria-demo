# Solución ETARGET: @types/react-dom@^18.3.12

## Causa del error
El error `ETARGET` ocurre porque la versión `@types/react-dom@^18.3.12` no existe en el registro de npm (la rama `18.3.x` no tiene publicada una versión `.12`). Esto sucede cuando `package.json` solicita esa versión explícitamente o cuando otra dependencia del árbol intenta resolverla.

## Pasos para resolverlo (en `C:\Users\Ignac\Desktop\proyecto-concesionaria\automotores-demo`)

1. **Revisar `package.json`**:
   - Abrir `package.json` y comprobar `dependencies` y `devDependencies`.
   - Cambiar `@types/react-dom` (y `@types/react` si tuviera una versión inexistente como `18.3.12`) a `^18.3.0`.

2. **Borrar `node_modules` y `package-lock.json` en PowerShell**:
   ```powershell
   Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
   ```

3. **Limpiar caché y reinstalar**:
   ```powershell
   npm cache clean --force
   npm install
   ```

4. **Si no figura en `package.json`**:
   - Ejecutar `npm why @types/react-dom` o `npm install --dry-run` dentro de `automotores-demo` para identificar qué paquete requiere esa versión y alinearlo con React 18.
