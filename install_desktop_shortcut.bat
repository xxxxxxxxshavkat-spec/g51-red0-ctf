@echo off
title Install Hack The World Desktop Shortcut
echo [*] Desktopda yorliq (shortcut) yaratilmoqda...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$WshShell = New-Object -comObject WScript.Shell; $Desktop = [Environment]::GetFolderPath('Desktop'); $Shortcut = $WshShell.CreateShortcut(\"$Desktop\Hack The World CTF.lnk\"); $Shortcut.TargetPath = '%~dp0start.bat'; $Shortcut.WorkingDirectory = '%~dp0'; $Shortcut.Description = 'Hack The World CTF Platform'; $Shortcut.Save(); Write-Host '[+] Desktop yorlig‘i muvaffaqiyatli yaratildi!'"
pause
