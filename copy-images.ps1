# Copies the 4 uploaded scam-awareness illustrations into frontend\public\images\
$ErrorActionPreference = "Stop"
$Dest = Join-Path $PSScriptRoot "frontend\public\images"
New-Item -ItemType Directory -Force -Path $Dest | Out-Null

$SrcBase = "C:\Users\Kasha Charan\.gemini\antigravity\brain\3c76c45e-3452-4afa-b9f6-999095cc31c3\.user_uploaded"

Copy-Item "$SrcBase\media_1798803883307_5c0150f5.png" "$Dest\scam-police-video.png" -Force
Copy-Item "$SrcBase\media_1798803916364_7b54f43d.jpg" "$Dest\scam-password-call.jpg" -Force
Copy-Item "$SrcBase\media_1798803931954_f39bf763.png" "$Dest\scam-money-call.png" -Force
Copy-Item "$SrcBase\media_1798803946704_583d3714.png" "$Dest\scam-police-calling.png" -Force

Write-Host "Copied all 4 illustrations into $Dest" -ForegroundColor Green
Get-ChildItem $Dest
