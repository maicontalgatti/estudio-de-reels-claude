# Narração sintetizada LOCAL e gratuita (voz do Windows, pt-BR "Microsoft Maria").
# Gera <saida>.wav e <saida>.palavras.json com o tempo exato de cada palavra (para o componente <Captions>).
#
#   powershell -ExecutionPolicy Bypass -File studio/video/scripts/audio/narrar.ps1 -Texto "Olá" -Saida public/producoes/<slug>/narracao
#   Opções: -Velocidade -10..10 (padrão 1) · -Voz "Microsoft Maria Desktop"
#
# Tempos de palavra conferidos contra a forma de onda (gerar em 16 kHz: em 48 kHz o SAPI reporta posições ×3).
# Qualidade: robótica. Serve para rascunhos e testes de ritmo. Para a versão final, prefira a voz do
# própria pessoa dona da marca, gravada no celular, ou uma voz neural local gratuita (ex.: Piper), baixada só com autorização.
param(
  [Parameter(Mandatory = $true)][string]$Texto,
  [Parameter(Mandatory = $true)][string]$Saida,
  [int]$Velocidade = 1,
  [string]$Voz = "Microsoft Maria Desktop"
)
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$s.SelectVoice($Voz)
$s.Rate = $Velocidade
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$wav = "$Saida.wav"
$s.SetOutputToWaveFile($wav, $fmt)
$palavras = New-Object System.Collections.ArrayList
Register-ObjectEvent -InputObject $s -EventName SpeakProgress -SourceIdentifier fala | Out-Null
$s.Speak($Texto)
foreach ($e in (Get-Event -SourceIdentifier fala)) {
  $a = $e.SourceEventArgs
  [void]$palavras.Add([ordered]@{ texto = $a.Text; inicioMs = [int]$a.AudioPosition.TotalMilliseconds })
}
Unregister-Event -SourceIdentifier fala
Remove-Event -SourceIdentifier fala -ErrorAction SilentlyContinue
$s.SetOutputToNull()
$s.Dispose()
$palavras | Sort-Object { $_.inicioMs } | ConvertTo-Json | Out-File -Encoding utf8 "$Saida.palavras.json"
Write-Output "narração: $wav ($($palavras.Count) palavras)"
