# Pipeline técnico

## Ambiente (instalado uma vez — não reinstalar)
- **Node 20+ e Remotion 4.0.547:** `@remotion/{cli,renderer,bundler,media,transitions,paths,shapes,noise,fonts,media-utils}`, React 19 e TypeScript 5.9, com versões exatas nos lockfiles.
- **Chrome Headless Shell:** baixado pelo Remotion. O FFmpeg e o FFprobe vêm no pacote `@remotion/compositor-*`, numa versão enxuta (sem `tile`, `select` nem `ebur128`). Por isso o QA decodifica o MP4 no Chrome do sistema.
- **Vozes e transcrição:** Python local em `studio/video/vozes/venv`, com `faster-whisper` (transcrição das legendas) e, opcionalmente, `piper-tts` e `kokoro-onnx` (vozes offline).
- **Licença Remotion:** gratuita para até 3 pessoas na empresa. Acima disso, é preciso a Company License.
- **Verificar:** `node studio/video/scripts/verificar-ambiente.mjs`. Rode com `--reparar` só se aparecer ✗.

## Comandos
```bash
cd studio/video
npx tsc --noEmit                                     # checar tipos
npx remotion studio                                  # pré-visualizar e editar ao vivo
node scripts/previa.mjs <id> [--cenas a,b] [--por-cena 3]   # prancha de frames-chave, sem render (≈ 1 min)
node scripts/produzir.mjs <id>                       # render + versão sem narração + capa + QA + arquivos-fonte
node scripts/sincronizar.mjs <id> --voz --alvo 60    # narra com o perfil de voz (mostra o custo; gera com --confirmar-custo)
node scripts/sincronizar.mjs <id> --audio voz.mp3    # importa narração externa (voz própria, CapCut) e realinha tudo
node scripts/sincronizar.mjs <id> --transcrever      # realinha palavra a palavra uma narração já existente
node scripts/sincronizar.mjs <id> --manual           # aplica tempos editados à mão / produção sem voz
npx remotion still Capa-<id> ../../reels/<pasta>/capa.png   # refazer só a capa
node ../voz/servidor.mjs                             # Voice Studio (http://127.0.0.1:4747)
```

## Estrutura de uma produção
```
src/producoes/<id>/sincronizacao.json  fonte da verdade: falas (texto, cena), cenas (transicaoSaida), tempos
src/producoes/<id>/cues.json           GERADO: frames de cada cena, palavras, transições
src/producoes/<id>/Reel.tsx            TransitionSeries + legendas + áudio (copiar do exemplo)
src/producoes/<id>/cenas.tsx           uma função por cena; recebe w('palavra') e d (duração)
src/producoes/<id>/Capa.tsx            still da capa
src/producoes/<id>/trilha.mjs          lê cues.json → Mix (synth.mjs) → trilha.wav + trilha-sem-narracao.wav
public/producoes/<slug>/               narracao.wav, trilha*.wav, transcrição (gerados)
```
- **Marcação nas falas:** `*palavra*` deixa a palavra na cor de destaque na legenda; `!palavra!` a deixa em vermelho de alerta. Marque uma palavra por par: `*dados* *certos*`, nunca `*dados certos*` nem uma marcação no meio da frase.
- **Transições disponíveis** (nome em `transicaoSaida`): corte, flash, whip, whipReverso, crt, glitch, push, celulas, ctrlv, succao, puxar, notificacao, carregando, calendario, relogio, barras, despertador, envelope, pane, energia, poeira, plugue, pagina, postit, embaralhar, zoom, blinds, iris. **Alternar; nunca a mesma em todos os cortes.**

## QA automático (`reels/<pasta>/qa/`)
- **`relatorio.md`:** codec, dimensões, fps, pix_fmt, AAC, duração, ausência de frames pretos, pico (≤ −0,5 dBFS), RMS (−22 a −12 dBFS) e cobertura do áudio.
- **`prancha-1fps.png`:** 1 frame por segundo do MP4 final.
- **`guias/`:** frames-chave com a área segura marcada em vermelho.
- **`sincronia-audio.png`:** envelope do áudio sobre as cenas, com os eventos sonoros.
- **`capa-guias.png`:** capa com o recorte do grid.

## Mixagem de referência
Voz ≈ 9 dB acima da música. Gains: música 0,16–0,18, efeitos 0,27, voz 1,25. A música abaixa sob as falas (`duckRanges`).
