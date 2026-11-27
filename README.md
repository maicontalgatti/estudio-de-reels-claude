# Estúdio de Reels com Claude

Um estúdio de vídeo completo para o **Claude Code**: você responde um questionário sobre a sua marca e o Claude monta uma skill que produz **Reels, TikToks e Shorts animados** do roteiro ao MP4 final, com voz, legendas sincronizadas, trilha original e controle de qualidade.

<p align="center">
  <img src="docs/exemplo-capa.png" width="260" alt="Capa do vídeo de exemplo" />
  &nbsp;
  <img src="docs/personagem-base.png" width="520" alt="Folha de modelo do personagem base" />
</p>

## Como funciona
```
QUESTIONARIO.md  →  "crie meu estúdio"  →  skill <sua-marca>-reels  →  vídeos prontos em reels/
 (você responde)     (Claude monta tudo)     (metodologia fixa)          (MP4 + capa + legenda + QA)
```
Cada vídeo segue o mesmo processo:
1. **Roteiro** aprovado por você, com o custo estimado antes de gastar qualquer centavo.
2. **Narração** com a voz que *você* escolheu ouvindo amostras no Voice Studio (Gemini TTS), ou com a sua própria voz e o áudio do CapCut.
3. **Legendas palavra a palavra**, sincronizadas por transcrição local (faster-whisper, offline e grátis). As animações e os efeitos sonoros ficam presos às palavras faladas.
4. **Trilha e efeitos 100% sintetizados** pelo próprio estúdio: sem direitos autorais.
5. **Render (Remotion) + QA automático**: codec, áudio, frames pretos, prancha de 1 frame por segundo, guias de área segura. Depois, o Claude **inspeciona as imagens** e corrige antes de entregar.
6. **Entrega:** `reel.mp4`, versão sem narração, `capa.png`, legenda do post, roteiro, storyboard, créditos e arquivos-fonte.

O estúdio também **aprende**: preferências, histórico, lições e uma tabela "já usado" para não repetir ideias e transições.

## O que vem pronto
- **Kit de motion** em React/Remotion: título animado, legendas dinâmicas, janelas e interfaces, gráficos, adesivos, carimbos, raios, 25+ transições (chicote, células de planilha, notificação, página virada, pane…).
- **Personagens em código:** um humano base com **13 expressões e 10 poses** (`Pessoa.tsx`), um robô-agente e mais de 25 objetos ilustrados. O Claude cria os seus a partir da base.
- **Voice Studio** local para ouvir, comparar e aprovar vozes, com cache e livro-caixa de custos.
- **Séries:** storytelling com personagem, bordão de abertura rotativo e **séries interativas** (o público vota A/B/C/D nos comentários).

## Requisitos
- [Claude Code](https://claude.com/claude-code)
- Node.js 20+, Python 3.10+ (para a transcrição) e Google Chrome
- Chave da API Gemini ([Google AI Studio](https://aistudio.google.com/apikey)), só se for usar voz sintética. Custa cerca de US$ 0,02 por minuto de narração; o estúdio sempre mostra a estimativa antes.
- Testado no **Windows 11**. Mac e Linux devem funcionar (os scripts detectam a plataforma), mas ainda não foram validados.

## Começando
```bash
git clone https://github.com/maicontalgatti/estudio-de-reels-claude.git
cd estudio-de-reels-claude

# 1) instala as dependências exatas (Remotion, navegador de render, playwright) — uma vez
node studio/video/scripts/verificar-ambiente.mjs --reparar

# 2) transcrição para as legendas (recomendado)
cd studio/video/vozes && python -m venv venv
venv/Scripts/python -m pip install faster-whisper soundfile     # Mac/Linux: venv/bin/python
cd ../../..

# 3) teste: renderiza o vídeo de exemplo (sem voz, sem API) em reels/exemplo/
node studio/video/scripts/produzir.mjs exemplo
```
Depois:
1. Coloque seus logos em `marca/logos/` e as fontes em `marca/fontes/`.
2. Responda o **[QUESTIONARIO.md](QUESTIONARIO.md)**. Pode ser direto no arquivo, ou pedindo ao Claude para responder com você.
3. Se for usar voz sintética, copie `studio/voz/.env.exemplo` para `studio/voz/.env` e cole a chave.
4. Abra o Claude Code na pasta e diga: **"crie meu estúdio"**.

A skill `criar-estudio` monta a sua skill de vídeo, a identidade (`studio/video/src/marca.json`), os personagens, as regras e a memória, e valida tudo renderizando o exemplo com a sua marca. Daí em diante, é só pedir: *"faz um Reel sobre…"*.

## Estrutura
```
QUESTIONARIO.md                 o que você responde
.claude/skills/criar-estudio/   skill de bootstrap + modelos + metodologia
marca/                          logos, fontes, ficha da marca, personagens, perfis de voz
studio/video/                   Remotion: src/kit, src/producoes/<id>/, scripts/ (produzir, sincronizar, previa, verificar)
studio/voz/                     Voice Studio (Gemini TTS) → node studio/voz/servidor.mjs
reels/                          entregas
```

## Tecnologias e licenças
- **Código deste repositório:** MIT (veja `LICENSE`).
- **[Remotion](https://www.remotion.dev/license):** gratuito para pessoas físicas e empresas com até 3 pessoas. Acima disso, exige a **Company License**. Confira antes de usar comercialmente.
- **Gemini TTS:** API paga do Google, sujeita aos termos do Gemini API.
- **faster-whisper:** MIT. Vozes locais opcionais: Piper (verifique o model card de cada voz) e Kokoro (Apache 2.0).
- **Fontes e logos** são seus: use apenas o que você tem licença para usar em vídeo.

## Créditos
Criado por [@maicontalgatti](https://github.com/maicontalgatti) a partir do estúdio de vídeo que ele usa no dia a dia, com Claude Code.
