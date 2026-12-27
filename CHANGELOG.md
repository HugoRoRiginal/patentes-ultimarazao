# Changelog — PostosPT

Todas as alterações e novidades da aplicação **PostosPT** (Guia Interativo de Patentes e Hierarquias — Portugal, Brasil & Espanha).

---

## v3.1.0 — Nova aba «Ferramentas» (7 módulos offline) e Efemérides «Neste Dia»

- **Calculadora de Provas Físicas (PAF):** estimativa de nota (0–20) e estado Apto/Inapto por força (Exército, Marinha, Força Aérea, GNR e PSP), sexo e escalão etário.
- **Montador de Barretes e Condecorações:** catálogo visual em SVG com ordenação automática por precedência oficial (3 por linha) e exportação em PNG.
- **Kit de Terreno offline:** alfabeto fonético NATO, Código Morse com reprodução áudio, conversores de unidades (nós, milhas náuticas, pés, metros, mils/graus) e coordenadas WGS84 (DMS e UTM).
- **Dicionário de Siglas e Acrónimos:** pesquisa instantânea offline com mais de 55 siglas militares, policiais, de emergência e OTAN.
- **Guia de Boinas, Cursos e Especialidades:** ilustrações vetoriais das boinas portuguesas, cursos de elite e lemas oficiais.
- **Toques de Clarim / Corneta e Protocolo de Bandeiras:** 5 toques sintetizados localmente via Web Audio API (Sentido, Alvorada, Continência, Rancho e Silêncio) + regras rápidas de hasteamento e meia-haste.
- **Modo Estudo para Concursos (GNR / PSP / FA):** perguntas de escolha múltipla sobre Orgânica, Constituição (CRP), Hierarquia e Cultura Geral com explicações e recorde guardado localmente.
- **Efemérides («Neste Dia»):** cartão discreto na aba **Patentes** com datas históricas e próximas comemorações.

---

## v3.0.0 — PostosPT Estável (PT / EN / ES completo e polimento final)

- **Saída oficial da fase Beta:** as 16 forças, 234 postos, PWA offline, Comparador, Quiz, Sondagens, Estatísticas, Tutorial e Changelog consolidados na **v3.0.0 estável**.
- **Tradução interna completa (PT / EN / ES):** estendida às ilustrações do tutorial (Android e iPhone), glossário OTAN (OF/OR), guia de Protocolo, Unidades Especiais, descrições de forças, filtros do identificador visual, links da comunidade, conquistas, subcategorias/notas de patentes e histórico de versões.
- **Rigor histórico preservado:** nomes oficiais das patentes e descrições regulamentares permanecem no idioma original, com nota explicativa discreta quando a app está em EN ou ES.
- **Offline e instalação consolidados:** guia passo a passo para Android (Chrome) e iPhone (Safari), verificação manual e aviso flutuante automático de atualizações.

---

## v2.9.0 — Idioma da aplicação: Português, Inglês e Espanhol (PT / EN / ES)

- **Seletor de idioma:** disponível no topo da aplicação (desktop e telemóvel) e na aba **Perfil** para alternar instantaneamente entre **🇵🇹 Português**, **🇬🇧 English** e **🇪🇸 Español**.
- **Interface traduzida:** menus, abas, botões, filtros, alertas, estatísticas, tutorial, glossário e perguntas/explicações dinâmicas do Quiz adaptam-se automaticamente ao idioma escolhido.
- **Nomes oficiais preservados:** patentes e instituições mantêm as designações originais para rigor histórico e militar.
- **Offline e persistente:** preferência guardada automaticamente no dispositivo (`localStorage`), sem dependências externas.

---

## v2.8.0 — 6 melhorias: ícone Azul-aço, cliques dos links, Quiz por país, Unidades Especiais, Desafiar amigo e Partilhar comparação

