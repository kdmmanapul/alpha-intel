param(
  [ValidateSet("staging", "production")]
  [string]$Profile = "production"
)

$ErrorActionPreference = "Stop"

function Test-Java21([string]$JavaHome) {
  if (-not $JavaHome) { return $false }
  $java = Join-Path $JavaHome "bin\java.exe"
  if (-not (Test-Path $java)) { return $false }
  $version = & cmd.exe /d /c "`"$java`" -version 2>&1" | Select-Object -First 1
  return $version -match 'version "21[\."]'
}

$javaHomes = @(
  $env:JAVA_HOME,
  "C:\Program Files\Android\Android Studio\jbr",
  (Get-ChildItem "C:\Program Files\Java\jdk-21*" -Directory -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending |
    Select-Object -First 1 -ExpandProperty FullName),
  (Get-ChildItem "C:\Program Files\Eclipse Adoptium\jdk-21*" -Directory -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending |
    Select-Object -First 1 -ExpandProperty FullName)
) | Where-Object { $_ }

$java21 = $javaHomes | Where-Object { Test-Java21 $_ } | Select-Object -First 1
if (-not $java21) {
  throw "JDK 21 was not found. Install JDK 21 or set JAVA_HOME to a JDK 21 directory."
}

$env:JAVA_HOME = $java21
$env:Path = "$(Join-Path $java21 'bin');$env:Path"

Push-Location (Join-Path $PSScriptRoot "..")
try {
  & node scripts/sync-native-profile.mjs $Profile
  if ($LASTEXITCODE -ne 0) { throw "Capacitor sync failed." }

  Push-Location "android"
  try {
    & .\gradlew.bat clean assembleDebug
    if ($LASTEXITCODE -ne 0) { throw "Android build failed." }
  } finally {
    Pop-Location
  }

  $apk = Join-Path (Get-Location) "android\app\build\outputs\apk\debug\app-debug.apk"
  if (-not (Test-Path $apk)) { throw "Android build completed without producing an APK." }

  $verifyDir = Join-Path $env:TEMP "alpha-intel-apk-verification"
  if (Test-Path $verifyDir) {
    Remove-Item -LiteralPath $verifyDir -Recurse -Force
  }
  New-Item -ItemType Directory -Path $verifyDir | Out-Null
  try {
    Push-Location $verifyDir
    try {
      & tar.exe -xf $apk assets/capacitor.plugins.json
      if ($LASTEXITCODE -ne 0) { throw "Unable to inspect the generated APK." }
      $plugins = Get-Content "assets\capacitor.plugins.json" -Raw
      if ($plugins -notmatch '"@capacitor/browser"') {
        throw "Generated APK does not contain the Capacitor Browser plugin."
      }
    } finally {
      Pop-Location
    }
  } finally {
    if (Test-Path $verifyDir) {
      Remove-Item -LiteralPath $verifyDir -Recurse -Force
    }
  }

  Write-Host "APK created: $apk"
  Write-Host "Verified: Capacitor Browser plugin is packaged."
} finally {
  Pop-Location
}
