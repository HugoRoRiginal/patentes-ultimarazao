# Changelog — PostosPT

Todas as alterações e novidades da aplicação **PostosPT** (Guia Interativo de Patentes e Hierarquias — 15 países, 61 estruturas, 796 postos e 32 unidades especiais).

---

## v4.9.0 — Top 10 Global nos 9 Mini-Jogos, Sincronização na Nuvem, XP de Carreira e Fundos WebP (-88%)

- **Top 10 Global em todos os 9 mini-jogos:** além de Tetris e Pinball Tático 3D, também **Memória de Insígnias**, **Ordenar Hierarquia**, **Batalha de Patentes**, **Adivinha a Força**, **Verdadeiro ou Falso**, **Quem Sou Eu?** e **Bingo de Siglas e Boinas** passam a ter tabela de recordes global e um painel unificado **Ranking Top 10** em `Quiz → Minijogos`.
- **Sincronização na Nuvem opcional (`Perfil`):** cópia privada com conta Google (`/userProfiles/{uid}`, sem expor email) para guardar e fundir favoritos, sequência diária, estatísticas do Quiz e recordes arcade entre vários dispositivos.
- **XP de Carreira unificado e 14 Medalhas (`+5 novas`):** os recordes arcade, flashcards e sequência diária passam a contribuir para o XP de patente (`Quiz + Arcade + Estudo + Sequência`), com 5 novas conquistas (**Estreia Arcade**, **Mestre Arcade**, **Explorador Global**, **Compromisso Total 30d** e **Alto Comando**).
- **Fundos dos temas em WebP (`-88%` a `-94%`):** os 7 fundos restantes foram convertidos para WebP (`~612 KB` no total em vez de `~5,2 MB`), juntando-se ao fundo padrão Sniper WebP (`-94%`).
- **Efeitos animados em 11 temas e transições direcionais entre abas:** partículas temáticas dedicadas em cada um dos 11 temas e feixe direcional com energia ao trocar de separador (respeitando Movimento Reduzido).
- **Privacidade RGPD/LGPD, Facebook e mobile corrigidos:** política atualizada para 15 países (`PT/EN/ES`), cartão oficial da comunidade Facebook estável em mobile/PWA (com alternância para o widget Meta) e cabeçalho móvel sem sobreposição.

---

## v4.8.0 — Grande Expansão Global (15 Países, 61 Estruturas e 796 Patentes em 3D!)

- **+20 novas estruturas e +197 novas patentes:** expansão em todos os países existentes e 4 novos países, passando de `11 → 15 países`, `41 → 61 estruturas` e `599 → 796 postos` com insígnias 3D automáticas.
- **Brasil em destaque (`+4 forças · 125 patentes`):** Polícia Militar (`PM`), Polícia Civil (`PC`), Polícia Penal (`PP`) e Guarda Civil Municipal (`GCM`).
- **Portugal, Espanha e NATO:** Polícia Municipal e `ASAE` (`PT`), `Mossos d'Esquadra` e `Ertzaintza` (`ES`), `U.S. Space Force` (`US`), `Metropolitan Police` (`UK`), `Marine Nationale` (`FR`), `Polizia di Stato` (`IT`) e `Deutsche Marine` (`DE`).
- **CPLP 100% completa + Ucrânia:** Polícias Nacionais de Angola (`PNA`), Cabo Verde (`PN`) e Moçambique (`PRM`), mais **Guiné-Bissau** (`FARP`), **São Tomé e Príncipe** (`FASTP`), **Timor-Leste** (`F-FDTL`) e **Ucrânia** (`ZSU`).

---

## v4.7.0 — Tetris Tático 3D & Pinball Tático 3D (Efeitos de Fogo, Plasma e Som Arcade)

