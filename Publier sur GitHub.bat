@echo off
chcp 65001 >nul
title Publier Fakepedia sur GitHub
cd /d "%~dp0"

where git >nul 2>nul
if errorlevel 1 (
    echo [ERREUR] Git n'est pas installe ou pas dans le PATH.
    pause
    exit /b 1
)

echo === Preparation des modifications ===
git add -A

git diff --cached --quiet
if errorlevel 1 (
    git commit -m "Mise a jour Fakepedia"
    if errorlevel 1 (
        echo [ERREUR] Impossible de creer le commit Git.
        pause
        exit /b 1
    )
) else (
    echo Aucune nouvelle modification locale a committer. Envoi vers GitHub...
)

echo.
echo === Envoi vers GitHub (origin main) ===
git push -u origin main
if errorlevel 1 (
    echo.
    echo [ERREUR] L'envoi vers GitHub a echoue.
    echo Verifie que :
    echo   1. Le depot "fakepedia" existe bien sur https://github.com/Xonitrex/fakepedia
    echo   2. Tu es bien connecte dans la fenetre GitHub qui s'est ouverte.
    pause
    exit /b 1
)

echo.
echo [SUCCES] Modifications envoyees sur GitHub !
echo Le site sera mis a jour sous ~30 secondes sur :
echo   https://xonitrex.github.io/fakepedia/
echo.
pause