- **Ícone oficial em Azul-aço:** atualizado para combinar com o novo tema azul-aço tático com escudo dourado (`pwa-192x192`, `pwa-512x512`, `maskable`, `apple-touch-icon` e `favicon.ico`).
- **Cliques nos links da comunidade:** contagem anónima ao vivo em **Sondagens e Estatísticas** para Facebook (Página G.O.E), Messenger (Quartel-General), TikTok, Discord (Base Gaming) e GitHub.
- **Filtro por país no Quiz:** escolhe entre `Todos (PT·BR·ES)`, `🇵🇹 Portugal`, `🇧🇷 Brasil` ou `🇪🇸 Espanha` para treinar sem confundir patentes com nomes parecidos.
- **Mini-guia de Unidades Especiais:** novo separador **Unidades** no Glossário com GOE, CTOE, DAE, CMD, GIOE, NOTP, BOPE, COTE, GRUMEC, PARA-SAR, GEO, UEI e MOE.
- **Desafiar um amigo:** novo botão no final do Quiz que copia o teu resultado + link direto para colar no Discord, Facebook ou WhatsApp.
- **Partilhar comparação (Stories):** novo botão no Comparador para gerar imagem vertical (1080×1920) lado a lado de 2 ou 3 forças (e cartão de resultado do Quiz atualizado em Azul-aço).

---

## v2.7.4 — Novo tema Azul-aço tático e reorganização da navegação

- Visual da aplicação atualizado de verde-oliva para **Azul-aço tático** (`#1E3448` / `#27425B` / `#5B9BD5`), mantendo o dourado nos destaques, verde-esmeralda no Brasil e vermelho-bordo em Espanha.
- Barra de navegação reorganizada: `Patentes · Comparar · Quiz · Perfil · Sondagens e Estatísticas · Tutorial · Novidades · Sobre`.

---

## v2.7.3 — Painel de estatísticas de visitas na aba Sondagens e Estatísticas

- Aba renomeada para **Sondagens e Estatísticas** e adicionado o cartão **Estatísticas de Visitas** com 4 indicadores: **Visitas** (últimos 7 dias), **Erros**, **Dia mais forte** e **Países**.
- Gráfico interativo de visitas por dia, grelha de erros por dia e origem estimada por país.
- Parte da base histórica do relatório inicial (26–27 dez · 196 visitas, Portugal) e atualiza ao vivo com cada nova visita anónima (1 por sessão ao abrir o link).

---

## v2.7.2 — Aviso de instalação direto na aba principal (e deteção do Facebook)

- Banner discreto e fechável no topo da aba **Patentes** para instalar o PostosPT no telemóvel (esconde-se automaticamente quando já está instalado).
- Deteta quando o link é aberto dentro do Facebook, Messenger, Instagram ou TikTok e avisa para abrir no Chrome ou Safari antes de instalar (com botão rápido **Copiar link**).
- Ajustes visuais no telemóvel para o seletor de países (`Todos / Portugal / Brasil / Espanha`) e contadores não ficarem cortados.

---

## v2.7.1 — Novo ícone oficial da aplicação (PostosPT)

- Substituído o ícone antigo por um emblema oficial com escudo, três divisas e estrela dourada.
- Atualizados todos os formatos de ícone para Android (`maskable`), iPhone (`Apple Touch Icon`), atalhos e favicon.
- Aviso em **Novidades** a explicar como desinstalar e voltar a instalar para atualizar o ícone no ecrã inicial.

---

## v2.7.0 — 7 novas forças (Portugal, Brasil e Espanha) — 16 estruturas e 234 postos

- **🇵🇹 Portugal (+2):** Polícia Judiciária (PJ, 7 cargos/categorias) e Polícia Marítima (PM, 9 postos), passando a 9 estruturas portuguesas.
- **🇧🇷 Brasil (+2):** Marinha do Brasil (Fuzileiros / GRUMEC, 17 postos) e Força Aérea Brasileira (PARA-SAR, 17 postos), passando a 4 estruturas brasileiras.
- **🇪🇸 Espanha (+3):** Guardia Civil (17 postos), Policía Nacional — GEO (7 postos) e Ejército de Tierra (19 postos), com destaque visual em vermelho-bordo.
- Separador de países, Comparador, Quiz, Flashcards, Glossário OTAN e Sobre atualizados para distinguir claramente Portugal, Brasil e Espanha.

---

## v2.6.3 — Nova ligação para o Discord (Base Gaming)

