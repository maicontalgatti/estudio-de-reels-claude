# Lições já aprendidas (não repetir)

## Transições
- O `TransitionSeries` aplica a apresentação de saída **durante a cena inteira** (com progresso 0). **Toda transição precisa devolver a cena intacta fora da troca**: na saída com p = 0 e na entrada com p = 1. Quando essa regra foi esquecida, uma moldura vazou por uma cena e faixas de ruído atravessaram duas.
- Tela **100% preta** reprova o QA e parece defeito no feed. Para "apagões", use o fundo escuro da marca com um texto (ex.: "SEM ENERGIA").

## Texto
- `KineticText` destaca **uma palavra por par de asteriscos**: `o *resto.*` funciona, `*o resto.*` aparece com os asteriscos na tela.
- Emojis e glifos raros (≠, setas especiais) podem não existir na fonte e somem no render. Desenhe em SVG ou evite.
- Na capa, títulos longos estouram a borda: use `whiteSpace: 'nowrap'` com tamanho calibrado e confira a capa sempre. Acentos em caixa alta (Ã, É) precisam de `padding-top` extra dentro de faixas coloridas.
- Componentes de folha (calendário, crachá) têm campo curto: use números ou palavras curtas e coloque o texto longo no campo de título.

## Sincronia
- Com o roteiro como `initial_prompt`, o Whisper **pulou os primeiros 13 s** de uma narração. O `transcrever.py` usa só hotwords curtas (`vozes/hotwords.txt`) e `condition_on_previous_text=False`.
- Pausas curtíssimas entre dois silêncios ("estalos" de menos de 60 ms) não são fala; o alinhador já junta os dois silêncios.
- `w('c')` casa com a primeira palavra que começa com "c" (ex.: "Comenta"). Para letras soltas ou palavras repetidas, use `w('c', 2)`, isto é, a n-ésima ocorrência.
- O Whisper escreve "para" quando a fala diz "pra". O alinhador trata pra/para, pro/para e tá/está como equivalentes.

## Áudio e QA
- RMS alto por saturação: o pico é normalizado em −1,5 dBFS.
- O FFmpeg do compositor decodifica mp3, aac, m4a, opus, flac e wav. Para gravar .m4a, use `-f mp4`.
- Frame 0 vazio derruba a retenção: o gancho nasce montado e em movimento (*spawns* com `start` negativo).

## Personagens e SVG
- Use `useId` nos ids de clipPath de SVGs repetidos (vários personagens na mesma cena).
- Penteados altos saem cortados no close: amplie o viewBox do rig.
- Objetos na frente do rosto (notebook, celular) escondem a expressão: confira na prévia.

## Ferramentas
- Heredoc grande no Git Bash pode quebrar ("unexpected EOF"). Para criar arquivos de código, use a ferramenta de escrita de arquivos, não `cat <<EOF`.
- Editar JSON ou JS com `node -e` e regex escapada no shell é frágil: prefira um script `.cjs` temporário ou edições diretas.