- **Tetris Tático 3D:** blocos 3D biselados em cristal metálico com sombras e reflexos (incl. Seguinte/Reserva), feixe de plasma na queda rápida, ondas de fogo aditivas ao limpar linhas, labaredas, faíscas, fumo, brasas flutuantes, anéis de choque, alerta vermelho no topo, micro-hitstop, trepidação de câmara, rasto de fogo nos combos e efeitos sonoros em camadas.
- **Pinball Tático 3D:** mesa metálica lacada com brilho de vidro, arco cromado 3D, reator holográfico giratório (`1×`–`4×`), bumpers cromados em cúpula com ondas de choque e fogo, palas cónicas 3D com faíscas e rasto luminoso, mola real de lançamento, luz dinâmica sob a bola, modo bola de fogo, escudo laser salva-bola e sons arcade em camadas.
- **Desempenho e acessibilidade:** renderização 60fps 100% offline respeitando som, vibração e **Movimento Reduzido**.

---

## v4.6.1 — Limpeza de Duplicados e Tutoriais Atualizados

- **Eliminados cartões e avisos repetidos:** aviso de projeto independente mantido apenas em **Sobre** (removida a cópia em **Perfil**); **JogarAirsoft.pt** mantido apenas em **Comunidade → Facebook** (removida a cópia duplicada em **Sobre**); aviso inicial simplificado apenas para a nota legal (sem repetir a promoção do **Pack** nem a dica do contador de passos).
- **Tutoriais limpos e atualizados:** removido o cartão obsoleto da barra antiga de 9 abas em **Instalar App** e o botão duplicado de **Tour da App** (mantido em **Mais → Sobre**); **Tour** e aviso de migração atualizados para **11 Ferramentas** (`2 GPS + 9 offline`) e **Comunidade** (`Sondagens · Chat · Facebook · Pack · Novidades`).
- **Painel Admin sem duplicações:** cada cartão aparece agora uma única vez na sua sub-aba certa (`Conversão` e `Exportar relatório` apenas em **Estatísticas**).

---

## v4.6.0 — Novo Painel Admin em 4 Sub-Abas, Moderação do Chat e Diagnóstico

- **Painel Admin reorganizado em 4 sub-abas:** `Resumo · Estatísticas · Comunidade · GPS & Sistema`, eliminando o scroll longo e facilitando o uso no telemóvel.
- **Moderação do Chat em direto:** pesquisa por indicativo ou mensagem, filtro `Admin`, envio rápido de aviso oficial com selo `★ ADMIN`, cópia de texto e eliminação confirmada (com subscrição ativa apenas enquanto a sub-aba `Comunidade` está aberta).
- **Atalhos rápidos, KPIs e Consola Firebase:** KPI ao vivo de seguidores Facebook no Resumo, atalhos diretos para secções da app, cópia em 1 clique do link oficial e do relatório rápido, e acessos diretos a Firebase Console, Firestore, Auth e Faturação/Orçamentos.
- **Salas GPS, Sondagens e Diagnóstico:** filtros de estado e pesquisa, cópia de link de convite por sala, limpeza rápida de salas vazias/encerradas, resumo de projeto/catálogo e botão **Copiar diagnóstico**.

---

## v4.5.0 — Insígnias em Efeito 3D (599 Patentes) e Auditoria Completa de Abas

- **Insígnias em efeito 3D realista (`RankInsignia.tsx`):** remodelação de todas as 599 patentes (41 estruturas) com relevo biselado, costura dupla, textura de tecido nas vistas grandes, botão abobadado, estrelas facetadas, galões metálicos com brilho especular, divisas moldadas, losangos lapidados e emblemas esculpidos — 100% offline e compatível com exportação PNG/Stories.
- **Reorganização completa de abas:** **Pack Comunidade** movido para **Comunidade → Pack** (`Sondagens · Chat · Facebook · Pack · Novidades`), **JogarAirsoft.pt** retirado da secção de GPS e colocado em **Comunidade → Facebook** (além de **Sobre**), **Barretes** movido para **Consulta e Carreira** (**11 ferramentas puras** em `2 + 3 + 6`), e **GPS e Dados Locais** separado do cartão de **Som do Quiz** no **Perfil**.
- **Correções de navegação:** gesto de deslize corrigido em **Chat**, **Facebook** e **Pack**; cartões de resumo em **Sobre** atualizados para incluir **Ferramentas** e **Comunidade**.

---

## v4.4.0 — Feed Oficial do Facebook em Comunidade, Seguidores ao Vivo e Avisos do Admin

