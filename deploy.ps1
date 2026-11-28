# 블록 수학 왕국 → GitHub Pages 배포 (무료, https 주소 생성)
# 실행: deploy.bat 더블클릭  (또는 PowerShell에서 .\deploy.ps1)
# 처음 한 번: 저장소를 만들고 Pages를 켬.  그다음부터: 고친 내용만 올림.
param([string]$Repo = "block-math")
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot

function Stop-WithMessage($msg) { Write-Host "`n  [실패] $msg" -ForegroundColor Red; exit 1 }

# 1) GitHub 로그인 확인
gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "GitHub 로그인이 필요해요. 브라우저 안내를 따라 주세요."
  gh auth login --web --git-protocol https
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage "GitHub 로그인 실패" }
}
$user = (gh api user --jq .login).Trim()
$id   = (gh api user --jq .id).Trim()

# 2) 폰에 새 버전이 확실히 들어가도록 캐시 버전 올리기
$ver = Get-Date -Format 'yyyyMMdd-HHmm'
$sw = [IO.File]::ReadAllText("$PSScriptRoot\sw.js")
$sw = $sw -replace "const VERSION = '[^']*';", "const VERSION = '$ver';"
[IO.File]::WriteAllText("$PSScriptRoot\sw.js", $sw, (New-Object Text.UTF8Encoding $false))

# 3) git 커밋 (이메일은 GitHub 비공개 주소 사용)
if (-not (Test-Path .git)) { git init -b main | Out-Null }
if (-not (git config user.name))  { git config user.name $user }
if (-not (git config user.email)) { git config user.email "$id+$user@users.noreply.github.com" }
git add -A
git commit -q -m "deploy $ver" *> $null

# 4) 저장소 만들기 / 올리기
if (-not (git remote)) {
  gh repo view "$user/$Repo" *> $null
  if ($LASTEXITCODE -ne 0) {
    gh repo create $Repo --public --source . --remote origin --description "Block Math Kingdom - math game for kids" | Out-Null
    if ($LASTEXITCODE -ne 0) { Stop-WithMessage "저장소를 만들지 못했어요" }
  } else {
    git remote add origin "https://github.com/$user/$Repo.git"
  }
}
git push -u origin main
if ($LASTEXITCODE -ne 0) { Stop-WithMessage "업로드(push) 실패" }

# 5) GitHub Pages 켜기 (처음 한 번)
gh api "repos/$user/$Repo/pages" *> $null
if ($LASTEXITCODE -ne 0) {
  gh api -X POST "repos/$user/$Repo/pages" -f "source[branch]=main" -f "source[path]=/" | Out-Null
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Pages를 켜지 못했어요. github.com 저장소 Settings → Pages에서 직접 켜 주세요." }
}

$url = "https://$user.github.io/$Repo/"
Write-Host ""
Write-Host "  배포 완료! (반영까지 1~2분 걸려요)" -ForegroundColor Green
Write-Host "  주소: $url" -ForegroundColor Cyan
Write-Host "  이 주소를 카톡 등으로 보내서 휴대폰/태블릿 크롬(아이폰은 사파리)에서 여세요."
