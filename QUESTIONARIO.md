# Questionário do estúdio

Responda neste arquivo, embaixo de cada pergunta, na linha **Resposta:**. Pode escrever à vontade, em tópicos ou em texto corrido.
Depois abra o Claude Code na pasta do repositório e peça: **"crie meu estúdio"**. A skill `criar-estudio` lê estas respostas, pergunta só o que faltar e monta a sua skill de vídeo, a identidade visual, as regras e a memória do estúdio.

**Como responder:**
- Perguntas com ⭐ são essenciais. Sem elas, o Claude vai parar para perguntar.
- As demais têm um padrão sensato. Se deixar em branco, vale o padrão indicado em *(padrão: …)*.
- "Não sei" é uma resposta válida: o Claude propõe opções e você escolhe.
- Nas listas de opções, marque com `[x]`. Pode marcar mais de uma quando fizer sentido.
- Os exemplos em *itálico* são só ilustrativos. Não precisa copiar.

---

## 1. Você e o projeto

**1.1 ⭐ Quem vai usar o estúdio e como prefere ser chamado?**
*Ex.: "Ana, dona da confeitaria; me chame de Ana".*
Resposta:

**1.2 ⭐ O que você quer que esse estúdio produza, numa frase?**
*Ex.: "Reels semanais com uma personagem confeiteira que ensina truques e mostra os bastidores da loja".*
Resposta:

**1.3 Em qual idioma o Claude deve conversar com você e escrever os roteiros?** *(padrão: português do Brasil)*
Resposta:

**1.4 Quanto o Claude pode decidir sozinho?**
- [ ] Pouco: quero aprovar roteiro, voz, capa e cada etapa
- [ ] Médio: aprovo roteiro e custos, o resto ele decide e me mostra pronto *(padrão)*
- [ ] Muito: só me avisa no final
Resposta / observações:

---

## 2. A empresa ou a marca

**2.1 ⭐ Nome da empresa ou marca, site e perfis (Instagram, TikTok, YouTube…)**
Resposta:

**2.2 ⭐ O que a empresa faz? Liste os produtos e serviços que ela oferece DE VERDADE hoje.**
*O Claude só vai mencionar o que estiver aqui. Coisas em teste ou planejadas, liste separado na 2.3.*
Resposta:

**2.3 O que ainda está em teste, é protótipo ou vai ser lançado e NÃO pode ser vendido como pronto?**
Resposta:

**2.4 ⭐ Quem é o cliente ideal? Idade, profissão, região, dores e desejos.**
Resposta:

**2.5 Por que alguém escolheria vocês e não o concorrente?** (diferenciais reais, sem exagero)
Resposta:

**2.6 Quais palavras, promessas ou temas são PROIBIDOS?**
*Ex.: "garantido", "o melhor do Brasil", preços, nomes de clientes, política, religião, termos técnicos de saúde.*
Resposta:

**2.7 Seu setor tem regras legais ou de conselho profissional?** (saúde, advocacia, finanças, alimentos, publicidade infantil…)
Resposta:

**2.8 Existem números, clientes, depoimentos ou resultados REAIS e autorizados que podem aparecer?**
*Se não houver, tudo nos vídeos será claramente fictício ou genérico.* *(padrão: nenhum; nada de inventar)*
Resposta:

**2.9 Concorrentes ou marcas de referência: o que você admira e o que NÃO quer parecer?**
Resposta:

---

## 3. Objetivo dos vídeos

**3.1 ⭐ Qual o objetivo principal?** (marque até 2)
- [ ] Vender / gerar contatos
- [ ] Ensinar / educar o público
- [ ] Fazer a marca ser lembrada (entretenimento, humor)
- [ ] Engajamento e comunidade (comentários, votações, séries)
- [ ] Atrair talentos / contratar
- [ ] Outro:
Resposta / observações:

**3.2 O que a pessoa deve fazer depois de assistir?** (CTA)
*Ex.: "chamar no WhatsApp", "comentar", "salvar", "compartilhar com um amigo", "visitar o site".*
Resposta:

**3.3 Como você vai medir se está funcionando?** (seguidores, comentários, vendas, visualizações, salvamentos…)
Resposta:

---

## 4. Plataformas e formato

**4.1 ⭐ Onde os vídeos serão publicados?**
- [ ] Instagram Reels
- [ ] TikTok
- [ ] YouTube Shorts
- [ ] YouTube (horizontal)
- [ ] LinkedIn
- [ ] Stories
- [ ] Outro:
Resposta / observações:

**4.2 Formato** *(padrão: vertical 1080×1920, 9:16, 30 fps)*
- [ ] Vertical 9:16
- [ ] Quadrado 1:1
- [ ] Horizontal 16:9
- [ ] Mais de um (diga qual é o principal):
Resposta:

**4.3 ⭐ Duração ideal de cada vídeo**
- [ ] 15–30 s
- [ ] 30–60 s
- [ ] 60–90 s
- [ ] 90 s a 3 min
- [ ] Varia por formato (explique):
Resposta:

**4.4 Frequência de publicação desejada** (por semana)
Resposta:

---

## 5. Identidade visual