- **Novo separador «Facebook» em Comunidade (`Sondagens · Chat · Facebook · Novidades`):** feed público oficial de `facebook.com/maybeagoe` embutido na app, com tratamento offline e dica para navegadores/bloqueadores que ocultem widgets da Meta.
- **Seguidores editáveis ao vivo no Admin:** novo cartão **Página Facebook & Avisos** no painel **Admin** para atualizar o contador de seguidores (incl. botões `+10/+50/+100`), refletindo de imediato em **Sobre** e no **Feed** sem republicar a app.
- **Avisos da Comunidade offline-friendly:** o administrador pode publicar, fixar no topo e apagar avisos curtos (com ligação `https://` opcional), sempre visíveis acima do feed mesmo offline e protegidos por regras de segurança Firestore publicadas.

---

## v4.3.0 — Novo Tema Animado «Última Razão» (Padrão) e 23.510 Seguidores no Facebook

- **Novo tema padrão animado «Última Razão» (11 temas no total):** fundo sniper Ghillie com movimento vivo suave (tipo GIF), reflexo ótico animado travado na lente da mira, raios de sol da floresta, névoa a deslizar, partículas luminosas (com reação suave ao rato no computador), anéis de mira ao tocar, cantos HUD táticos e linha luminosa verde/vermelha de Portugal.
- **Comunidade Facebook atualizada:** contador da página **G.O.E: Última Razão PT** atualizado para **23.510 seguidores** em PT / EN / ES.
- **Cache inteligente offline:** o fundo do novo tema é guardado localmente após o primeiro carregamento (`CacheFirst`) para abrir depressa sem pesar o pré-carregamento inicial PWA.

---

## v4.2.0 — Domínio Oficial patentesapp.net, App Muito Mais Rápida e Novas Opções GPS Tático

- **Domínio oficial consolidado (`https://patentesapp.net/`):** ligações de partilha, cartões Stories, metadados SEO, tutorial de instalação e contadores alinhados ao domínio definitivo, com domínios autorizados no Firebase verificados.
- **Arranque e cache muito mais rápidos:** removidos ~20 MB do pré-carregamento inicial PWA (capturas antigas excluídas e fundos dos temas guardados sob demanda em cache), Google Maps isolado fora do arranque e carregado apenas ao abrir o GPS ou Ferramentas, cache imutável de 1 ano para ficheiros otimizados e pré-ligação rápida ao Firebase.
- **Novas opções no GPS Tático («Onde Estou?»):** indicador de qualidade do sinal (`Excelente / Boa / Média / Fraca`), botão **Manter ecrã ativo** (Wake Lock), cópia de **Relatório Tático** completo (WGS84, DMS, UTM, altitude, velocidade, azimute, declinação, UTC e link), azimute magnético na navegação ativa, **importação offline de ficheiros GPX** (pontos e trilhos), botão **Regressar ao início**, **Usar posição atual** no separador Ir para e limpeza confirmada de pontos.
- **Check-up completo e limpeza técnica:** verificados domínios autorizados, regras Firestore, configuração Firebase, metadados e build/lint sem erros nem URLs antigos.

---

## v4.1.0 — GPS Tático & Bússola Corrigida, Novas Definições, Modo Escuro Fixo e Mini-Jogos Melhorados

- **Bússola corrigida e estabilizada:** cálculo de direção otimizado com suavização anti-oscilação e calibração mais fiável no telemóvel.
- **GPS Tático evoluído («Onde Estou?» e «Radar Equipa»):** círculos de precisão, linhas de rumo tracejadas, ETA a pé, contra-azimute, pontos guardados offline, gravador de percurso com exportação GPX e salto direto por coordenadas.
- **Tema escuro de alto contraste consolidado:** removido o botão redundante de modo Dark/Claro do cabeçalho, menu de temas e Perfil, mantendo os 10 temas táticos nítidos.
- **Novas definições no Perfil:** movimento reduzido (aplicado ao arrancar), formato GPS preferido (`WGS84 / DMS / UTM`), unidade de velocidade (`km/h`, `m/s` ou `nós`) e limpeza local com confirmação para recordes e pontos GPS.
- **Todos os 9 mini-jogos melhorados:** Tetris Tático (avisos *Double/Triple/Tetris/Combo*, atraso de encaixe, micro-vibração e botões de segurar), Pinball Tático (rasto da bola, combos nos bumpers, barra de força no lançador e botão **Abanar**), Verdadeiro/Falso e Batalha de Patentes (séries `×2/×3` e atalhos), Memória (destaque de erro, combos e barra `X/6`), Ordenar Hierarquia (contagem exata e código OTAN), Adivinha a Força e Quem Sou Eu? (barras de progresso, chama de série e teclas `1–4`) e Bingo (linha vencedora destacada e pistas em PT/EN/ES), além da barra de progresso de recordes (`X/9`).

