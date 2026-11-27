# Direção de motion e catálogo do kit

## Princípios
- **Frame 0 em movimento.** O gancho prende em até 3 s: uma pergunta, um contraste, um movimento ou um resultado.
- **Sem slides.** Cada cena tem uma *demonstração* (interface, objeto, personagem agindo, dado), não só texto.
- **Uma reação visual a cada 2–4 s:** pop, carimbo, zoom, troca de expressão.
- **Animação presa à palavra** (`w('palavra')`), nunca a segundos fixos.
- **Alternar transições** e não repetir o conceito do vídeo anterior (tabela abaixo).

## Catálogo do kit (`studio/video/src/kit/`)
| Peça | Uso |
|---|---|
| `KineticText`, `words`, `Decode`, `SectionTag` (Type.tsx) | Títulos animados palavra a palavra (`*palavra*` = destaque) |
| `Backdrop` | Fundo com grade, brilho e deriva |
| `LegendaPop`, `blocosDeLegenda` | Legenda dinâmica palavra a palavra (1 a 3 palavras por bloco) |
| `LogoReveal` | Vinheta com o logo original (ou o nome em texto, sem logo) |
| `UiBuild`, `FlowGraph`, `AiExtract`, `InfraOps`, `TaskStorm`, `Marquee` | Demonstrações de interface, fluxo, dados, infraestrutura |
| `humor.tsx`: `Pop`, `Adesivo`, `Carimbo`, `Raios`, `Luz`, `Velocidade`, `digitado`, `Bug`, `sp` | Linguagem de desenho animado e humor |
| `personagens/Pessoa.tsx` + `FichaPessoa.tsx` | Rig humano base (13 expressões, 10 poses) e folha de modelo |
| `personagens/Agente.tsx` | Robô/agente de IA (expressões ok, confiante, cifrao, pane, dormindo, duvida) |
| `personagens/objetos.tsx` | Janela, Toast, Celular, Planilha, Certificado, RoboIA, Estrelas, Moeda, Avatar, Calendario, Relogio, Lampada, Gabinete, Aspirador, Tomada, Ventilador, Caneca, Nota, Carro, Chave, Servidor, Icone, NotebookCostas |
| `transitions.tsx` + `transicoesHumor.tsx` | Transições (ver lista em pipeline.md) |
| `utilities.tsx`: `SafeGuide`, `Captions`, `MediaFrame` | Guias de área segura, legendas simples, moldura para vídeo/foto real |

## Já usado (atualizar a cada produção para não repetir)
| Produção | Conceito | Gancho | Transições | Técnicas-chave |
|---|---|---|---|---|
| exemplo | Boas-vindas ao estúdio | Título animado + robô | whip, celulas, flash | Lista de etapas em janela, LogoReveal |
