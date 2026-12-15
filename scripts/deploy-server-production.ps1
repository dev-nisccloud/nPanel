# Deploy the production API to Cloud Run without GitHub Actions.
# Builds apps/server/Dockerfile from the working tree, then updates
# npanel-server-production with the new image only.
#
# Does not run migrations. Does not set or clear Cloud Run env vars.
# Does not change the active gcloud project.
#
# Usage (from the repo root):
#   powershell -ExecutionPolicy Bypass -File .\scripts\deploy-server-production.ps1
#   powershell -ExecutionPolicy Bypass -File .\scripts\deploy-server-production.ps1 -SkipSetup
#   powershell -ExecutionPolicy Bypass -File .\scripts\deploy-server-production.ps1 -SkipSetup -IncludeWeb

param(
  [switch]$SkipSetup,
  [switch]$IncludeWeb
)

$ErrorActionPreference = "Stop"

$PROJECT_ID = "nisc-npanel"
$REGION = "us-east1"
$SERVICE = "npanel-server-production"
$IMAGE_REPO = "us-east1-docker.pkg.dev/nisc-npanel/nisccloud-npanel/npanel-server-production"

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$Tag = "manual-login-ip-" + (Get-Date -Format "yyyyMMdd-HHmmss")
$Image = "${IMAGE_REPO}:${Tag}"

Write-Host "==> Project: $PROJECT_ID"
Write-Host "==> Region:  $REGION"
Write-Host "==> Service: $SERVICE"
Write-Host "==> Image:   $Image"