---

## v4.0.0 — 10 Temas Táticos, Modo Escuro/Claro, Mais Transparência, Cliques Airsoft e Chat com Emojis

- **5 novos temas táticos de tropa e grupo (10 no total):** **Camuflado**, **Deserto**, **Noite GOE**, **Naval** (costa atlântica) e **Ártico** (serra nevada) — acessíveis pelo pincel no cabeçalho ou em `Mais → Perfil`.
- **Alternância rápida Escuro / Claro:** novo botão de sol/lua ao lado do seletor de temas (também dentro do menu e do Perfil) para usar qualquer um dos 10 temas em vidro escuro ou vidro claro.
- **Mais transparência glass em todos os temas:** cartões translúcidos refinados e maior opacidade das imagens de fundo para destacar melhor a arte atrás da interface mantendo boa leitura.
- **Cliques externos de JogarAirsoft.pt:** registos em tempo real a partir de **Ferramentas** e **Sobre**, visíveis no cartão de cliques e no painel **Admin**, com regras Firestore atualizadas e publicadas.
- **Chat da Comunidade melhorado:** seletor de **emojis/smiles** em 4 categorias (`Expressões`, `Tático`, `Apoio` e `Bandeiras`), botão rápido **`@Indicativo`** para responder, destaque seguro de menções e contador em direto.
- **Tutoriais, changelog e documentação atualizados:** Tour inicial, `README.md`, diretório de funcionalidades e regras de segurança sincronizados em PT / EN / ES.

---

## v3.9.0 — Chat da Comunidade em Tempo Real, Polimento Profundo da UI e Caveira Minimalista

- **Chat da Comunidade em tempo real (`Comunidade → Chat`):** leitura pública via Firebase e envio com conta Google usando indicativo personalizável (sem expor email), proteção anti-spam, eliminação pelo autor ou administrador, regras de segurança publicadas e sanitização de mensagens de erro.
- **Experiência de chat refinada:** separadores automáticos de data (`Hoje`, `Ontem`, data), suavização nas margens superior/inferior, botão flutuante para descer até às mensagens recentes, esqueletos de carregamento e entrada suave das bolhas.
- **Polimento visual profundo em toda a app:** tipografia equilibrada nos títulos (`text-wrap: balance`), foco visível para teclado (`focus-visible`), suavização de fontes, reflexo especular no topo da dock móvel e no separador ativo desktop, *scrollbars* discretas (incl. Firefox) e abertura animada nos cartões expansíveis.
- **Interface mais limpa:** etiquetas de país integradas no texto dos cartões de patentes, estado das sondagens e versão do changelog sem cápsulas desnecessárias, barras de votação com gradiente suave e resposta tátil mais rápida em todos os botões.
- **Animação da caveira minimalista:** removidos os anéis e a mira à volta, mantendo apenas a caveira limpa exatamente onde clicas/tocas ao mudar de separador.

---

## v3.8.0 — Tetris & Pinball Tático, Visual Moderno, App Mais Rápida e Animação Caveira no Toque

