---
name: criar-estudio
description: Monta o estúdio de vídeo da pessoa a partir do QUESTIONARIO.md respondido — gera a skill de vídeo da marca (<slug>-reels), a identidade (src/marca.json, fontes, logos), personagens, regras, memória (CLAUDE.md, preferencias.md, historico.md, EVOLUCAO.md), o banco de ideias e o perfil de voz, e valida tudo renderizando um vídeo de teste. Usar quando a pessoa pedir "crie meu estúdio", "configure o estúdio", "gere minha skill", "terminei o questionário" ou quando o QUESTIONARIO.md estiver respondido e ainda não existir skill *-reels.
---

# criar-estudio — do questionário ao estúdio pronto

Você vai transformar as respostas do `QUESTIONARIO.md` num estúdio de vídeo completo, com a **mesma metodologia e as mesmas tecnologias** deste repositório:
- **Motor:** Remotion 4 + React + TypeScript.
- **Trilha:** sintetizada (`synth.mjs`).
- **Voz:** Gemini TTS via Voice Studio, escolhida pela pessoa.
- **Legendas:** sincronizadas por transcrição local (faster-whisper).
- **Qualidade:** QA automático com inspeção visual obrigatória.

O que muda é tudo o que é da marca: identidade, objetivo, estilo, tom, personagens e regras.
Leia antes: `references/metodologia.md` (o "porquê" de cada etapa) e `modelos/` (os arquivos que você vai preencher).

## Regras desta skill
- **Não invente nada sobre a empresa.** Serviços, números, clientes e depoimentos só entram se estiverem no questionário. Na dúvida, marque como "a confirmar" e pergunte.
- **Pergunte pouco e bem.** Junte numa única rodada (AskUserQuestion, até 4 perguntas, com opções e uma recomendação) tudo o que for ⭐ e estiver em branco ou ambíguo. Para o resto, aplique o *(padrão)* do questionário e registre a suposição.
- **Escolhas de gosto são da pessoa:** voz, aparência do personagem e paleta final. Proponha, mostre (imagem ou amostra) e espere aprovação.
- **API paga:** antes de qualquer geração no Gemini, mostre a estimativa de custo e espere o "ok", salvo se a pessoa liberou outro limite na 9.3.
- **Não instale nada global** e não reinstale o que já existe; use `node studio/video/scripts/verificar-ambiente.mjs --reparar`.

## Passo a passo

### 0. Ambiente
```bash
node studio/video/scripts/verificar-ambiente.mjs           # ✗ = instalar (--reparar) · ○ = é você quem vai criar agora · – = opcional
node studio/video/scripts/verificar-ambiente.mjs --reparar # só se houver ✗
```
Se a pessoa vai usar voz sintética, confira `studio/voz/.env` (modelo em `.env.exemplo`). Nunca imprima a chave.

### 1. Ler e resumir
- Leia `QUESTIONARIO.md` inteiro.
- Escreva para a pessoa um **resumo de 10 linhas** do estúdio que você entendeu: marca, objetivo, plataforma, formato, estilo, tom, personagens, voz e regras de ouro.
- Na mesma mensagem, faça as perguntas que faltarem.
- Defina o **slug** da marca (minúsculas, sem acento, ex.: `doce-ana`). A skill de vídeo se chamará `<slug>-reels`.

### 2. Identidade → `studio/video/src/marca.json`
- **Cores:** preencha `cores`, mantendo os nomes semânticos.
  - Se a pessoa deu só 2 ou 3 cores, derive `fundo2`/`fundo3` (variações de luminosidade do fundo), `escuro`, `destaqueSuave` (destaque com 14% de opacidade), `muted`, `faint` e `line` (texto com 66%, 34% e 10%).
  - O texto precisa ter contraste ≥ 4,5:1 sobre o fundo.
- **Fontes:**
  - Copie os `.woff2` de `marca/fontes/` para `studio/video/public/fonts/` e liste-os em `fontes.arquivos` como `[família, arquivo, peso]`.
  - Defina `fontes.titulo` e `fontes.mono`.
  - Confira a licença: sem licença comercial, proponha uma fonte livre (OFL) parecida.
- **Logos:** copie para `studio/video/public/logos/` e preencha `logos.principal` (versão para o fundo dos vídeos) e `logos.simbolo`.
- **Formato e área segura** pela plataforma principal (4.1/4.2). Valores de referência: o do Instagram foi validado em produção; os demais são aproximados, então confira a interface atual de cada app e ajuste:

  | Plataforma | Formato | Área segura (top/bottom/left/right, em px) | Recorte da capa no perfil |
  |---|---|---|---|
  | Instagram Reels | 1080×1920 | 250 / 420 / 72 / 150 | y 240–1680 (3:4) |
  | TikTok | 1080×1920 | 160 / 480 / 60 / 160 | centro 1080×1440 |
  | YouTube Shorts | 1080×1920 | 200 / 400 / 60 / 160 | — |
  | Horizontal 16:9 | 1920×1080 | 60 / 120 / 96 / 96 | — |

  Em multiplataforma, use a mais restritiva.
- **Demais campos:** preencha `nome`, `site` e `assinatura` (6.5).

