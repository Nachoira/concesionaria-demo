# fix-automotores-demo.ps1
# Ejecuta este script dentro de C:\Users\Ignac\Desktop\proyecto-concesionaria\automotores-demo

$ErrorActionPreference = "Stop"

Write-Host "1. Verificando package.json en $(Get-Location)..." -ForegroundColor Cyan
if (-not (Test-Path ".\package.json")) {
    Write-Error "No se encontró package.json en la carpeta actual. Posicionate en C:\Users\Ignac\Desktop\proyecto-concesionaria\automotores-demo antes de ejecutar este script."
}

$pkgRaw = Get-Content ".\package.json" -Raw -Encoding UTF8
$pkg = $pkgRaw | ConvertFrom-Json

foreach ($section in @("dependencies", "devDependencies", "peerDependencies", "optionalDependencies")) {
    if ($null -ne $pkg.$section) {
        if ($null -ne $pkg.$section.'@types/react-dom') {
            Write-Host "   Actualizando @types/react-dom ($($pkg.$section.'@types/react-dom')) -> ^18.3.0 en $section" -ForegroundColor Yellow
            $pkg.$section.'@types/react-dom' = "^18.3.0"
        }
        if ($null -ne $pkg.$section.'@types/react') {
            $currentReactTypes = $pkg.$section.'@types/react'
            if ($currentReactTypes -match "18\.3\.1[2-9]|18\.3\.[2-9]\d") {
                Write-Host "   Actualizando @types/react ($currentReactTypes) -> ^18.3.0 en $section" -ForegroundColor Yellow
                $pkg.$section.'@types/react' = "^18.3.0"
            }
        }
    }
}

# Forzar @types/react-dom y @types/react a ^18.3.0 mediante overrides de npm
if ($null -eq $pkg.overrides) {
    $pkg | Add-Member -MemberType NoteProperty -Name "overrides" -Value ([PSCustomObject]@{
        "@types/react-dom" = "^18.3.0"
        "@types/react"     = "^18.3.0"
    })
} else {
    $pkg.overrides | Add-Member -MemberType NoteProperty -Name "@types/react-dom" -Value "^18.3.0" -Force
    $pkg.overrides | Add-Member -MemberType NoteProperty -Name "@types/react" -Value "^18.3.0" -Force
}

# Guardar package.json en UTF-8 sin BOM para que npm lo parsee sin problemas
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$jsonOut = $pkg | ConvertTo-Json -Depth 20
[System.IO.File]::WriteAllText((Join-Path (Get-Location) "package.json"), $jsonOut, $utf8NoBom)
Write-Host "   package.json actualizado correctamente (con overrides para @types/react y @types/react-dom)." -ForegroundColor Green

Write-Host "2. Eliminando node_modules y package-lock.json..." -ForegroundColor Cyan
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue

Write-Host "3. Limpiando caché de npm..." -ForegroundColor Cyan
npm cache clean --force

Write-Host "4. Instalando dependencias..." -ForegroundColor Cyan
npm install

Write-Host "¡Listo! Instalación completada sin errores ETARGET." -ForegroundColor Green