**5.1 ⭐ Cores da marca** (hex, se tiver; senão, descreva)
*Indique pelo menos: cor de fundo principal, cor de destaque e cor do texto. Ex.: fundo #13161D, destaque #FF7A45, texto #F3F1EE.*
Resposta:

**5.2 Fundo dos vídeos**
- [ ] Escuro *(padrão)*
- [ ] Claro
- [ ] Colorido / vibrante
- [ ] Alterna conforme o tema
Resposta:

**5.3 Fontes da marca** (nome das fontes de título e texto; diga se você tem os arquivos e se a licença permite uso comercial)
*Coloque os arquivos `.woff2` em `marca/fontes/`. Sem fontes, o Claude sugere opções gratuitas.*
Resposta:

**5.4 Logos.** Coloque os arquivos originais (PNG com fundo transparente ou SVG) em `marca/logos/` e diga qual é qual.
*Ex.: "logo-branco.png = para fundo escuro; simbolo.png = só o ícone".*
Resposta:

**5.5 ⭐ Estilo visual dos vídeos** (marque o principal e, se quiser, um secundário)
- [ ] Personagens ilustrados (cartoon vetorial, como desenho animado)
- [ ] Motion design com tipografia (texto animado, interfaces, ícones, gráficos)
- [ ] Mistura: personagem + interfaces e texto animado
- [ ] Com fotos/vídeos reais seus (produtos, equipe, bastidores) + animação por cima
- [ ] Minimalista e elegante
- [ ] Caótico e engraçado (meme, raio, carimbo, zoom)
- [ ] Outro:
Resposta / observações:

**5.6 Elementos-assinatura que devem aparecer sempre** (um ícone, uma forma, um padrão, um selo, uma moldura…)
Resposta:

**5.7 O que NUNCA deve aparecer visualmente?** (cores, estilos, tipos de imagem, emojis…)
Resposta:

**5.8 Referências visuais** (links ou descrição de vídeos, contas e estilos que você ama ou odeia)
Resposta:

---

## 6. Conteúdo e séries

**6.1 ⭐ Que tipo de vídeo você quer?** (marque todos que se aplicam)
- [ ] Série com personagem fixo (história com episódios)
- [ ] Série interativa (o público vota o rumo nos comentários)
- [ ] Dicas / tutoriais rápidos
- [ ] Institucional / apresentação da empresa
- [ ] Demonstração de produto ou serviço
- [ ] Bastidores / dia a dia
- [ ] Humor / situações do cliente
- [ ] Mitos e verdades / perguntas frequentes
- [ ] Outro:
Resposta / observações:

**6.2 Se houver série: qual a ideia central? Como cada episódio começa e termina?**
*Ex.: "Cada episódio é um erro clássico de confeiteiro iniciante; termina com a dica certa e 'você já cometeu esse erro?'".*
Resposta:

**6.3 Abertura dos vídeos**
- [ ] Direto no gancho, sem vinheta *(padrão; segura melhor a audiência)*
- [ ] Vinheta curta da marca (até 1 s)
- [ ] Bordão de abertura fixo (escreva qual):
- [ ] Bordão de abertura que muda a cada episódio (dê exemplos):
Resposta:

**6.4 Encerramento dos vídeos** *(padrão: assinatura com logo + frase da marca + site, cerca de 3 s)*
Resposta:

**6.5 Frase de assinatura / slogan da marca**
Resposta:

**6.6 Temas e ideias que você já quer ver nos primeiros vídeos** (lista livre; vira o banco de ideias)
Resposta:

**6.7 Temas que NÃO quer abordar**
Resposta:

---

## 7. Personagens (pule se não for usar)

**7.1 Quantos personagens fixos? Quem é o protagonista?**
Resposta:

**7.2 Para cada personagem: nome, idade, profissão ou papel e personalidade** (como fala, o que quer, qual o defeito engraçado)
Resposta:

**7.3 Aparência:** cabelo, pele, roupa, acessório-assinatura e cor que liga o personagem à marca
*O Claude desenha o personagem em código vetorial a partir da base `Pessoa.tsx` e mostra uma folha de modelo para você aprovar.*
Resposta:

**7.4 Mascote ou personagem secundário?** (animal, robô, objeto falante…)
Resposta:

**7.5 O personagem representa um cliente, um funcionário, o próprio dono ou é totalmente fictício?**
*(padrão: fictício; a legenda indica "história fictícia")*
Resposta:

**7.6 Limites:** o que o personagem nunca faz ou nunca fala
Resposta:

---

## 8. Roteiro e tom de voz

**8.1 ⭐ Tom de voz da marca** (marque até 3)
- [ ] Bem-humorado
- [ ] Sarcástico / irônico
- [ ] Acolhedor
- [ ] Didático
- [ ] Inspirador
- [ ] Técnico / especialista
- [ ] Sofisticado
- [ ] Jovem / internet
- [ ] Sério / institucional
Resposta / observações:

**8.2 Fala com o público de "você", "vocês" ou "a gente"? Pode gíria? Pode palavrão leve?**
Resposta:

