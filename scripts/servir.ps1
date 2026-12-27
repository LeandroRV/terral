# Servidor local para desenvolvimento, sem Node nem Python. Atende apenas localhost.
param([int]$Porta = 8123)

$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$tipos = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.webmanifest' = 'application/manifest+json'; '.json' = 'application/json'
}
$servidor = [System.Net.HttpListener]::new()
$servidor.Prefixes.Add("http://localhost:$Porta/")
$servidor.Start()
Write-Host "Terral em http://localhost:$Porta/ (Ctrl+C para parar)"
try {
  while ($servidor.IsListening) {
    $contexto = $servidor.GetContext()
    $resposta = $contexto.Response
    try {
      $relativo = [Uri]::UnescapeDataString($contexto.Request.Url.AbsolutePath).TrimStart('/')
      if ($relativo -eq '' -or $relativo.EndsWith('/')) { $relativo += 'index.html' }
      $arquivo = [IO.Path]::GetFullPath((Join-Path $raiz $relativo))
      $dentro = $arquivo.StartsWith($raiz + [IO.Path]::DirectorySeparatorChar)
      $tipo = $tipos[[IO.Path]::GetExtension($arquivo)]
      if ($dentro -and $tipo -and (Test-Path -LiteralPath $arquivo -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($arquivo)
        $resposta.ContentType = $tipo
        $resposta.Headers['Cache-Control'] = 'no-store'
        $resposta.ContentLength64 = $bytes.Length
        $resposta.OutputStream.Write($bytes, 0, $bytes.Length)
      } else { $resposta.StatusCode = 404 }
    } catch { Write-Warning $_ } finally { try { $resposta.Close() } catch { } }
  }
} finally { $servidor.Close() }
