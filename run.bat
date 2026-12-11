@echo off
setlocal enabledelayedexpansion
title KosControl - Smart Boarding House Management

cd /d "%~dp0"

echo ==================================================
echo   KosControl - Smart Boarding House Management
echo ==================================================
echo.

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js tidak ditemukan di sistem Anda.
    echo Silakan instal Node.js versi LTS dari https://nodejs.org/
    pause
    exit /b 1
)

where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] NPM tidak ditemukan di sistem Anda.
    echo Pastikan instalasi Node.js Anda sudah menyertakan NPM.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [PERHATIAN] Dependency root belum terpasang.
    echo Jalankan perintah berikut di terminal:
    echo   npm run install:all
    echo.
    pause
    exit /b 1
)

if not exist "client\node_modules" (
    echo [PERHATIAN] Dependency client belum terpasang.
    echo Jalankan perintah berikut di terminal:
    echo   npm run install:all
    echo.
    pause
    exit /b 1
)

if not exist "server\node_modules" (
    echo [PERHATIAN] Dependency server belum terpasang.
    echo Jalankan perintah berikut di terminal:
    echo   npm run install:all
    echo.
    pause
    exit /b 1
)

if not exist ".env" (
    if not exist "server\.env" (
        echo [PERHATIAN] File .env belum ditemukan.
        echo Salin .env.example menjadi .env dan isi MONGODB_URI serta JWT_SECRET Anda.
        echo.
    )
)

echo Menjalankan Backend (http://localhost:5000) dan Frontend (http://localhost:5173)...
echo Tekan Ctrl+C untuk menghentikan kedua server.
echo.

call npm run dev
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Aplikasi berhenti dengan error (kode %errorlevel%).
    echo Periksa pesan error di atas atau pastikan port 5000 dan 5173 tidak sedang digunakan.
    pause
    exit /b %errorlevel%
)

endlocal