### 3. Ficha da marca → `marca/marca.md` (a partir de `modelos/ficha-marca.md`)
- Inclua tudo que o Claude precisa para escrever sem errar:
  - o que a empresa faz de verdade (2.2);
  - o que é protótipo (2.3);
  - público (2.4) e diferenciais (2.5);
  - proibidos (2.6), regras legais (2.7) e provas autorizadas (2.8);
  - tom (8.1, 8.2), CTA (3.2), hashtags (11.4), assinatura e elementos-assinatura (5.6, 5.7).
- Essa ficha é a "fonte da verdade" da marca. A skill de vídeo manda lê-la sempre.

### 4. Personagens (se 6.1 ou 7.x pedirem)
- Para cada personagem:
  1. Duplique `studio/video/src/kit/personagens/Pessoa.tsx` → `<Nome>.tsx`.
  2. Troque a paleta, o desenho do cabelo e acrescente os **traços-assinatura** (7.3).
  3. Mantenha o motor intacto: `expr`, `pose`, `poseDe`/`mistura`, `olhar`, piscar e o viewBox. Se o penteado subir além do topo, amplie o viewBox, como na seção "Personagens" da metodologia.
- Para mascote ou robô, use `Agente.tsx` como referência de rig simples.
- Gere a folha de modelo:
  1. Duplique `FichaPessoa.tsx`.
  2. Registre `<Still id="Ficha-<nome>">` no `Root.tsx`.
  3. Rode `npx remotion still Ficha-<nome> ../../marca/personagens/<nome>-ficha.png`.
  4. **Abra a imagem, inspecione e mostre à pessoa para aprovar.**
- Escreva `marca/personagens/<nome>.md` a partir de `modelos/ficha-personagem.md`: aparência, personalidade, bordões, limites, expressões e poses disponíveis, e a tabela de episódios.
- Exporte os componentes novos em `kit/personagens/index.ts`.

### 5. Voz
- **Sem narração (9.1):** registre isso na skill e pule este passo.
- **Voz sintética:**
  - Defina o escopo de perfil, por exemplo `serie-principal` para a série e `estudio` para o resto. O escopo `serie-principal` já existe na interface: renomeie-o em `studio/voz/ui/index.html` para o nome da série, se quiser.
  - Crie em `studio/voz/direcao.mjs` um preset com o perfil pedido (9.2, 9.4).
  - Coloque o primeiro parágrafo de um roteiro real em `studio/voz/catalogo.json` → `texto`.
  - Peça à pessoa para abrir `node studio/voz/servidor.mjs` (http://127.0.0.1:4747), ouvir, comparar e **definir o padrão**. O perfil vai para `marca/vozes/perfis.json`.
  - **Nunca escolha a voz por ela.**
- **Voz própria ou CapCut:** documente o fluxo `sincronizar.mjs <id> --audio arquivo.mp3`.
- Em qualquer caso, escreva os nomes próprios em `studio/video/vozes/hotwords.txt`, para a transcrição grafá-los certo.
- Escreva as pronúncias (9.5) em `studio/video/vozes/vozes.json` → `pronuncia`, se for usar voz local.

### 6. A skill de vídeo → `.claude/skills/<slug>-reels/`
- Copie `modelos/skill-reels/` inteiro e preencha **todos** os `{{CAMPOS}}` com as respostas (não pode sobrar nenhum: confira com `grep -r "{{" .claude/skills/<slug>-reels`).
- O processo, o padrão técnico e o QA do modelo **não mudam**, porque são a metodologia. O que muda:
  - identidade;
  - formatos e durações;
  - estrutura dos episódios;
  - tom e regras de veracidade;
  - voz e trilha;
  - entregáveis;
  - nível de autonomia (1.4).
- O `description` do frontmatter deve citar a marca e os gatilhos ("vídeo", "Reel", "TikTok", "episódio", nome da série…), para a skill disparar sozinha.

### 7. Memória do estúdio
- `CLAUDE.md` na raiz, a partir de `modelos/CLAUDE.md`: substitui o CLAUDE.md de bootstrap e preserva a seção "Como este repositório funciona".
- A partir de `modelos/memoria.md`:
  - `preferencias.md`, já com as escolhas do questionário registradas com data;
  - `historico.md` vazio, com o cabeçalho de status;
  - `studio/EVOLUCAO.md`;
  - `planejamento/ideias.md`, com as ideias da 6.6, cada uma com gancho e tema.
- Copie `QUESTIONARIO.md` para `marca/questionario-respondido.md` como registro, e não apague o original.

### 8. Validar (obrigatório)
1. `cd studio/video && npx tsc --noEmit`.
2. `node studio/video/scripts/sincronizar.mjs exemplo --manual && node studio/video/scripts/produzir.mjs exemplo`. O exemplo agora sai com as cores, fontes e logo da marca.
3. Abra `reels/exemplo/qa/prancha-1fps.png` e `reels/exemplo/capa.png` e **olhe de verdade**: fontes carregadas, contraste, logo, área segura.
4. Rode `node studio/video/scripts/verificar-ambiente.mjs`. Deve terminar sem ✗ e sem ○.

### 9. Fechar
- Mostre à pessoa: o resumo do estúdio, onde está cada coisa, a ficha do personagem e a capa do teste.
- Proponha **3 ideias de primeiro vídeo**, com gancho, tema e CTA, para ela escolher.
- Se 13.3 pediu Git: faça o commit (o `.env` já está no `.gitignore`; confira com `git status` antes).
- A partir daqui, quem trabalha é a skill `<slug>-reels`.