- **2 novos jogos arcade offline em Quiz → Minijogos divertidos (total 9):** **Tetris Tático** (7-bag, peça fantasma, Hold, pré-visualização da próxima peça sempre visível no telemóvel, níveis e combos) e **Pinball Tático** (física fluida com bumpers, slingshots, multiplicadores `2×–4×`, Ball Save e flippers multi-toque), ambos com recordes guardados no dispositivo.
- **Animação tática da caveira no ponto do clique:** ao mudar de separador, surge um pulso rápido (`~0,4s`) com caveira **exatamente onde clicaste/tocaste** (adaptado ao tema e respeitando movimento reduzido).
- **Visual mais moderno:** barra inferior flutuante em vidro fosco no telemóvel, profundidade e brilho especular refinados nos cartões, *scrollbars* discretas no computador e feedback tátil mais rápido nos botões.
- **Velocidade e fluidez máximas:** pré-carregamento em segundo plano de todas as abas, folhas e jogos arcade para abertura instantânea, troca imediata de separadores sem atraso, isolamento GPU nos cartões de patentes (`content-visibility: auto`), pesquisa de favoritos `O(1)` e insígnias SVG memoizadas.
- **Nova sondagem «Prioridades para 2027»:** 4 opções em PT/EN/ES e regras de segurança Firestore atualizadas e publicadas.
- **Auditoria geral e correções:** metadados, textos e política de privacidade atualizados para **janeiro de 2027** (9 mini-jogos, 12 ferramentas e ligação JogarAirsoft.pt), mensagens de erro Google claras no Radar GPS, modais/popovers alinhados aos 5 temas e ficheiros não usados removidos.

---

## v3.7.0 — 5 Temas (incl. Caveira e Fim de Ano), 7 Mini-jogos, Tour v2, Admin e App 75% Mais Rápida

- **5 temas visuais (pincel no cabeçalho e em Perfil):** **Fim de Ano** (novo padrão sazonal com fogo de artifício em Lisboa, foguetes ao vivo em canvas, contagem decrescente 2027 e botão **Foguetes**), **Glass**, **Glass Escuro**, **Caveira** (arte de caveira e armas cruzadas, fibra de carbono, cantos táticos e brasas animadas) e **Clássico**.
- **Mensagem especial «Boas Entradas e Feliz 2027!»:** aviso único ao abrir a app com botão para disparar salvas de foguetes e atalho rápido para mudar de tema.
- **Barras, modais e arranque 100% adaptados ao tema:** barra inferior móvel, cabeçalhos, barra tática do topo, sub-abas (`tablist`), modais (Tour e Aviso) e cor base PWA (`#0B0E1C`) acompanham fielmente o tema ativo, sem barras azuis fixas nem *flash* azul ao abrir.
- **Mini-barra tática sem cortes no iPhone/Android:** âncora unificada diretamente abaixo do cabeçalho (respeitando `env(safe-area-inset-top)` / Dynamic Island), mantendo bússola, passos, meteorologia, horas e GPS 100% visíveis.
- **Grande otimização de velocidade e fluidez:** carregamento inicial **>75% mais leve** (`3,7 MB → 908 KB`) com carregamento sob demanda (*lazy loading*) das abas secundárias, modais e efeitos de Fim de Ano, cache independente (*vendor chunks*), apenas a imagem de fundo do tema ativo carregada e aceleração GPU nas barras fixas.
- **Tour/Tutorial inicial v2:** renderizado em portal acima de todas as camadas, atualizado em PT/EN/ES já com os 5 temas e os 7 mini-jogos.
- **7 novos mini-jogos offline em Quiz:** Memória de Insígnias, Ordenar Hierarquia, Batalha de Patentes, Adivinha a Força, Verdadeiro ou Falso Rápido, Quem Sou Eu? (30/20/10) e Bingo de Siglas e Boinas (com recordes locais).
- **JogarAirsoft.pt (serviço externo independente):** ligação limpa sem rastreadores em **Ferramentas** e **Sobre**.
- **Separador privado «Admin» em Mais:** exclusivo para o administrador, com 6 painéis (KPIs, conversão e cliques, sondagens, salas Radar GPS, exportação CSV protegida e estado do sistema).
- **Instalações e segurança:** detetor de instalações reforçado (escuta em tempo real do modo standalone, consentimento e confirmação do navegador) e regras de segurança Firestore auditadas e publicadas.

---

