@echo off
cd /d "%~dp0"
echo Serving Bughaw Innovations at http://127.0.0.1:8765
echo Press Ctrl+C to stop.
python -m http.server 8765
pause