- Adicionado o servidor **Discord · Base Gaming** às ligações de Redes Sociais & Comunidade (**Sobre**) e aos botões rápidos da capa inicial (**Patentes**).

---

## v2.6.2 — Aviso automático quando há uma nova atualização

- Mensagem flutuante automática em qualquer aba sempre que houver uma nova versão disponível, com botão **Atualizar** e opção de fechar.
- Verificação silenciosa ao abrir a app, ao voltar a ela ou ao recuperar internet, e ponto dourado discreto na aba **Novidades**.

---

## v2.6.1 — Reorganização das abas «Sobre» e «Novidades»

- Movidos para **Sobre** os cartões de Redes Sociais & Comunidade, aviso «Projeto independente e não oficial» e contador «Instalações da aplicação».
- Aba **Novidades** focada no Changelog, lista de opções da app e botão **Procurar atualizações**.

---

## v2.6.0 — Nova aba «Sondagens» com resultados públicos visíveis para todos

- Votação anónima sem conta (1 voto por dispositivo por sondagem), barras de percentagem em tempo real e gestão reservada ao administrador via Google.
- Incluída a sondagem inicial do canal Última Razão • Quartel-General (Messenger: 87 / 44 / 33).

---

## v2.5.2 — Contador público e anónimo de instalações

- Cartão **Instalações da aplicação** sincronizado em tempo real com a base de dados (1 registo anónimo por dispositivo instalado).

---

## v2.5.1 — Separação visual entre Portugal (🇵🇹) e Brasil (🇧🇷)

- Filtro por país e bandeiras/siglas em todas as vistas para evitar confusão entre postos com o mesmo nome.

---

## v2.5.0 — Exército Brasileiro (Forças Especiais) e BOPE

- Adicionados o Exército Brasileiro (17 patentes) e o BOPE/PMERJ (13 patentes, com emblema Caveira).
- Identificador visual atualizado com filtro de cor **Preto (BOPE)** e símbolo **Caveira**.

---

## v2.4.1 — Nova aba dedicada «Sobre»

- Explicação do objetivo do PostosPT, forças incluídas e atalhos para as principais secções.

---

## v2.4.0 — Conquistas, modo «Qual é o superior?», Protocolo e som/vibração

- 9 medalhas colecionáveis no Perfil, modo duelo «Qual é o superior?», atalho «Favoritos» no Quiz, separador «Protocolo» no Glossário, partilha de patente (Stories) e som/vibração opcionais.

---

## v2.3.1 — Dicas de uso, FAQ no Tutorial e botão «Copiar link da app»

- 3 dicas rápidas («Como usar a app»), secção expansível «Problemas comuns» (FAQ) e atalho para copiar o link.

---

## v2.3.0 — Nova aba dedicada Tutorial

- Guia visual passo a passo para Android (Chrome) e iPhone (Safari).

---

## v2.2.2 — Ligações rápidas na capa e Changelog a amarelo

- Botões rápidos para Facebook e TikTok na capa de **Patentes** e texto amarelo no Changelog.

---

## v2.2.1 — Guia de instalação no telemóvel

- Instruções para instalar via Google Chrome em vez de criar apenas atalho.

---

## v2.2.0 — Desafio do dia, filtros de treino, partilha de ficha e backup

- Desafio diário igual para todos, filtro por categoria no Quiz/Flashcards, ecrã inteiro de insígnia, partilha de ficha (Stories) e cópia de segurança por código sem conta.

---

## v2.1.0 — Verificação de atualizações e modo escuro fixo

- Botão **Procurar atualizações**, remoção de Bombeiros Voluntários (foco nas 7 estruturas PT iniciais) e tema escuro fixo.

---

## v2.0.0 — Novidades, comunidade, modos de estudo e identificador visual

- Morte Súbita, Contra-Relógio (60s), Flashcards, Rever pontos fracos, sistema de patente de 13 níveis no Perfil, «Que patente vi?», glossário OTAN (OF/OR) e contador público de instalações.

---

## v1.0.0 — Versão base

- Guia completo offline de patentes e hierarquias (111 postos em 7 estruturas), insígnias vetoriais (SVG), Comparador, Quiz clássico e suporte PWA.
