@echo off
rem Creates the "Feel Slicer" icon on this computer's desktop (run once on a new computer)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\make-shortcut.ps1"
pause
