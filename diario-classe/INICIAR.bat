@echo off
title Diário de Classe
echo Iniciando Diário de Classe...
echo.

:: Inicia o backend em nova janela
start "Backend - API" cmd /k "node backend\server.js"

:: Aguarda 2 segundos
timeout /t 2 /nobreak > nul

:: Inicia o frontend em nova janela
start "Frontend - Vite" cmd /k "cd frontend && node_modules\.bin\vite.cmd"

:: Aguarda o Vite iniciar
timeout /t 4 /nobreak > nul

:: Abre o navegador
start http://localhost:5173

echo Servidores iniciados!
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Feche as janelas "Backend" e "Frontend" para encerrar.
pause
