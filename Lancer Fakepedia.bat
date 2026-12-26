@echo off
title Fakepedia - Encyclopedie Fakemon
cd /d "%~dp0app"
echo Lancement de Fakepedia sur http://localhost:5173 ...
start "" http://localhost:5173
npm run dev
pause
