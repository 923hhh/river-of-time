@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动《清明上河图 · 虹桥》三维场景...
start "qingming3d-server" cmd /k python -m http.server 8974 --bind 127.0.0.1
timeout /t 2 >nul
start "" "http://127.0.0.1:8974/"
