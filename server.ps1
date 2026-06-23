$port = 8000
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Listening on http://localhost:$port/"
try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        try {
            $request = $context.Request
            $response = $context.Response
            
            $urlPath = $request.Url.LocalPath
            if ($urlPath -eq "/") { $urlPath = "/index.html" }
            
            # Replace forward slashes and URL decoding
            $cleanPath = [uri]::UnescapeDataString($urlPath).Replace("/", "\")
            $filePath = Join-Path (Get-Location) $cleanPath
            
            if (Test-Path $filePath -PathType Leaf) {
                $content = [System.IO.File]::ReadAllBytes($filePath)
                $response.ContentLength64 = $content.Length
                
                # Content Type
                if ($filePath.EndsWith(".html")) {
                    $response.ContentType = "text/html; charset=utf-8"
                } elseif ($filePath.EndsWith(".css")) {
                    $response.ContentType = "text/css; charset=utf-8"
                } elseif ($filePath.EndsWith(".js")) {
                    $response.ContentType = "application/javascript; charset=utf-8"
                } elseif ($filePath.EndsWith(".png")) {
                    $response.ContentType = "image/png"
                } elseif ($filePath.EndsWith(".jpg") -or $filePath.EndsWith(".jpeg")) {
                    $response.ContentType = "image/jpeg"
                } elseif ($filePath.EndsWith(".mp3")) {
                    $response.ContentType = "audio/mpeg"
                }
                
                $response.OutputStream.Write($content, 0, $content.Length)
            } else {
                $response.StatusCode = 404
                $buf = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: " + $filePath)
                $response.ContentLength64 = $buf.Length
                $response.OutputStream.Write($buf, 0, $buf.Length)
            }
            $response.Close()
        } catch {
            Write-Host "Error handling request: $_"
            try { $context.Response.Close() } catch {}
        }
    }
} catch {
    Write-Host "Global server error: $_"
} finally {
    $listener.Stop()
    Write-Host "Listener stopped."
}
