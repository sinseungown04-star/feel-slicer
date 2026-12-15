@echo off
rem Builds "Feel Slicer.exe" in the main folder with the C# compiler that ships with Windows (.NET Framework 4).
cd /d "%~dp0"
if not exist FeelSlicer.ico powershell -NoProfile -ExecutionPolicy Bypass -File make-icon.ps1
"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /optimize ^
  /win32icon:FeelSlicer.ico /r:System.Windows.Forms.dll /r:System.Drawing.dll ^
  /out:"..\Feel Slicer.exe" FeelSlicer.cs
if errorlevel 1 (echo Build failed.) else (echo Built: "%~dp0..\Feel Slicer.exe")
