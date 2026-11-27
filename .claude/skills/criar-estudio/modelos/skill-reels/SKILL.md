---
name: {{SLUG}}-reels
description: Produz vídeos verticais de {{MARCA}} ({{PLATAFORMAS}}) com Remotion — {{TIPOS_DE_VIDEO}}. Roteiro aprovado → narração com a voz do perfil → legendas sincronizadas por transcrição → trilha original → render + QA + inspeção. Usar sempre que o pedido envolver vídeo, Reel, TikTok, Shorts, episódio{{GATILHOS_EXTRAS}} ou conteúdo em vídeo da {{MARCA}}.
---

# {{MARCA}} — estúdio de vídeo

**Entregar o vídeo renderizado e inspecionado.** Nunca só roteiro, código ou instruções.
Antes de tudo, leia `marca/marca.md` (verdades, tom e proibidos da marca) e `preferencias.md` (as regras de {{PESSOA}} prevalecem sobre esta skill).

## Quem decide o quê
- **Autonomia:** {{AUTONOMIA}}
- **Sempre com aprovação de {{PESSOA}}:**
  - roteiro antes de produzir;
  - custo de API antes de gerar;
  - voz (só no Voice Studio);
  - aparência de personagem novo.
- **Nunca:** publicar nas redes, inventar clientes, números, depoimentos ou resultados, usar música ou imagem de terceiros sem licença, ou expor dados pessoais (mascarar ou recriar prints).

## Objetivo e público
- **Objetivo:** {{OBJETIVO}}
- **Público:** {{PUBLICO}}
- **CTA padrão:** {{CTA}}
- **Como medir:** {{METRICAS}}

## Formato
- **Plataforma principal:** {{PLATAFORMA_PRINCIPAL}}
- **Formato:** {{LARGURA}}×{{ALTURA}} · {{FPS}} fps · H.264 · AAC · faststart.
- **Duração:** {{DURACAO}}
- **Área segura** (em `src/marca.json`): texto importante dentro de x ∈ [{{SAFE_LEFT}}, {{LARGURA}}−{{SAFE_RIGHT}}] e y ∈ [{{SAFE_TOP}}, {{ALTURA}}−{{SAFE_BOTTOM}}].
- **Capa:** {{CAPA}}

## Identidade
- **Cores** (tokens `C.*` do kit; veja `src/marca.json`): fundo {{COR_FUNDO}} · destaque {{COR_DESTAQUE}} · texto {{COR_TEXTO}}. O destaque é só para ênfase.
- **Fontes:** {{FONTES}}
- **Logo:** `public/{{LOGO}}`. Nunca redesenhar o logo.
- **Estilo visual:** {{ESTILO_VISUAL}}
- **Elementos-assinatura:** {{ASSINATURAS_VISUAIS}}
- **Nunca usar:** {{PROIBIDO_VISUAL}}

## Conteúdo
- **Tipos de vídeo:** {{TIPOS_DE_VIDEO}}
- **Estrutura padrão do episódio:** {{ESTRUTURA_EPISODIO}}
- **Abertura:** {{ABERTURA}}
- **Encerramento:** {{ENCERRAMENTO}}
- **Tom de voz:** {{TOM}}. {{TRATAMENTO}}
- **Temas proibidos:** {{TEMAS_PROIBIDOS}}
- **Veracidade:** {{VERACIDADE}}
- **Personagens:** {{PERSONAGENS}} (fichas em `marca/personagens/`; rigs em `studio/video/src/kit/personagens/`; **não redesenhar**).
- **Banco de ideias:** `planejamento/ideias.md`.

## Voz, música e legendas
- **Narração:** {{NARRACAO}}
  - Perfil `{{PERFIL_VOZ}}` em `marca/vozes/perfis.json`; quem escolhe é {{PESSOA}}, no Voice Studio (`node studio/voz/servidor.mjs`).
  - Gemini TTS é pago: `sincronizar.mjs <id> --voz --alvo <s>` mostra a estimativa; gerar só com `--confirmar-custo` depois do "ok".
- **Ritmo:** {{RITMO}}
- **Trilha:** original, via `scripts/audio/synth.mjs` + `src/producoes/<id>/trilha.mjs`. Estilo: {{MUSICA}}. Efeitos: {{SFX}}. Identidade sonora: {{IDENTIDADE_SONORA}}
- **Legendas:** {{LEGENDAS}}
  - Sincronizadas por transcrição local: a sincronização deve imprimir "transcrição: N/M palavras com tempo real".
  - Abaixo de 90%, conferir antes de entregar.

## Processo (não pular etapas)
1. **Briefing:** ler `marca/marca.md`, `preferencias.md`, o `historico.md` e a tabela "já usado" (`references/direcao-motion.md`), para não repetir conceito, gancho ou transições.
2. **Roteiro** em `reels/<pasta>/roteiro.md`:
   - narração por fala (≈ 3 palavras/s depois do ajuste de andamento);
   - cenas com a ação visual de cada uma;
   - capa e custo estimado.
   - **Mostrar e esperar aprovação.**
3. **Sincronia:**
   - Criar `studio/video/src/producoes/<id>/sincronizacao.json`: falas com `*destaque*`/`!alerta!`, a cena de cada fala e a `transicaoSaida` de cada cena.
   - Narrar: `node studio/video/scripts/sincronizar.mjs <id> --voz --alvo <s>` (mostrar o custo e depois `--confirmar-custo`), ou `--audio arquivo` (voz própria/CapCut), ou `--manual` (sem voz).
4. **Composição:**
   - Copiar `src/producoes/exemplo/` (Reel.tsx, cenas.tsx, Capa.tsx, trilha.mjs) e registrar `Reel-<id>` e `Capa-<id>` no `Root.tsx`.
   - Cada cena usa `w('palavra')`: animações e efeitos presos à fala. Frame 0 já em movimento: o gancho prende em 3 s.
5. **Prévia:** `npx tsc --noEmit` e depois `node studio/video/scripts/previa.mjs <id>` (≈ 1 min). Abrir a prancha e corrigir o layout.
6. **Render:** `node studio/video/scripts/produzir.mjs <id>` (≈ 3–5 min por minuto de vídeo).
7. **Inspeção obrigatória:**
   - `qa/relatorio.md` todo ✅;
   - `qa/prancha-1fps.png`;
   - `qa/guias/`;
   - `capa.png`.
   - Corrigir e renderizar de novo até ficar bom.
8. **Entrega** em `reels/<pasta>/`: `reel.mp4`, `reel-sem-narracao.mp4`, `capa.png`, `legenda.txt` ({{LEGENDA_POST}}), `roteiro.md`, `storyboard.md`, `creditos.md`, `arquivos-fonte/` e `qa/`. {{ENTREGAS_EXTRAS}}
9. **Registrar:**
   - `historico.md` (status **criado**);
   - tabela "já usado";
   - `studio/EVOLUCAO.md`;
   - ficha do personagem (tabela de episódios);
   - `preferencias.md`, se houve correção.
   - {{GIT}}

## Referências
- `references/pipeline.md`: comandos, estrutura e QA.
- `references/licoes.md`: armadilhas já resolvidas; ler antes de criar transições, textos animados ou capas.
- `references/direcao-motion.md`: catálogo do kit e tabela "já usado".