## v3.6.0 — Menu simplificado (5 abas), Traduções PT/EN/ES, Mini-guia GPS e UI polida

- **Auditoria completa de traduções (PT / EN / ES):** verificadas todas as **513 chaves** sem falhas nem variáveis trocadas; localização dinâmica completa no **Quiz** (Desafio do Dia, troca de idioma a meio da ronda e desafio a amigo).
- **Cartões partilháveis (Stories PNG) multilingues:** Quiz, Comparador, Perfil e Ficha de Patente agora geram imagem e texto no idioma selecionado (`PT / EN / ES`); Ficha de Patente atualizada para Azul-aço e «11 Países · 41 Estruturas».
- **Navegação em 5 abas principais (sem scroll lateral no telemóvel):** `Patentes` (Patentes / Comparar), `Quiz`, `Ferramentas`, `Comunidade` (Sondagens / Novidades) e `Mais` (Sobre / Perfil / Instalar App).
- **Perfil em «Mais»:** movido para junto de **Sobre** e **Instalar App**, deixando a aba **Quiz** mais direta.
- **Aviso automático «Novo Menu · 9 → 5 Abas»:** modal único em PT/EN/ES para utilizadores habituais, com mapeamento clicável das secções antigas para as novas.
- **Mini-tutorial flutuante do Radar GPS:** botão «Como funciona?» dentro do Radar GPS explicando login Google, código de sala de 8 caracteres, consentimento GPS e estados táticos.
- **Imagem de fundo e polimento da UI:** opacidade elevada para 50%, emblema **«GRUPO OPERAÇÕES ESPECIAIS»** centrado no cabeçalho móvel (`grid`), efeito vidro translúcido, sub-abas acessíveis (`tablist`) e título dinâmico no topo do telemóvel.

---

## v3.5.0 — Radar GPS, «Onde Estou?», Tour de Boas-vindas e Azul-aço mais claro

- **Tour interativo de boas-vindas (10 passos, PT/EN/ES):** abre automaticamente na primeira visita e percorre todas as opções da aplicação, com atalhos diretos e botões para rever em **Tutorial** e **Sobre**.
- **Visual Azul-aço mais claro:** paleta revista para um tom mais luminoso e legível (`#26496B` / `#335F88` / `#74B4ED`) em toda a aplicação, barra tática, modais, cartões de partilha e manifesto PWA.
- **«Onde Estou?» sempre acessível:** novo botão **GPS** na barra tática do topo (em qualquer aba) e separador próprio em **Ferramentas** — abre o mapa exatamente onde te encontras (sem conta nem sala), com coordenadas `WGS84`, `DMS` e `UTM`, precisão, altitude e partilha rápida.
- **Radar GPS em tempo real:** novo módulo em **Ferramentas** com mapa interativo Google Maps (Satélite, Mapa e Terreno), marcadores táticos por indicativo e painel de equipa.
- **Salas privadas por código:** criação e acesso por código de 8 caracteres (com link direto `?tab=tools&tool=radar&room=CÓDIGO`), autenticação Google verificada e sem exposição de emails.
- **Métricas táticas:** cálculo automático de distância, azimute (`°` e `mils OTAN`), precisão (`±m`), velocidade, estados (`OK`, `Mover`, `Hold`, `SOS`, `Pausa`) e nota curta.
- **Privacidade e controlo:** partilha GPS apenas após consentimento explícito e revogável, pausa/saída instantânea e controlo do criador da sala.

---

## v3.4.0 — Grande Expansão Internacional (11 países, 41 estruturas, 599 postos e 32 unidades especiais)

