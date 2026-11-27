# A metodologia (o porquê de cada etapa)

Este estúdio nasceu produzindo séries de Reels com personagem e séries interativas. Cada regra abaixo existe porque algo deu errado sem ela.

## 1. O estúdio é permanente
- **Instalar uma vez, reutilizar sempre.** Cada produção nova é só uma pasta em `src/producoes/<id>/` mais o registro no `Root.tsx`. Kit, scripts e configuração são compartilhados.
- **Memória viva:**
  - `preferencias.md`: toda correção ou preferência da pessoa vira regra, no mesmo turno.
  - `historico.md`: o que foi produzido, com status criado → aprovado → publicado.
  - `studio/EVOLUCAO.md`: o que o estúdio ganhou ou aprendeu.
  - Tabela "já usado" na skill: conceitos, ganchos e transições já usados, para não repetir.
- **O kit cresce por episódio.** Componente, objeto ou transição nova que puder ser reutilizada vai para `src/kit/` e é documentada.

## 2. Roteiro antes de gastar
- **Fluxo:** ideia → roteiro completo (narração por fala + cenas + capa + custo estimado) → **aprovação da pessoa** → produção.
- **Duração:** a fala sintética fica em ≈ 3 palavras/s depois do ajuste de andamento. 60 s ≈ 180–200 palavras; 80 s ≈ 245.
- **Veracidade:** história fictícia é identificada como tal; não há clientes, números ou depoimentos inventados; nada de promessa absoluta.

## 3. A voz é escolha da pessoa
- O **Voice Studio** (`node studio/voz/servidor.mjs`) lista as vozes, gera amostras com estimativa de custo e as guarda em cache, para que ouvir de novo não custe nada.
- A voz aprovada vira um **perfil permanente** (`marca/vozes/perfis.json`) e todos os episódios da série a usam.
- `sincronizar.mjs <id> --voz` lê o perfil, mostra o custo e só gera com `--confirmar-custo`. `--alvo N` ajusta o andamento (0,85–1,25×) para o vídeo durar ≈ N s.

## 4. Tudo preso à palavra
- `sincronizacao.json` é a fonte da verdade:
  - falas (texto com `*destaque*` e `!alerta!`);
  - a cena de cada fala;
  - a transição de saída de cada cena.
- `sincronizar.mjs` gera `cues.json` (frames). Cada cena recebe `w('palavra')`, o frame local em que a palavra é dita. **Animações e efeitos sonoros são presos a palavras, nunca a segundos fixos**: se a narração mudar, tudo se reposiciona sozinho.
- **Os tempos reais das palavras vêm de transcrição local** (faster-whisper, offline e gratuita). Sem ela, a estimativa por sílabas chegou a errar 2 s.
  - O alinhador avisa quando menos de 90% das palavras casam.
  - Aliases "pra/para" e "pro/para" evitam falsos alertas.

## 5. Música original
`scripts/audio/synth.mjs` sintetiza bateria, baixo, pads, plucks e mais de 30 efeitos (boing, carimbo, cha-ching, grilos, sirene, typing…). Cada produção tem seu `trilha.mjs`, que lê `cues.json`. Isso garante:
- zero direito autoral;
- efeitos na palavra exata;
- música que abaixa sob a voz (voz ≈ 9 dB acima);
- uma versão sem narração para o CapCut.

## 6. Qualidade não é opcional
- `produzir.mjs` renderiza o vídeo, a versão sem narração e a capa, e roda o QA:
  - codec, fps, duração, pico e RMS;
  - frames pretos;
  - prancha com 1 frame por segundo **decodificado do MP4 final**;
  - frames-guia com a área segura;
  - gráfico de sincronia do áudio.
- **QA ✅ não é arte pronta.** Abrir a prancha, os guias e a capa, procurar texto cortado, sobreposição, vazio, contraste ruim e quebra de linha feia. Corrigir e renderizar de novo.
- `previa.mjs` gera uma prancha de frames-chave em ≈ 1 min, sem renderizar o vídeo. Use para iterar no visual antes do render completo.

## 7. Personagens
- Rig vetorial em código, paramétrico e determinístico pelo frame: `expr` (rosto), `pose` (braços, misturáveis), `olhar`, piscar automático, `suor`, `pulo`, `inclinar`, `soCabeca`.
- **Traços-assinatura nunca mudam entre episódios.** A ficha `marca/personagens/<nome>.md` e a folha de modelo PNG são a referência. Gags temporárias (ex.: uma barba que cresce) entram como prop opcional, sem alterar a aparência fixa.
- Penteados altos (coque, chapéu) pedem viewBox ampliado (ex.: `0 -90 600 910`) para não cortar no close.

## 8. Séries
- **Storytelling:** gancho em 3 s → escalada absurda → virada ("o problema não era X") → solução real da marca → piada final → CTA fixo da série.
- **Bordão de abertura rotativo:** um banco de frases na ficha, nunca repetindo a do episódio anterior.
- **Série interativa:** o episódio termina com 4 caminhos (A/B/C/D). A pessoa traz o resultado dos comentários, o próximo episódio abre com "vocês escolheram…" e a decisão fica registrada num placar.