**8.3 Quem escreve os roteiros?**
- [ ] O Claude propõe ideias e escreve; eu aprovo antes de produzir *(padrão)*
- [ ] Eu trago a ideia; o Claude escreve
- [ ] Eu trago o roteiro pronto; o Claude adapta
Resposta:

**8.4 Estrutura de roteiro preferida** *(padrão: gancho em 3 s → desenvolvimento com uma virada → lição/solução → CTA)*
Resposta:

**8.5 Referências de humor ou narrativa** (programas, criadores, estilos)
Resposta:

---

## 9. Voz e narração

**9.1 ⭐ Os vídeos terão narração?**
- [ ] Sim, voz sintética (Gemini TTS; você escolhe a voz no Voice Studio) *(padrão)*
- [ ] Sim, minha própria voz (gravo e mando o áudio)
- [ ] Sim, voz do CapCut ou de outro app (mando o áudio)
- [ ] Sim, voz local gratuita e offline (Piper/Kokoro; qualidade menor)
- [ ] Não, só texto na tela e música
Resposta:

**9.2 Se for voz sintética: perfil desejado** (gênero, idade aparente, energia, sotaque, se é narrador ou o próprio personagem)
*A escolha final é SEMPRE sua: o Claude prepara as amostras no Voice Studio, você ouve, compara e aprova.*
Resposta:

**9.3 Orçamento de API para voz.** A Gemini TTS é paga, mas barata (cerca de US$ 0,02 por vídeo de 1 min). Qual o limite por mês? Quer aprovar o custo de cada geração?
*(padrão: o Claude sempre mostra a estimativa e espera seu "ok" antes de gerar)*
Resposta:

**9.4 Ritmo da fala** (calmo, normal, acelerado tipo internet)
Resposta:

**9.5 Palavras ou nomes difíceis de pronunciar** (marca, produtos, siglas); diga como se falam
Resposta:

---

## 10. Música e efeitos sonoros

**10.1 Estilo musical** (a trilha é sintetizada pelo próprio estúdio, original e sem direitos autorais)
*Ex.: lo-fi, pop animado, eletrônica, bossa, jazz leve, cinematográfico, "game show".*
Resposta:

**10.2 Efeitos sonoros** (boing, carimbo, whoosh, grilos, caixa registradora…)
- [ ] Muitos, estilo desenho animado
- [ ] Moderados *(padrão)*
- [ ] Quase nenhum, elegante
Resposta:

**10.3 Identidade sonora fixa?** (um motivo musical curto que abre ou fecha todos os vídeos)
Resposta:

---

## 11. Legendas, texto na tela e capa

**11.1 Legendas dinâmicas palavra a palavra?** *(padrão: sim, sincronizadas com a voz por transcrição local; termos-chave na cor de destaque)*
Resposta:

**11.2 Estilo das legendas** (grandes no centro, discretas embaixo, com destaque colorido, caixa alta…)
Resposta:

**11.3 Capa do vídeo** (texto grande chamativo, personagem, foto, padrão fixo da série…)
Resposta:

**11.4 Legenda do post:** tamanho, uso de emojis e quantas hashtags (dê hashtags fixas, se tiver)
*(padrão: gancho + 2–3 parágrafos + CTA + 3–5 hashtags)*
Resposta:

---

## 12. Fotos, vídeos e materiais seus

**12.1 Você vai enviar fotos, prints ou vídeos reais para usar?** De quê?
Resposta:

**12.2 Dados sensíveis que precisam ser escondidos** (nomes de clientes, valores, documentos, placas, rostos de terceiros)
*(padrão: o Claude sempre mascara ou recria; nunca publica print cru)*
Resposta:

---

## 13. Entrega e organização

**13.1 Onde os vídeos prontos devem ficar e como nomear?** *(padrão: `reels/<série ou data-tema>/` com reel.mp4, capa.png, legenda.txt, roteiro.md, storyboard.md, creditos.md, arquivos-fonte/ e qa/)*
Resposta:

**13.2 Quer também uma versão sem narração** (para narrar no CapCut) **e/ou outros cortes** (15 s, horizontal)?
Resposta:

**13.3 Repositório Git:** vai versionar no GitHub? Privado ou público? *(padrão: privado; a chave da API nunca vai para o Git)*
Resposta:

**13.4 Publicação** *(padrão: o Claude NUNCA publica; ele entrega os arquivos e você posta)*
Resposta:

---

## 14. Técnica

**14.1 Sistema operacional** (Windows, Mac, Linux)
*Testado no Windows 11. Mac e Linux devem funcionar (os scripts detectam a plataforma), mas ainda não foram validados.*
Resposta:

**14.2 Já tem Node 20+, Python 3.10+ e Google Chrome instalados?**
Resposta:

**14.3 Já tem uma chave da API Gemini** (Google AI Studio)? *(necessária só para voz sintética)*
Resposta:

**14.4 Quantas pessoas trabalham na sua empresa?** O Remotion é gratuito para empresas de até 3 pessoas; acima disso, exige a Company License (remotion.pro).
Resposta:

---

## 15. Algo mais?

**15.1 Qualquer coisa que o Claude deva saber, preferir ou evitar e que não foi perguntada**
Resposta:
