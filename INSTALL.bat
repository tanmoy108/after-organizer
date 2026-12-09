@echo off
for %%v in (9 10 11 12) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
set "DEST=%APPDATA%\Adobe\CEP\extensions\AfterOrganizer"
if not exist "%DEST%\CSXS" mkdir "%DEST%\CSXS"
copy /Y "%~dp0index.html" "%DEST%\" >nul
copy /Y "%~dp0host.jsx" "%DEST%\" >nul
copy /Y "%~dp0version.json" "%DEST%\" >nul
copy /Y "%~dp0CSXS\manifest.xml" "%DEST%\CSXS\" >nul
echo After Organizer installed. Restart After Effects, then Window ^> Extensions ^> After Organizer.
pause