$PreviousRevision = (gcloud run services describe $SERVICE `
  --project $PROJECT_ID `
  --region $REGION `
  --format "value(status.traffic[0].revisionName)").Trim()
if (-not $PreviousRevision) { throw "Could not read the current production revision." }
Write-Host "==> Current revision (rollback target): $PreviousRevision"

if ($SkipSetup) {
  Write-Host "==> Skipping Cloud Build IAM (already set up)"
} else {
Write-Host "==> Ensuring Cloud Build IAM (safe if already granted)..."
$ProjectNumber = (gcloud projects describe $PROJECT_ID --format="value(projectNumber)").Trim()
if (-not $ProjectNumber) { throw "Could not resolve the project number for $PROJECT_ID" }
$ComputeSa = "${ProjectNumber}-compute@developer.gserviceaccount.com"
$CloudBuildSa = "${ProjectNumber}@cloudbuild.gserviceaccount.com"
$StagingBucket = "gs://${PROJECT_ID}_cloudbuild"

function Invoke-GcloudQuiet([string[]]$GcloudArgs) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  & gcloud @GcloudArgs 2>&1 | Out-Null
  $code = $LASTEXITCODE
  $ErrorActionPreference = $prev
  return $code
}

foreach ($sa in @($ComputeSa, $CloudBuildSa)) {
  foreach ($role in @(
    "roles/cloudbuild.builds.builder",
    "roles/storage.objectAdmin",
    "roles/artifactregistry.writer"
  )) {
    $null = Invoke-GcloudQuiet @(
      "projects", "add-iam-policy-binding", $PROJECT_ID,
      "--member=serviceAccount:$sa",
      "--role=$role",
      "--condition=None",
      "--quiet"
    )
  }
}

$prev = $ErrorActionPreference
$ErrorActionPreference = "Continue"
gcloud storage buckets describe $StagingBucket --project $PROJECT_ID 2>&1 | Out-Null
$bucketExists = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = $prev
if (-not $bucketExists) {
  Write-Host "==> Creating staging bucket $StagingBucket"
  $createCode = Invoke-GcloudQuiet @(
    "storage", "buckets", "create", $StagingBucket,
    "--project=$PROJECT_ID",
    "--location=US",
    "--uniform-bucket-level-access"
  )
  if ($createCode -ne 0) { throw "Failed to create staging bucket $StagingBucket (exit $createCode)." }
}

foreach ($sa in @($ComputeSa, $CloudBuildSa)) {
  $null = Invoke-GcloudQuiet @(
    "storage", "buckets", "add-iam-policy-binding", $StagingBucket,
    "--member=serviceAccount:$sa",
    "--role=roles/storage.objectAdmin",
    "--project=$PROJECT_ID"
  )
}
}

# gcloud on Windows crashes while walking Bun's node_modules junctions.
# Copy the source without those directories, then upload the copy.
$Stage = Join-Path $env:TEMP "npanel-cloudbuild-src"
if (Test-Path $Stage) { Remove-Item $Stage -Recurse -Force }
New-Item -ItemType Directory -Path $Stage | Out-Null
Write-Host "==> Staging source without node_modules"
& robocopy $Root $Stage /E /NFL /NDL /NJH /NJS /NC /NS /XD node_modules .git .turbo .cursor previous_codebase nul dist build .next coverage .react-router /XF .env
if ($LASTEXITCODE -ge 8) { throw "robocopy failed (exit $LASTEXITCODE)." }
Get-ChildItem -Path $Stage -Recurse -Force -File -Filter ".env*" -ErrorAction SilentlyContinue |
  Remove-Item -Force -ErrorAction SilentlyContinue
$utf8 = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText((Join-Path $Stage ".gcloudignore"), @"
node_modules/
.git/
**/.env
**/.env.*
.env
.env.*
packages/api/nul
**/nul
"@, $utf8)

$configPath = Join-Path $env:TEMP ("cloudbuild-" + [guid]::NewGuid().ToString() + ".yaml")
$utf8 = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($configPath, @"
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-f'
      - 'apps/server/Dockerfile'
      - '-t'
      - '$Image'
      - '.'
images:
  - '$Image'
timeout: 1800s
options:
  machineType: 'E2_HIGHCPU_8'
"@, $utf8)

try {
  Write-Host "==> Cloud Build: apps/server/Dockerfile -> $Image"
  gcloud builds submit --config $configPath --project $PROJECT_ID --quiet $Stage
  if ($LASTEXITCODE -ne 0) {
    throw "Cloud Build failed (exit $LASTEXITCODE). Production was not updated."
  }

  if ($IncludeWeb) {
    $WebService = "npanel-web-production"
    $WebImage = "us-east1-docker.pkg.dev/nisc-npanel/nisccloud-npanel/${WebService}:${Tag}"
    $webJson = gcloud run services describe $WebService --project $PROJECT_ID --region $REGION --format=json | ConvertFrom-Json
    $ViteServerUrl = (
      $webJson.spec.template.spec.containers[0].env |
        Where-Object { $_.name -eq "VITE_SERVER_URL" } |
        Select-Object -ExpandProperty value -First 1
    )
    if (-not $ViteServerUrl) {
      $ViteServerUrl = (gcloud run services describe $SERVICE --project $PROJECT_ID --region $REGION --format "value(status.url)").Trim()
    }
    if (-not $ViteServerUrl) { throw "Could not resolve VITE_SERVER_URL for the web build." }

    $siteLine = Get-Content (Join-Path $Root "apps\www.nisccloud.com\.env") |
      Where-Object { $_ -match '^\s*VITE_TURNSTILE_SITE_KEY\s*=' } |
      Select-Object -First 1
    $SiteKey = ""
    if ($siteLine) {
      $SiteKey = ($siteLine -replace '^\s*VITE_TURNSTILE_SITE_KEY\s*=\s*', '' -replace '^["'']|["'']$', '').Trim()
    }
    if (-not $SiteKey) { throw "VITE_TURNSTILE_SITE_KEY is missing from the website env file." }

    $webConfig = Join-Path $env:TEMP ("cloudbuild-web-" + [guid]::NewGuid().ToString() + ".yaml")
    [System.IO.File]::WriteAllText($webConfig, @"
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-f'
      - 'apps/web/Dockerfile'
      - '--build-arg'
      - 'VITE_SERVER_URL=$ViteServerUrl'
      - '--build-arg'
      - 'VITE_LANDING_PAGE_URL=https://www.nisccloud.com'
      - '--build-arg'
      - 'VITE_TURNSTILE_SITE_KEY=$SiteKey'
      - '--build-arg'
      - 'BETTER_AUTH_SECRET=build-time-placeholder-do-not-use-in-production'
      - '-t'
      - '$WebImage'
      - '.'
images:
  - '$WebImage'
timeout: 3600s
options:
  machineType: 'E2_HIGHCPU_32'
"@, $utf8)
    try {
      Write-Host "==> Cloud Build: apps/web/Dockerfile -> $WebImage"
      gcloud builds submit --config $webConfig --project $PROJECT_ID --quiet $Stage
      if ($LASTEXITCODE -ne 0) {
        throw "Web Cloud Build failed (exit $LASTEXITCODE). Production was not updated."
      }
    } finally {
      Remove-Item $webConfig -ErrorAction SilentlyContinue
    }
  }
} finally {
  Remove-Item $configPath -ErrorAction SilentlyContinue
  if (Test-Path $Stage) { Remove-Item $Stage -Recurse -Force -ErrorAction SilentlyContinue }
}

Write-Host "==> Deploying $SERVICE (image only; env vars stay as they are)..."
gcloud run deploy $SERVICE `
  --project $PROJECT_ID `
  --region $REGION `
  --image $Image `
  --allow-unauthenticated `
  --memory 4Gi `
  --cpu=2 `
  --cpu-boost `
  --concurrency 40 `
  --max-instances 10 `
  --min-instances 0 `
  --startup-probe=periodSeconds=10,timeoutSeconds=5,failureThreshold=24,tcpSocket.port=8080 `
  --quiet
if ($LASTEXITCODE -ne 0) {
  throw "Deploy failed (exit $LASTEXITCODE). Rollback revision: $PreviousRevision"
}

$ServerUrl = (gcloud run services describe $SERVICE `
  --project $PROJECT_ID `
  --region $REGION `
  --format "value(status.url)").Trim()

Write-Host "==> Waiting for $ServerUrl/api/health"
$ok = $false
for ($i = 1; $i -le 45; $i++) {
  try {
    $resp = Invoke-WebRequest -Uri "$ServerUrl/api/health" -UseBasicParsing -TimeoutSec 15
    if ($resp.StatusCode -eq 200) {
      Write-Host "==> Healthy ($i)"
      $ok = $true
      break
    }
  } catch {
    Write-Host "    attempt $i not ready yet"
  }
  Start-Sleep -Seconds 10
}
if (-not $ok) {
  throw "Health check timed out. Rollback: gcloud run services update-traffic $SERVICE --project $PROJECT_ID --region $REGION --to-revisions ${PreviousRevision}=100"
}

if ($IncludeWeb) {
  Write-Host "==> Deploying npanel-web-production (image only; env vars stay as they are)..."
  gcloud run deploy npanel-web-production `
    --project $PROJECT_ID `
    --region $REGION `
    --image $WebImage `
    --allow-unauthenticated `
    --min-instances=0 `
    --max-instances=10 `
    --quiet
  if ($LASTEXITCODE -ne 0) {
    throw "Web deploy failed (exit $LASTEXITCODE). The API image is $Image."
  }
  Write-Host "==> Live web image: $WebImage"
}

Write-Host "==> Live image: $Image"
Write-Host "==> Rollback revision: $PreviousRevision"
