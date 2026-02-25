@echo off
title L'Ecrin - Serveur
cd /d "%~dp0"

echo Chemin du projet: %~dp0
echo %~dp0 | findstr /C:"&" >nul 2>nul && (
  echo.
  echo ATTENTION: Le chemin contient "&" - cela casse npm sous Windows.
  echo Renomme le dossier (ex. LeEcrin ou AA) et relance ce script.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo ERREUR: npm introuvable. Installe Node.js depuis https://nodejs.org
  echo Puis ferme et rouvre cette fenetre.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installation des dependances (premiere fois)...
  call npm install
  if errorlevel 1 (
    echo ERREUR lors de npm install.
    pause
    exit /b 1
  )
  echo.
)

echo Demarrage du serveur sur http://localhost:3000
echo NE FERME PAS CETTE FENETRE tant que tu utilises le site.
echo.
call npm run dev

pause
