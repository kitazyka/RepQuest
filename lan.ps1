$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$ips = @([System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() | Where-Object OperationalStatus -eq Up | ForEach-Object { $_.GetIPProperties().UnicastAddresses | ForEach-Object { $_.Address } } | Where-Object { $_.ToString() -match '^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)' })
if (!$ips.Count) { throw 'No LAN IPv4 connection' }
New-Item -ItemType Directory -Force .local | Out-Null
$rsa=[Security.Cryptography.RSA]::Create(2048)
$req=[Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=RepQuest Local',$rsa,[Security.Cryptography.HashAlgorithmName]::SHA256,[Security.Cryptography.RSASignaturePadding]::Pkcs1)
$san=[Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
foreach($ip in $ips){$san.AddIpAddress($ip)}
$req.CertificateExtensions.Add($san.Build())
$cert=$req.CreateSelfSigned([DateTimeOffset]::Now.AddMinutes(-5),[DateTimeOffset]::Now.AddDays(7))
[IO.File]::WriteAllBytes((Join-Path $PWD '.local/lan.pfx'),$cert.Export([Security.Cryptography.X509Certificates.X509ContentType]::Pfx,''))
$fingerprint=$cert.GetCertHashString([Security.Cryptography.HashAlgorithmName]::SHA256)
Set-Content -LiteralPath .local/fingerprint.txt -Value $fingerprint
Write-Host "Local TLS fingerprint (SHA256):" $fingerprint
node server.js --lan