- **Expansão de catálogo:** +21 novas estruturas e +286 novos postos em 7 novos países (passando de 20 para **41 estruturas**, de 313 para **599 postos** e de 4 para **11 países**).
- **🇵🇹 Portugal (+2 — 11 estruturas / 143 postos):** Guarda Prisional (DGRSP / GISP, 8 categorias) e Bombeiros Voluntários (8 postos).
- **🇧🇷 Brasil (+3 — 7 estruturas / 89 postos):** Polícia Federal (COT, 7 cargos), Polícia Rodoviária Federal (GRR, 5 cargos) e Corpo de Bombeiros Militar (13 patentes).
- **🇪🇸 Espanha (+2 — 5 estruturas / 78 postos):** Armada Española (FGNE, 18 postos) e Ejército del Aire y del Espacio (EZAPAC, 17 postos).
- **🇺🇸 Estados Unidos (+1 ramo + Warrant Officers — 5 estruturas / 111 postos):** US Coast Guard (MSRT, 18 postos) e escalões Warrant Officer (WO1–CW5 / CWO2–CWO5) em US Army, US Navy e US Marines (+14 postos).
- **🇬🇧🇫🇷🇮🇹🇩🇪 Europa (+10 estruturas / 135 postos):** Reino Unido (British Army, Royal Navy, Royal Air Force), França (Armée de Terre, Gendarmerie, RAID), Itália (Carabinieri, Esercito) e Alemanha (Bundeswehr, GSG 9).
- **🇦🇴🇨🇻🇲🇿 PALOP (+3 estruturas / 43 postos):** Forças Armadas Angolanas (FAA), Forças Armadas de Cabo Verde (FA) e Forças Armadas de Defesa de Moçambique (FADM).
- **🛡️ Unidades Especiais (+15 — 32 no total):** GISP, COT, GRR, FGNE, EZAPAC, MSRT, SAS, SBS, GIGN, 2e REP, RAID, GIS, Col Moschin, KSK e GSG 9 no separador **Unidades** do Glossário.
- **Interface dinâmica e sincronizada:** abas **Patentes**, **Comparador**, **Quiz**, **Flashcards**, **Glossário**, **Protocolo**, **Sobre**, cartões de partilha Stories, manifesto PWA (`vite.config.ts`) e `index.html` atualizados para os 11 países e 599 postos.
- **Sondagem de países concluída:** sondagem `proximos-paises` (UK, FR, IT e DE) marcada como encerrada após entrega na v3.4.0.

---

## v3.3.0 — Ótica (MOA/MRAD), Checklist de Concursos, Bónus no Pack, Sondagens e Passos Automáticos

- **Ótica (MOA / MRAD):** nova ferramenta offline com alvo interativo, conversão angular e cálculo de cliques (elevação e deriva) para tiro desportivo, airsoft e óticas legais.
- **Checklist de Concursos:** nova checklist offline em **Ferramentas** para GNR, PSP e Forças Armadas com barra de progresso, lembretes pessoais e gravação local.
- **Pack da Comunidade ampliado:** 4 recompensas bónus desbloqueadas pelo Quiz e Desafio do Dia («Bravo Zulu», «Veterano», «Foco 7D» e fundo «Insígnia de Honra»).
- **Sondagens e Passos automáticos:** novas sondagens comunitárias, ativação automática do contador de passos no Android (quando há sensor disponível e sem pausa manual) e dica para iPhone no aviso inicial.
- **Navegação e textos:** abertura direta no guia Android pelo navegador com atalho «Explorar Patentes», aviso legal expandido por defeito em **Sobre**, contador da página G.O.E atualizado para 20.402 seguidores e manifesto/metadados sincronizados.

---

## v3.2.0 — Estados Unidos (20 estruturas / 313 postos), Barra Tática, Pack da Comunidade e Visual Minimizável

- **🇺🇸 Estados Unidos (+4 ramos, 79 postos):** US Army, US Navy, US Air Force e US Marines — incluindo Navy SEALs, Green Berets, Rangers e MARSOC.
- **Barra tática compacta no topo:** bússola (graus, mils OTAN e ajuste manual), contador de passos diário (km e kcal), meteorologia (Open-Meteo com GPS opcional e cache offline) e horas locais.
- **Pack da Comunidade:** 6 stickers animados originais (`.gif` e `.png` transparente) e 3 fundos verticais (1080×1920) exclusivos da app instalada.
- **Visual minimizável e polimento:** blocos recolhíveis em toda a aplicação, tutorial interativo da barra móvel deslizante, aviso de projeto independente ao abrir, interruptor de estatísticas anónimas em **Sobre** e contador G.O.E atualizado para 20.402 seguidores.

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
