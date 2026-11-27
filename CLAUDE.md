# Estúdio de Reels com Claude (modelo)

Este repositório é um **modelo**: o motor de um estúdio de vídeo (Remotion + trilha sintetizada + voz Gemini TTS + legendas sincronizadas por transcrição + QA automático), ainda **sem marca**.

## Se o estúdio ainda não foi criado
Sinais: não existe nenhuma pasta `.claude/skills/*-reels/` e `studio/video/src/marca.json` ainda diz "Sua Marca".
- Se a pessoa pedir "crie meu estúdio", disser que terminou o questionário ou pedir um vídeo: **carregue a skill `criar-estudio`** e siga-a.
- Se o `QUESTIONARIO.md` estiver em branco: explique em 3 linhas como funciona e ofereça duas opções: ela responde o arquivo, ou vocês respondem juntos na conversa, bloco a bloco, enquanto você preenche o arquivo.
- Antes de qualquer coisa, confira o ambiente: `node studio/video/scripts/verificar-ambiente.mjs`. Rode `--reparar` só se aparecer ✗.

## Depois que o estúdio existir
A skill `criar-estudio` substitui este arquivo pelo CLAUDE.md da marca. A partir daí, quem trabalha é a skill `<marca>-reels`.

## Regras que valem desde já
- Responda em português do Brasil, salvo pedido contrário.
- Não invente nada sobre a empresa da pessoa.
- API paga (Gemini): mostre a estimativa e espere o "ok" antes de gerar.
- Voz e aparência de personagens são escolhas da pessoa.
- Nunca versione `studio/voz/.env`. Não instale nada global.

## Como este repositório funciona
```
QUESTIONARIO.md   o que a pessoa responde para criar o estúdio
marca/            (vazio até o questionário) logos/, fontes/, personagens/, vozes/
studio/video/     Remotion: src/kit (componentes, personagens, transições), src/producoes/<id>/, scripts/
studio/voz/       Voice Studio (Gemini TTS): node studio/voz/servidor.mjs → http://127.0.0.1:4747
reels/            entregas de cada vídeo
.claude/skills/criar-estudio/   skill de bootstrap (lê o questionário e gera tudo)
```
