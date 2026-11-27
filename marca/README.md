# marca/

Coloque aqui, **antes** de pedir "crie meu estúdio":

- `logos/`: arquivos originais do logo (PNG com fundo transparente ou SVG). Ex.: `logo-para-fundo-escuro.png`, `simbolo.png`.
- `fontes/`: fontes da marca em `.woff2`, se a licença permitir uso em vídeo.

A skill `criar-estudio` cria o resto:
- `marca.md`: ficha da marca, a fonte da verdade.
- `personagens/<nome>.md` + `<nome>-ficha.png`: fichas e folhas de modelo dos personagens.
- `vozes/perfis.json`: a voz aprovada por você no Voice Studio.
- `questionario-respondido.md`: cópia das suas respostas.

`personagens/pessoa-ficha.png` é a folha de modelo do personagem **base** (`Pessoa.tsx`), que serve de ponto de partida para criar os seus.
