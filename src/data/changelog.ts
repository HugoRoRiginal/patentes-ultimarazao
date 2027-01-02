export interface ChangelogEntry {
  version: string;
  dateLabel: string;
  title: string;
  highlights: string[];
}

export interface FeatureDirectoryGroup {
  section: string;
  items: string[];
}

export const APP_VERSION = '4.9.0';

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: '4.9.0',
    dateLabel: 'Atualização atual',
    title: 'Top 10 Global nos 9 Mini-Jogos, Sincronização na Nuvem, XP de Carreira e Fundos WebP (-88%)',
    highlights: [
      '🏆 Top 10 Global em todos os 9 mini-jogos: além de Tetris e Pinball Tático 3D, também Memória, Ordenar Hierarquia, Batalha de Patentes, Adivinha a Força, Verdadeiro/Falso, Quem Sou Eu? e Bingo de Siglas têm agora ranking global e um painel unificado «Ranking Top 10» em Quiz → Minijogos.',
      '☁️ Sincronização na Nuvem opcional (Perfil → Conta Google): guarda e funde favoritos, sequência diária, estatísticas do Quiz e recordes arcade entre vários dispositivos de forma privada (sem expor email publicamente).',
      '🎖️ XP de Carreira unificado e 14 Medalhas (5 novas): os recordes dos mini-jogos, flashcards e sequência diária passam a somar XP para subir de patente no Perfil, com 5 novas conquistas — Estreia Arcade, Mestre Arcade, Explorador Global, Compromisso Total (30d) e Alto Comando.',
      '⚡ App ainda mais rápida e leve (-88% a -94% nos fundos): os 7 fundos dos temas restantes foram convertidos para WebP otimizado (612 KB no total em vez de ~5,2 MB), juntando-se ao fundo padrão Sniper WebP (-94%).',
      '✨ 11 temas com efeitos animados e transições direcionais entre abas: faíscas, fumo, chuva, radar NVG, aurora boreal, raios e feixe direcional ao mudar de separador, respeitando Movimento Reduzido.',
      '🛡️ Privacidade RGPD/LGPD, Facebook e mobile corrigidos: política atualizada para 15 países (PT/EN/ES), cartão oficial da comunidade Facebook estável no telemóvel/PWA (com botão para alternar para o Widget Meta) e sobreposição do topo corrigida em ecrãs móveis.',
    ],
  },
  {
    version: '4.8.0',
    dateLabel: 'Versão anterior',
    title: 'Grande Expansão Global — 15 Países, 61 Estruturas e 796 Patentes em 3D!',
    highlights: [
      '🌍 +20 novas estruturas e +197 novas patentes em todos os países (passando de 11 para 15 países, de 41 para 61 estruturas e de 599 para 796 postos com insígnias 3D automáticas).',
      '🇧🇷 Brasil em grande destaque (+4 forças · 125 patentes no total): Polícia Militar (PM), Polícia Civil (PC), Polícia Penal e Guarda Civil Municipal (GCM).',
      '🇵🇹 🇪🇸 🇺🇸 🇬🇧 🇫🇷 🇮🇹 🇩🇪 Expansão em Portugal e NATO: Polícia Municipal e ASAE (PT), Mossos d’Esquadra e Ertzaintza (ES), U.S. Space Force (US), Metropolitan Police (UK), Marine Nationale (FR), Polizia di Stato (IT) e Deutsche Marine (DE).',
      '🤝 CPLP 100% completa + Ucrânia: Polícias Nacionais de Angola (PNA), Cabo Verde (PN) e Moçambique (PRM), mais 4 novos países — Guiné-Bissau (FARP), São Tomé e Príncipe (FASTP), Timor-Leste (F-FDTL) e Ucrânia (ZSU).',
    ],
  },
  {
    version: '4.7.0',
    dateLabel: 'Versão anterior',
    title: 'Tetris Tático 3D & Pinball Tático 3D — Efeitos de Fogo, Plasma e Som Arcade',
    highlights: [
      '🔥 Tetris Tático 3D totalmente remodelado: blocos 3D biselados em cristal metálico com sombras e reflexos (também nas pré-visualizações Seguinte e Reserva), feixe de plasma na queda rápida, ondas de fogo aditivas ao limpar linhas, labaredas, faíscas, fumo, brasas flutuantes, anéis de choque, alerta vermelho no topo, micro-hitstop, trepidação de câmara, rasto de fogo nos combos e efeitos sonoros em camadas.',
      '⚡ Pinball Tático 3D totalmente remodelado: mesa metálica lacada com brilho diagonal de vidro, arco cromado 3D, reator holográfico giratório com o multiplicador (1×–4×), bumpers cromados em cúpula com ondas de choque e labaredas, palas cónicas 3D com faíscas e rasto luminoso, mola de lançamento real que comprime com o carregamento, luz dinâmica sob a bola, modo bola de fogo nos combos/velocidade alta, escudo laser verde de salva-bola e sons arcade em camadas.',
      '📱 Fluidez garantida e preferências respeitadas: 60fps 100% offline sem pesar a app e respeita automaticamente o som, a vibração e a opção de Movimento Reduzido.',
    ],
  },
  {
    version: '4.6.1',
    dateLabel: 'Versão anterior',
    title: 'Limpeza de Duplicados, Tutoriais Atualizados e Cada Opção no Seu Sítio',
    highlights: [
      '🧹 Removidos avisos e cartões repetidos: nota legal apenas em Sobre (removida a cópia no Perfil), JogarAirsoft.pt apenas em Comunidade → Facebook (removida a cópia em Sobre) e aviso inicial simplificado sem repetir Pack nem dica de passos.',
      '🧭 Tutoriais limpos e alinhados: removido o cartão antigo da barra horizontal de 9 abas e o botão duplicado do Tour em Instalar App (fica em Mais → Sobre); textos do Tour atualizados para 11 Ferramentas (2 GPS + 9 offline) e todas as 5 sub-abas de Comunidade.',
      '📊 Painel Admin sem repetições: Conversão e Exportar relatório mantidos uma única vez em Estatísticas.',
    ],
  },
  {
    version: '4.6.0',
    dateLabel: 'Versão anterior',
    title: 'Novo Painel Admin em 4 Sub-Abas, Moderação do Chat e Diagnóstico',
    highlights: [
      '🗂️ Painel Admin reorganizado em 4 sub-abas limpas (Resumo · Estatísticas · Comunidade · GPS & Sistema): navegação muito mais rápida no telemóvel e no computador, sem scroll interminável.',
      '💬 Moderação do Chat em direto (Comunidade → Admin): pesquisa por indicativo ou mensagem, filtro «Admin», envio rápido de comunicado oficial com selo ★ ADMIN, cópia de texto e eliminação com confirmação — a ligação ao chat só fica ativa enquanto esta sub-aba está aberta.',
      '⚡ Atalhos rápidos, Relatório e Consola Firebase (Resumo): novo KPI ao vivo de seguidores do Facebook, atalhos diretos para Sondagens, Chat, Facebook, Pack, Ferramentas e Patentes, cópia em 1 clique do link oficial e do relatório rápido, e ligações diretas para Firebase Console, Firestore, Auth e Faturação/Orçamentos.',
      '📡 Salas GPS, Sondagens e Diagnóstico melhorados: pesquisa e filtros por estado em Salas GPS e Sondagens, cópia de link de convite por sala, limpeza rápida de salas vazias/encerradas, resumo do projeto/catálogo e botão «Copiar diagnóstico».',
    ],
  },
  {
    version: '4.5.0',
    dateLabel: 'Versão anterior',
    title: 'Insígnias em Efeito 3D (599 Patentes) e Auditoria Completa de Abas',
    highlights: [
      '🎖️ Insígnias remodeladas em efeito 3D realista (todas as 599 patentes / 41 estruturas): platinas com relevo, borda biselada, costura dupla, textura de tecido nas vistas grandes, botão abobadado, estrelas facetadas, galões metálicos com brilho especular, divisas moldadas, losangos lapidados e emblemas esculpidos — 100% offline e compatível com exportação PNG/Stories.',
      '🗂️ Auditoria e reorganização de todas as abas: «Pack Comunidade» movido de Ferramentas para Comunidade → Pack (`Sondagens · Chat · Facebook · Pack · Novidades`), ligação externa JogarAirsoft.pt retirada da secção de GPS e colocada em Comunidade → Facebook (além de Sobre), «Barretes» movido para Consulta e Carreira (deixando 11 ferramentas puras em 2 + 3 + 6) e opções de GPS/Limpeza Local retiradas do cartão de Som do Quiz para um cartão próprio «GPS e Dados Locais» no Perfil.',
      '🧭 Correção no gesto de deslize e resumo em Sobre: deslizar em Chat, Facebook e Pack mantém o alinhamento correto em Comunidade; cartões de «O que a app faz» em Sobre agora incluem também Ferramentas e Comunidade.',
    ],
  },
  {
    version: '4.4.0',
    dateLabel: 'Versão anterior',
    title: 'Feed Oficial do Facebook em Comunidade, Seguidores ao Vivo e Avisos do Admin',
    highlights: [
      '📰 Novo separador «Facebook» dentro de Comunidade (Sondagens · Chat · Facebook · Novidades): liga diretamente o feed público oficial da página facebook.com/maybeagoe dentro da app, com aviso claro para modo offline ou bloqueadores de cookies/anúncios e botão rápido para abrir no Facebook.',
      '👥 Seguidores editáveis ao vivo no Admin: novo cartão «Página Facebook & Avisos» no painel Admin para atualizar o número de seguidores (com botões rápidos +10/+50/+100) — reflete imediatamente em Sobre e no Feed para todos os utilizadores sem precisar de republicar a app.',
      '📣 Avisos da Comunidade offline-friendly: o administrador pode publicar, fixar no topo e apagar avisos curtos (com ligação https:// opcional), sempre visíveis acima do feed mesmo sem internet ou com bloqueadores ativos, protegidos por regras de segurança Firestore publicadas.',
    ],
  },
  {
    version: '4.3.0',
    dateLabel: 'Versão anterior',
    title: 'Novo Tema Animado «Última Razão» (Padrão) e Comunidade Facebook em 23.510',
    highlights: [
      '🎯 Novo tema padrão animado «Última Razão» (11 temas no total): arte sniper Ghillie em movimento vivo suave (tipo GIF), reflexo ótico animado travado exatamente na lente da mira, raios de sol entre a copa da floresta, névoa a deslizar, pólen/esporos luminosos em profundidade (com reação suave ao rato no computador), anéis de mira discretos ao clicar, cantos táticos HUD e linha luminosa verde/vermelha de Portugal.',
      '👥 Comunidade Facebook atualizada: contador da página G.O.E: Última Razão PT atualizado para 23.510 seguidores (PT / EN / ES).',
      '⚡ Cache inteligente para o novo fundo: guardado localmente após o primeiro carregamento (CacheFirst) para abrir instantaneamente offline sem pesar o arranque inicial PWA.',
    ],
  },
  {
    version: '4.2.0',
    dateLabel: 'Versão anterior',
    title: 'Domínio Oficial patentesapp.net, App Muito Mais Rápida e Novas Opções GPS Tático',
    highlights: [
      '🌐 Domínio oficial consolidado em https://patentesapp.net/: ligações de partilha, cartões Stories, metadados SEO, tutorial de instalação e contadores alinhados para o endereço definitivo, com domínios Firebase verificados.',
      '⚡ Arranque e cache muito mais rápidos: removidos ~20 MB de ficheiros pesados do pré-carregamento inicial (capturas antigas e fundos de temas passados para cache sob demanda), Google Maps isolado fora do arranque e carregado apenas ao abrir o GPS ou Ferramentas (poupança direta no carregamento inicial), cache imutável de 1 ano para ficheiros otimizados e pré-ligação rápida ao Firebase.',
      '📍 Novas opções no GPS Tático («Onde Estou?»): indicador de qualidade do sinal (Excelente / Boa / Média / Fraca), botão para manter o ecrã ativo (Wake Lock), cópia de Relatório Tático completo (WGS84, DMS, UTM, altitude, velocidade, azimute, declinação, UTC e link), azimute magnético no rumo ativo, importação offline de ficheiros GPX (pontos e trilhos), botão «Regressar ao início», «Usar posição atual» no separador Ir para e limpeza confirmada de pontos.',
      '🛠️ Check-up completo e limpeza técnica: verificados domínios autorizados, regras Firestore, configuração Firebase, metadados e build/lint sem erros nem ligações antigas.',
    ],
  },
  {
    version: '4.1.0',
    dateLabel: 'Versão anterior',
    title: 'GPS Tático & Bússola Corrigida, Novas Definições, Modo Escuro Fixo e Mini-Jogos Melhorados',
    highlights: [
      '🧭 Bússola corrigida e estabilizada: cálculo de direção otimizado com suavização anti-oscilação e calibração mais fiável no telemóvel.',
      '📍 GPS Tático evoluído («Onde Estou?» e «Radar Equipa»): círculos de precisão, linhas de rumo tracejadas, ETA a pé, contra-azimute, pontos de referência guardados offline, gravador de percurso com exportação GPX e salto direto por coordenadas.',
      '🎨 Tema escuro de alto contraste consolidado: removido o botão de modo Dark/Claro redundante do cabeçalho, menu e Perfil, mantendo os 10 temas táticos mais nítidos e consistentes.',
      '⚙️ Novas definições no Perfil: opção de movimento reduzido (aplicada no arranque), formato de coordenadas preferido (WGS84 / DMS / UTM), unidade de velocidade (km/h, m/s ou nós) e limpeza local com confirmação para recordes e pontos GPS.',
      '🕹️ Todos os 9 mini-jogos melhorados: Tetris Tático (callouts, atraso de encaixe, micro-vibração e botões de segurar), Pinball Tático (rasto, combos, barra de força e Abanar), Verdadeiro/Falso e Batalha de Patentes (séries ×2/×3 e atalhos), Memória (destaque de erro, combo e barra X/6), Ordenar Hierarquia (contagem exata e código OTAN), Adivinha a Força e Quem Sou Eu? (barras de progresso, chama de série e teclas 1–4) e Bingo (linha vencedora destacada e pistas em PT/EN/ES), além da barra de recordes (X/9).',
    ],
  },
  {
    version: '4.0.0',
    dateLabel: 'Versão anterior',
    title: '10 Temas Táticos, Modo Escuro/Claro, Mais Transparência, Cliques Airsoft e Chat com Emojis',
    highlights: [
      '🪖 5 novos temas ligados à tropa e ao grupo (total 10): Camuflado, Deserto, Noite GOE, Naval (costa atlântica) e Ártico (serra nevada) — disponíveis no ícone de pincel e em Perfil.',
      '🌗 Novo botão rápido Escuro / Claro ao lado do seletor de temas (e dentro do menu e do Perfil) para alternar qualquer um dos 10 temas entre vidro escuro e vidro claro.',
      '🪟 Mais transparência no efeito vidro (glass) em todos os temas: cartões ligeiramente mais translúcidos e fundo mais visível atrás do conteúdo, mantendo contraste e leitura nítida.',
      '🎯 Contagem de cliques na comunidade externa JogarAirsoft.pt: acessos feitos em Ferramentas e Sobre passam a aparecer ao vivo no cartão de cliques e no painel Admin, com regras de segurança Firestore atualizadas e publicadas.',
      '😄 Chat da Comunidade melhorado: novo painel de emojis/smiles em 4 categorias (Expressões, Tático, Apoio e Bandeiras), botão rápido @Indicativo para responder a outros utilizadores, destaque seguro das menções e contador de mensagens em direto.',
      '🧭 Tutoriais, changelog e documentação atualizados para v4.0.0: Tour inicial, README, lista de funcionalidades e segurança sincronizados em PT / EN / ES.',
    ],
  },
  {
    version: '3.9.0',
    dateLabel: 'Versão anterior',
    title: 'Chat da Comunidade em Tempo Real, Polimento Profundo da UI e Caveira Minimalista',
    highlights: [
      '💬 Novo Chat da Comunidade em tempo real em Comunidade → Chat: qualquer utilizador pode ler as conversas e iniciar sessão com conta Google para escrever com indicativo personalizável (sem expor email), proteção anti-spam, eliminação pelo autor ou administrador e mensagens de erro limpas.',
      '📅 Experiência de chat refinada: separadores automáticos de data («Hoje», «Ontem», data), suavização nas margens superior/inferior, botão flutuante para descer até às mensagens mais recentes, esqueletos de carregamento e entrada animada das bolhas.',
      '✨ Polimento visual profundo em toda a app: tipografia equilibrada nos títulos (`text-wrap: balance`), foco visível para teclado (`focus-visible`), suavização de fontes, reflexo especular no topo da dock móvel e no separador ativo desktop, scrollbars discretas (incl. Firefox) e abertura animada nos cartões expansíveis.',
      '🧹 Interface mais limpa (menos caixas/cápsulas desnecessárias): etiquetas de país integradas no texto dos cartões de patentes, estado das sondagens e versão do changelog exibidos em tipografia limpa, barras de votação com gradiente suave e resposta tátil mais rápida em todos os botões.',
      '💀 Animação da caveira simplificada: removidos os anéis e a mira à volta, mantendo apenas a caveira minimalista exatamente no ponto onde clicas/tocas ao mudar de separador.',
    ],
  },
  {
    version: '3.8.0',
    dateLabel: 'Versão anterior',
    title: 'Tetris & Pinball Tático, Visual Moderno, App Mais Rápida e Animação Caveira no Toque',
    highlights: [
      '🕹️ 2 novos jogos arcade 100% offline dentro de Quiz → Minijogos divertidos (total 9 mini-jogos): Tetris Tático (7-bag, peça fantasma, Hold, próxima peça sempre visível no telemóvel, níveis e combos) e Pinball Tático (física 60fps com bumpers, slingshots, multiplicadores 2×–4×, Ball Save e flippers multi-toque).',
      '💀 Nova animação tática da caveira exatamente onde clicas/tocas ao mudar de aba (em vez de sempre no centro), adaptada a cada tema e respeitando movimento reduzido.',
      '✨ Visual mais moderno: barra inferior flutuante em vidro fosco no telemóvel, profundidade e brilho especular refinados nos cartões, scrollbars finas no computador e feedback tátil mais rápido nos botões.',
      '⚡ Mais velocidade e fluidez: pré-carregamento em segundo plano de todas as abas, folhas e jogos arcade para abertura instantânea, troca imediata de separadores sem atraso, cartões de patentes isolados na GPU (`content-visibility: auto`), pesquisa de favoritos O(1) e insígnias memoizadas.',
      '📊 Nova sondagem oficial de 2027 («Prioridades para 2027») com 4 opções em PT/EN/ES e regras de segurança Firestore atualizadas e publicadas.',
      '🛠️ Auditoria geral e correções: textos, metadados e política de privacidade atualizados para janeiro de 2027 (9 mini-jogos, 12 ferramentas e JogarAirsoft.pt), mensagens de erro Google claras no Radar GPS, modais/popovers alinhados aos 5 temas e ficheiros não usados removidos.',
    ],
  },
  {
    version: '3.7.0',
    dateLabel: 'Versão anterior',
    title: '5 Temas (incl. Caveira e Fim de Ano), 7 Mini-jogos, Tour v2, Admin e App 75% Mais Rápida',
    highlights: [
      '🎨 5 temas visuais selecionáveis pelo ícone de pincel no cabeçalho ou em Perfil: Fim de Ano (novo padrão sazonal com fogo de artifício em Lisboa, foguetes ao vivo, contagem decrescente 2027 e botão Foguetes), Glass, Glass Escuro, Caveira (arte de caveira e armas cruzadas, fibra de carbono, cantos táticos e brasas animadas) e Clássico.',
      '🥂 Mensagem especial única de «Boas Entradas e Feliz 2027!» ao abrir a app, com botão para disparar salvas de foguetes e atalho rápido para mudar de tema.',
      '🌓 Barras, modais e arranque 100% adaptados a cada tema: barra inferior do telemóvel, cabeçalhos, mini-barra tática ancorada sem cortes no iPhone/Android, sub-abas (`tablist`), modais (Tour e Aviso) e cor base PWA (`#0B0E1C`) acompanham fielmente o tema ativo, sem barras nem flash azul.',
      '⚡ Grande otimização de velocidade e fluidez: carregamento inicial mais de 75% mais leve (de 3,7 MB para 908 KB) com carregamento sob demanda das abas secundárias, modais e efeitos de Fim de Ano, cache independente para bibliotecas pesadas, apenas a imagem de fundo do tema ativo carregada e aceleração GPU nas barras fixas.',
      '🧭 Tour/Tutorial inicial atualizado para v2 (renderizado em portal acima de todas as camadas) já com os 5 temas e os 7 mini-jogos.',
      '🎮 7 novos mini-jogos offline dentro da aba Quiz com recordes guardados no dispositivo: Memória de Insígnias, Ordenar Hierarquia, Batalha de Patentes, Adivinha a Força, Verdadeiro ou Falso Rápido, Quem Sou Eu? (30/20/10) e Bingo de Siglas e Boinas.',
      '🎯 Nova ligação externa à comunidade JogarAirsoft.pt (link limpo sem rastreadores) em Ferramentas (Localização e Equipa) e Sobre, identificada como serviço externo independente.',
      '🛡️ Novo separador privado «Admin» em Mais (exclusivo para o administrador) com 6 painéis de gestão: KPIs principais, conversão e cliques, sondagens, salas Radar GPS, exportação CSV protegida e estado do sistema.',
      '📲 Detetor de instalações reforçado (escuta em tempo real do modo standalone, consentimento e confirmação de instalação do navegador) e regras de segurança Firestore revistas e publicadas.',
    ],
  },
  {
    version: '3.6.0',
    dateLabel: 'Versão anterior',
    title: 'Menu simplificado (5 abas), Traduções PT/EN/ES, Mini-guia GPS e UI polida',
    highlights: [
      '🌐 Auditoria completa das traduções (513/513 chaves em PT/EN/ES sem falhas nem variáveis trocadas) e localização total do Quiz em tempo real — incluindo Desafio do Dia, perguntas/explicações ao mudar de idioma a meio da ronda e mensagem «Desafiar um amigo».',
      '🖼️ Todos os cartões partilháveis (Stories PNG — Quiz, Comparador, Perfil e Ficha de Patente) agora respeitam o idioma ativo (PT/EN/ES), e o cartão de Ficha de Patente foi atualizado para Azul-aço com «11 Países · 41 Estruturas».',
      '🧭 Navegação reorganizada de 9 para 5 abas principais sem scroll lateral no telemóvel: Patentes (Patentes / Comparar), Quiz, Ferramentas, Comunidade (Sondagens / Novidades) e Mais (Sobre / Perfil / Instalar App).',
      '👤 Perfil movido para dentro da aba «Mais» (junto a Sobre e Instalar App), deixando a aba Quiz mais limpa e direta.',
      '📣 Novo aviso «Novo Menu · 9 → 5 Abas» (PT/EN/ES) mostrado automaticamente uma vez a quem já usava a app, explicando onde ficou cada secção com clique direto para abrir.',
      '📡 Novo botão flutuante «Como funciona?» dentro do Radar GPS com mini-tutorial interativo de 5 passos sobre login Google, código de sala, consentimento GPS e estados táticos.',
      '✨ Polimento visual da UI: imagem de fundo mais visível (50%), emblema «GRUPO OPERAÇÕES ESPECIAIS» perfeitamente centrado no cabeçalho móvel, efeito vidro translúcido, sub-abas acessíveis (`tablist`) e título dinâmico no topo do telemóvel.',
      '🔄 Tour inicial de boas-vindas atualizado para refletir a nova organização em 5 abas.',
    ],
  },
  {
    version: '3.5.0',
    dateLabel: 'Versão anterior',
    title: 'Radar GPS, «Onde Estou?», Tour de Boas-vindas e Azul-aço mais claro',
    highlights: [
      '🧭 Novo tour interativo de boas-vindas (10 passos em PT/EN/ES) que abre automaticamente na primeira visita e percorre todas as opções da app, com atalhos diretos e botões «Tour da App» / «Rever Tour da App» em Tutorial e Sobre.',
      '🎨 Paleta Azul-aço atualizada para um tom mais claro e luminoso (#26496B / #335F88 / #74B4ED) em toda a interface, barra tática, modais, cartões de partilha e manifesto PWA.',
      '📍 Nova opção «Onde Estou?» sempre acessível na barra tática do topo e em Ferramentas — abre o mapa exatamente onde te encontras (sem conta nem sala), com coordenadas WGS84, DMS e UTM, precisão, altitude e partilha rápida.',
      '📡 Novo módulo «Radar GPS» em Ferramentas para acompanhar a localização da tua equipa em tempo real sobre Google Maps (Satélite, Mapa e Terreno).',
      '🔐 Salas privadas protegidas por código de convite de 8 caracteres (com link direto `?tab=tools&tool=radar&room=CÓDIGO`), autenticação Google verificada e zero exposição de email ou foto.',
      '🧭 Distância e azimute (graus e mils OTAN) em tempo real para cada elemento, precisão GPS (±m), velocidade, última atualização e atalho para copiar coordenadas ou abrir no Google Maps.',
      '🚦 Estados táticos rápidos por elemento (OK, Mover, Hold, SOS com destaque pulsante e Pausa), indicativo/função personalizável e nota curta.',
      '✅ Partilha estritamente opcional com consentimento explícito e revogável, pausa instantânea, controlo de sala pelo criador (fechar/reabrir/remover/apagar) e uso recomendado para airsoft, caminhadas e treino informal.',
    ],
  },
  {
    version: '3.4.0',
    dateLabel: 'Versão anterior',
    title: 'Grande Expansão Internacional — 11 países, 41 estruturas, 599 postos e 32 unidades especiais',
    highlights: [
      '🌍 +21 novas estruturas e +286 novos postos em 7 novos países (passando de 20 para 41 estruturas, de 313 para 599 postos e de 4 para 11 países).',
      '🇵🇹 Portugal (+2): Guarda Prisional (DGRSP / GISP, 8 categorias) e Bombeiros Voluntários (8 postos).',
      '🇧🇷 Brasil (+3): Polícia Federal (COT, 7 cargos), Polícia Rodoviária Federal (GRR, 5 cargos) e Corpo de Bombeiros Militar (13 patentes).',
      '🇪🇸 Espanha (+2): Armada Española (FGNE, 18 postos) e Ejército del Aire y del Espacio (EZAPAC, 17 postos).',
      '🇺🇸 Estados Unidos (+1 ramo + Warrant Officers): US Coast Guard (MSRT, 18 postos) e os escalões Warrant Officer (WO1–CW5 / CWO2–CWO5) em US Army, US Navy e US Marines (+14 postos).',
      '🇬🇧🇫🇷🇮🇹🇩🇪 Europa (+10): Reino Unido (British Army, Royal Navy, Royal Air Force), França (Armée de Terre, Gendarmerie, RAID), Itália (Carabinieri, Esercito) e Alemanha (Bundeswehr, GSG 9).',
      '🇦🇴🇨🇻🇲🇿 PALOP (+3): Forças Armadas Angolanas (FAA), Forças Armadas de Cabo Verde (FA) e Forças Armadas de Defesa de Moçambique (FADM).',
      '🛡️ +15 novas unidades de operações especiais no Glossário (total 32): GISP, COT, GRR, FGNE, EZAPAC, MSRT, SAS, SBS, GIGN, 2e REP, RAID, GIS, Col Moschin, KSK e GSG 9.',
      '🧭 Interface atualizada para navegar dinamicamente por todos os 11 países (Patentes, Comparador, Quiz, Flashcards, Glossário, Protocolo e Sobre) com cartões de partilha e manifesto PWA sincronizados.',
    ],
  },
  {
    version: '3.3.0',
    dateLabel: 'Versão anterior',
    title: 'Ótica (MOA/MRAD), Checklist de Concursos, Bónus no Pack, Sondagens e Passos Automáticos',
    highlights: [
      '🎯 Nova ferramenta offline «Ótica (MOA / MRAD)»: alvo interativo, conversão angular e cálculo de cliques em elevação e deriva para tiro desportivo, airsoft e óticas legais.',
      '✅ Nova «Checklist de Concursos» offline em Ferramentas para GNR, PSP e Forças Armadas, com barra de progresso, lembretes pessoais e gravação local no dispositivo.',
      '🏆 Pack da Comunidade ampliado com 4 recompensas bónus desbloqueadas pelo progresso no Quiz e no Desafio do Dia: stickers animados «Bravo Zulu» (10/10), «Veterano» (50 acertos), «Foco 7D» (7 dias seguidos) e fundo «Insígnia de Honra» (25 acertos).',
      '📊 Duas novas sondagens comunitárias abertas: escolha do próximo país/força (Reino Unido, França, Itália ou Alemanha) e próximas frases para o Pack de GIFs e Stickers.',
      '👟 Contador de passos passa a ativar automaticamente no Android (quando há sensor disponível e sem pausa manual) e o aviso inicial inclui agora dica rápida para o iPhone.',
      '🧭 Abertura direta no guia Android ao entrar pelo link do navegador com atalho rápido «Explorar Patentes», «Aviso de Projeto Independente e Não Oficial» expandido por defeito em Sobre e contador da página G.O.E atualizado para 20.402 seguidores.',
      '🔗 Textos da app, manifesto PWA e pré-visualização de partilha (`index.html`) sincronizados para 313 postos, 20 estruturas e 4 países (Portugal, Brasil, Espanha e Estados Unidos).',
    ],
  },
  {
    version: '3.2.0',
    dateLabel: 'Versão anterior',
    title: 'Estados Unidos (20 estruturas / 313 postos), Barra Tática, Pack da Comunidade e Visual Minimizável',
    highlights: [
      '🇺🇸 Estados Unidos adicionados (+4 ramos, 79 postos): US Army, US Navy, US Air Force e US Marines — incluindo unidades especiais (Navy SEALs, Green Berets, Rangers e MARSOC), passando para 20 estruturas e 313 postos no total.',
      'Nova barra tática compacta centrada no topo (visível em todas as abas): bússola (graus, mils OTAN e ajuste manual), contador de passos diário (km e kcal), estado do tempo (Open-Meteo com botão GPS e cache offline) e horas locais.',
      'Novo «Pack da Comunidade» em Ferramentas (exclusivo para a app instalada): 6 stickers animados originais (.gif e .png transparente) e 3 fundos de ecrã verticais (1080×1920) com marca discreta PostosPT · Última Razão.',
      'Visual mais limpo e blocos minimizáveis em toda a aplicação: aviso legal, descrição, 20 forças (e cada país), efeméride, faixas de comparação, sondagens antigas, estatísticas, perfil, novidades antigas e tutorial abrem agora recolhidos.',
      'Tutorial interativo da barra inferior deslizante no telemóvel, aviso flutuante discreto à entrada (que some ao deslizar), setas douradas nos cantos do menu e rótulo compacto «Sondagens» no ecrã móvel.',
      'Aviso flutuante de projeto independente e não oficial ao abrir a aplicação (com atalho direto para o Pack Comunidade), interruptor para ativar/desativar estatísticas anónimas no Sobre e nota orientativa nas ferramentas.',
      'Contador de seguidores da página G.O.E no Facebook atualizado para 20.402 seguidores.',
    ],
  },
  {
    version: '3.1.0',
    dateLabel: 'Versão anterior',
    title: 'Nova aba «Ferramentas» (7 módulos offline) e Efemérides «Neste Dia»',
    highlights: [
      'Calculadora de Provas Físicas (PAF) para Exército, Marinha, Força Aérea, GNR e PSP com estimativa de nota (0–20) e estado Apto/Inapto.',
      'Simulador de Barretes e Condecorações portuguesas com ordem de precedência automática e exportação em PNG.',
      'Kit de Terreno offline: alfabeto fonético NATO, Código Morse com áudio, conversor de unidades (nós, NM, pés, mils) e coordenadas WGS84 (DMS e UTM).',
      'Dicionário instantâneo de 55+ siglas e acrónimos (EMGFA, UEP, CFT, NEP, RDM, SIOPS, EOD, etc.) com filtros por área.',
      'Guia visual de Boinas (SVG), Cursos/Especialidades e lemas oficiais + Toques de Clarim sintetizados offline (Alvorada, Silêncio, Sentido, Continência, Rancho) e protocolo de bandeiras.',
      'Modo Estudo para Concursos (GNR / PSP / FA) com perguntas sobre Orgânica, Constituição (CRP), Hierarquia e Cultura Geral.',
      'Cartão discreto de Efemérides («Neste Dia») no topo da aba Patentes com datas históricas das Forças Armadas e de Segurança.',
    ],
  },
  {
    version: '3.0.0',
    dateLabel: 'Versão anterior',
    title: 'PostosPT v3.0 Estável — PT / EN / ES completo e polimento final',
    highlights: [
      'Saída oficial da fase Beta: as 16 forças, 234 postos, PWA offline, Comparador, Quiz, Sondagens, Estatísticas, Tutorial e Changelog consolidados na v3.0.0 estável.',
      'Cobertura multilingue completa (PT / EN / ES) estendida às ilustrações do tutorial, glossário OTAN, guia de Protocolo, Unidades Especiais, descrições de forças, links da comunidade, conquistas, subcategorias/notas de patentes e histórico de versões.',
      'Guia de instalação verificado para Android (Chrome) e iPhone (Safari), aviso flutuante de novas atualizações e funcionamento 100% offline.',
      'Os títulos oficiais das patentes e descrições regulamentares permanecem no idioma original para manter rigor histórico e militar.',
    ],
  },
  {
    version: '2.9.0',
    dateLabel: 'Atualização anterior',
    title: 'Idioma da aplicação: Português, Inglês e Espanhol (PT / EN / ES)',
    highlights: [
      'Novo seletor de idioma no topo da aplicação (desktop e telemóvel) e na aba Perfil para alternar instantaneamente entre 🇵🇹 Português, 🇬🇧 English e 🇪🇸 Español.',
      'Todos os menus, abas, botões, filtros, alertas, estatísticas, tutorial, glossário e perguntas/explicações dinâmicas do Quiz adaptam-se ao idioma escolhido.',
      'Os nomes oficiais das patentes e instituições permanecem autênticos para manter rigor histórico e militar.',
      'Preferência guardada automaticamente no dispositivo e 100% compatível com o modo offline.',
    ],
  },
  {
    version: '2.8.0',
    dateLabel: 'Atualização anterior',
    title: '6 melhorias: ícone Azul-aço, cliques dos links, Quiz por país, Unidades Especiais, Desafiar amigo e Partilhar comparação',
    highlights: [
      'Novo ícone oficial do PostosPT atualizado para Azul-aço tático com escudo dourado (a combinar com o novo tema).',
      'Cliques nos links da comunidade em tempo real em «Sondagens e Estatísticas» (Facebook, Messenger, TikTok, Discord Base Gaming e GitHub).',
      'Filtro por país no Quiz (Todos PT·BR·ES, só Portugal, só Brasil ou só Espanha) para treinar sem confundir nomes parecidos.',
      'Novo separador «Unidades» no Glossário com mini-guia das forças especiais (GOE, CTOE, DAE, CMD, GIOE, NOTP, BOPE, COTE, GRUMEC, PARA-SAR, GEO, UEI e MOE).',
      'Novo botão «Desafiar um amigo» no final do Quiz para copiar a tua pontuação e link direto para o Discord ou Facebook.',
      'Novo botão «Partilhar (Stories)» no Comparador para gerar uma imagem vertical lado a lado de 2 ou 3 forças (e cartão do Quiz atualizado em Azul-aço).',
    ],
  },
  {
    version: '2.7.4',
    dateLabel: 'Atualização anterior',
    title: 'Novo tema Azul-aço tático e reorganização da navegação',
    highlights: [
      'Visual da aplicação atualizado de verde-oliva para Azul-aço tático (#1E3448 / #27425B / #5B9BD5), mantendo o dourado nos destaques, verde-esmeralda no Brasil e vermelho-bordo em Espanha.',
      'Barra de navegação reorganizada: Patentes · Comparar · Quiz · Perfil · Sondagens e Estatísticas · Tutorial · Novidades · Sobre.',
    ],
  },
  {
    version: '2.7.3',
    dateLabel: 'Atualização anterior',
    title: 'Painel de estatísticas de visitas na aba Sondagens e Estatísticas',
    highlights: [
      'Aba renomeada para «Sondagens e Estatísticas» e adicionado o cartão «Estatísticas de Visitas» com 4 indicadores: Visitas (últimos 7 dias), Erros, Dia mais forte e Países.',
      'Gráfico interativo de visitas por dia (toca ou passa o rato num ponto para ver o valor exato), grelha de erros por dia e origem estimada por país.',
      'Parte da base histórica do relatório inicial (26–27 dez · 196 visitas, Portugal) e atualiza ao vivo com cada nova visita anónima ao abrir o link (1 visita por sessão).',
    ],
  },
  {
    version: '2.7.2',
    dateLabel: 'Atualização anterior',
    title: 'Aviso de instalação direto na aba principal (e deteção do Facebook)',
    highlights: [
      'Adicionado um banner discreto e fechável no topo da aba Patentes para instalar o PostosPT no telemóvel (esconde-se automaticamente quando já está instalado).',
      'Deteta automaticamente quando o link é aberto dentro do Facebook, Messenger, Instagram ou TikTok e avisa para abrir no Chrome ou Safari antes de instalar (com botão rápido «Copiar link»).',
      'Ajustes visuais no telemóvel para o seletor de países (Todos / Portugal / Brasil / Espanha) e contadores não ficarem cortados.',
    ],
  },
  {
    version: '2.7.1',
    dateLabel: 'Atualização anterior',
    title: 'Novo ícone oficial da aplicação (PostosPT)',
    highlights: [
      'Substituído o ícone azul antigo por um novo emblema oficial em verde-oliva escuro com escudo, três divisas e estrela dourada.',
      'Atualizados todos os formatos de ícone para Android (maskable), iPhone (Apple Touch Icon), atalhos e favicon.',
      'Se ainda vires o ícone azul antigo no ecrã inicial, desinstala a app e volta a instalá-la para atualizar o ícone (podes guardar o teu progresso antes com o código de backup no Perfil).',
    ],
  },
  {
    version: '2.7.0',
    dateLabel: 'Atualização anterior',
    title: '7 novas forças (Portugal, Brasil e Espanha) — 16 estruturas e 234 postos',
    highlights: [
      '🇵🇹 Portugal (+2): adicionadas Polícia Judiciária (PJ, 7 cargos/categorias) e Polícia Marítima (PM, 9 postos), passando a 9 estruturas portuguesas.',
      '🇧🇷 Brasil (+2): adicionadas Marinha do Brasil (Fuzileiros / GRUMEC, 17 postos) e Força Aérea Brasileira (PARA-SAR, 17 postos), passando a 4 estruturas brasileiras.',
      '🇪🇸 Espanha (+3): adicionadas Guardia Civil (17 postos), Policía Nacional — GEO (7 postos) e Ejército de Tierra (19 postos), com destaque visual próprio em vermelho-bordo.',
      'Separador de países, Comparador, Quiz, Flashcards, Glossário OTAN e Sobre atualizados para distinguir claramente Portugal (🇵🇹 dourado/oliva), Brasil (🇧🇷 verde-esmeralda) e Espanha (🇪🇸 vermelho-bordo).',
    ],
  },
  {
    version: '2.6.3',
    dateLabel: 'Atualização anterior',
    title: 'Nova ligação para o Discord (Base Gaming)',
    highlights: [
      'Adicionado o servidor Discord · Base Gaming às ligações de Redes Sociais & Comunidade (na aba Sobre) e aos botões rápidos da capa inicial (Patentes).',
    ],
  },
  {
    version: '2.6.2',
    dateLabel: 'Atualização anterior',
    title: 'Aviso automático quando há uma nova atualização',
    highlights: [
      'Sempre que houver uma nova versão disponível, aparece agora uma mensagem flutuante em qualquer aba da app com botão «Atualizar» e opção de fechar.',
      'Verificação automática silenciosa ao abrir a app, ao voltar a ela ou ao recuperar ligação à internet, além de um ponto dourado discreto na aba Novidades.',
    ],
  },
  {
    version: '2.6.1',
    dateLabel: 'Atualização anterior',
    title: 'Reorganização das abas «Sobre» e «Novidades»',
    highlights: [
      'Movidos para a aba «Sobre» os cartões de Redes Sociais & Comunidade (com botão «Copiar link da app» e atalho para o Glossário OTAN), aviso «Projeto independente e não oficial» (agora com Portugal e Brasil incluídos) e o contador «Instalações da aplicação».',
      'A aba «Novidades» ficou mais limpa e focada apenas no Changelog, lista de opções da app e botão «Procurar atualizações».',
    ],
  },
  {
    version: '2.6.0',
    dateLabel: 'Atualização anterior',
    title: 'Nova aba «Sondagens» com resultados públicos visíveis para todos',
    highlights: [
      'Nova aba «Sondagens» na navegação principal com estilo de votação em direto, barras de percentagem e contagem total visíveis para todos os utilizadores.',
      'Incluída a sondagem do canal Última Razão • Quartel-General (Messenger) com os votos iniciais (87 / 44 / 33) e soma automática dos novos votos da aplicação.',
      'Votação anónima e simples (1 voto por dispositivo por sondagem), com gestão segura (criar novas sondagens, adicionar opções, encerrar/reabrir ou apagar) reservada ao administrador via Google.',
      'Barra de navegação inferior no telemóvel agora desliza horizontalmente para acomodar todas as 8 abas sem cortar texto.',
    ],
  },
  {
    version: '2.5.2',
    dateLabel: 'Atualização anterior',
    title: 'Contador público e anónimo de instalações (a funcionar em tempo real)',
    highlights: [
      'Adicionado novamente o cartão «Instalações da aplicação» em Novidades (e resumo rápido em Tutorial), ligado diretamente à base de dados.',
      'Corrigida a leitura e o registo atómico por dispositivo: cada aparelho instalado é contado apenas uma vez, com reenvio automático se instalar offline.',
      'Estado honesto em ecrã (Sincronizado, Offline ou Erro) com botão «Atualizar» e aviso claro sobre iPhone/Safari.',
    ],
  },
  {
    version: '2.5.1',
    dateLabel: 'Atualização anterior',
    title: 'Separação visual clara entre Portugal (🇵🇹) e Brasil (🇧🇷)',
    highlights: [
      'Aba Patentes agora tem filtro por país (Todos / Portugal / Brasil) e blocos separados: Portugal a dourado/oliva e Brasil em destaque verde-esmeralda.',
      'Todas as fichas, cartões de patente, Comparar, Quiz (incluindo duelos), Flashcards, Glossário e Sobre exibem agora a bandeira e sigla do país (PT / BR) para nunca confundir postos com o mesmo nome.',
    ],
  },
  {
    version: '2.5.0',
    dateLabel: 'Atualização anterior',
    title: 'Novas forças brasileiras: Exército Brasileiro (Forças Especiais) e BOPE + tema verde mais claro',
    highlights: [
      'Adicionado o Exército Brasileiro (EB · Forças Especiais e Comandos) com 17 patentes de Marechal a Soldado.',
      'Adicionado o BOPE (PMERJ · Operações Especiais do Brasil) com 13 patentes, base preta tática e emblema estilizado da Caveira.',
      'Identificador visual «Que patente vi?» atualizado com o filtro de cor Preto (BOPE) e símbolo Caveira.',
      'Novo tema visual verde-oliva mais clarinho para maior leveza e conforto de leitura.',
    ],
  },
  {
    version: '2.4.1',
    dateLabel: 'Atualização anterior',
    title: 'Nova aba dedicada «Sobre» com objetivo e resumo completo da app',
    highlights: [
      'Nova aba «Sobre» na navegação principal a explicar o objetivo do PostosPT, as 7 forças incluídas e tudo o que a aplicação faz num só sítio.',
      'Descrição oficial da app atualizada com todas as novidades até à v2.4.1 (e sem a referência antiga aos Bombeiros Voluntários).',
    ],
  },
  {
    version: '2.4.0',
    dateLabel: 'Atualização anterior',
    title: 'Conquistas, modo «Qual é o superior?», Protocolo, partilha de Perfil e som/vibração',
    highlights: [
      'Novas Conquistas e Medalhas no Perfil (9 medalhas colecionáveis com barra de progresso).',
      'Novo modo de Quiz «Qual é o superior?» (10 duelos frente a frente entre patentes da mesma força ou de forças diferentes).',
      'Novo atalho «Favoritos» no Quiz para treinar exclusivamente os postos guardados.',
      'Novo separador «Protocolo» no Glossário OTAN com formas de tratamento, precedência geral entre forças e regras básicas de continência.',
      'Novo botão «Partilhar patente (Stories)» no Perfil para gerar uma imagem vertical com o teu nível, insígnia e recordes.',
      'Efeitos sonoros e vibração tátil opcionais no Quiz (ativar/desativar no Perfil ou no topo do Quiz).',
    ],
  },
  {
    version: '2.3.1',
    dateLabel: 'Atualização anterior',
    title: 'Dicas de uso, FAQ no Tutorial e botão para copiar link da app',
    highlights: [
      'Aba Tutorial enriquecida com 3 dicas rápidas («Como usar a app») e secção expansível «Problemas comuns» (FAQ).',
      'Novo botão «Copiar link da app» no separador Novidades para partilhar rapidamente o PostosPT com amigos e grupos.',
    ],
  },
  {
    version: '2.3.0',
    dateLabel: 'Atualização anterior',
    title: 'Nova aba dedicada Tutorial e limpeza de Novidades',
    highlights: [
      'Nova aba «Tutorial» na navegação principal com guia visual passo a passo para Android (Chrome) e iPhone (Safari), incluindo o aviso para escolher «Instalar aplicação» em vez de criar atalho.',
      'Remoção da contagem anónima de instalações e do bloco de instalação duplicado em Novidades (ficou tudo organizado na aba Tutorial).',
    ],
  },
  {
    version: '2.2.2',
    dateLabel: 'Atualização anterior',
    title: 'Ligações rápidas na capa (Facebook e TikTok) e Changelog a amarelo',
    highlights: [
      'A capa inicial de Patentes passou a ter botões de ligação rápida para o grupo no Facebook (Página G.O.E) e para o TikTok (@g.o.e.tuga).',
      'Changelog e lista de opções em Novidades atualizados com letras amarelas para maior destaque e leitura.',
    ],
  },
  {
    version: '2.2.1',
    dateLabel: 'Atualização anterior',
    title: 'Guia de instalação no telemóvel e instalações em Novidades',
    highlights: [
      'Novo guia passo a passo «Como instalar corretamente no telemóvel» em Novidades (abrir no Google Chrome, aviso para escolher «Instalar aplicação» em vez de criar atalho e nota sobre atualizações automáticas).',
      'Secção «Instalações da aplicação» (contador anónimo e botão de instalação) movida do Perfil para o separador Novidades.',
    ],
  },
  {
    version: '2.2.0',
    dateLabel: 'Atualização anterior',
    title: 'Desafio do dia, filtros de treino, partilha de ficha e cópia de segurança',
    highlights: [
      'Novo Desafio do dia no Quiz (uma pergunta diária igual para todos) com contador de dias seguidos no Quiz e no Perfil.',
      'Filtro por categoria (Oficiais, Sargentos / Chefes, Praças / Base) além da força no Quiz e nos Flashcards.',
      'Modo «Ver insígnia em ecrã inteiro» dentro de qualquer ficha de posto para facilitar a comparação direta.',
      'Novo botão «Partilhar ficha» em cada posto para gerar uma imagem vertical (Stories) com insígnia, tratamento e código OTAN.',
      'Cópia de segurança do progresso sem conta no Perfil (exportar e importar código para mudar de telemóvel sem perder dados).',
    ],
  },
  {
    version: '2.1.0',
    dateLabel: 'Atualização anterior',
    title: 'Verificação de atualizações, foco nas 7 estruturas e modo escuro fixo',
    highlights: [
      'Novo botão «Procurar atualizações» no separador Novidades, com estado em tempo real e botão «Atualizar agora» quando há uma nova versão pronta.',
      'Categoria Bombeiros Voluntários removida dos filtros, catálogo, glossário e cartão de partilha (7 estruturas e 111 postos no total).',
      'Tema militar escuro fixo, removendo o modo claro e o botão de alternância de aparência.',
      'Remoção da opção de reportar erro e reforço do aviso de projeto independente e não oficial (sem ligação às forças apresentadas).',
    ],
  },
  {
    version: '2.0.0',
    dateLabel: 'Atualização anterior',
    title: 'Novidades, comunidade, modos de estudo e identificador visual',
    highlights: [
      'Novo separador dedicado Novidades com Redes Sociais & Comunidade (Página G.O.E, Canal Quartel-General, TikTok e GitHub), aviso de projeto independente e Changelog.',
      'Cartão de resultado do Quiz (formato Stories 1080×1920) pronto a partilhar ou guardar.',
      'Sistema de patente no Perfil com 13 níveis (de Recruta até General) conforme os acertos no quiz.',
      'Novos modos de treino: Morte Súbita, Contra-Relógio (60s), Flashcards viráveis e Rever pontos fracos.',
      'Identificador visual «Que patente vi?» por cor do fundo, elemento principal e símbolos adicionais.',
      'Forma de tratamento habitual em cada ficha de posto e mini-glossário OTAN (OF/OR) com siglas das 7 forças.',
      'Foto de capa em destaque no topo de Patentes, fundo atmosférico discreto e imagem de pré-visualização ao partilhar o link (com cache offline).',
      'Contador anónimo e público de instalações da aplicação visível para todos no Perfil.',
    ],
  },
  {
    version: '1.0.0',
    dateLabel: 'Versão base',
    title: 'Guia completo offline de patentes e hierarquias',
    highlights: [
      'Catálogo com 111 postos distribuídos por 7 estruturas: Exército, Marinha, Força Aérea, PSP, GNR, Bombeiros Sapadores e Proteção Civil (ANEPC).',
      'Insígnias vetoriais (SVG) com pesquisa global por nome ou código OTAN e filtros por categoria e favoritos.',
      'Comparador de equivalências lado a lado para 2 ou 3 forças em 6 escalões.',
      'Quiz clássico de 10 perguntas (Insígnia → Posto e Equivalências) com recordes guardados no dispositivo.',
      'Tema militar escuro, favoritos locais e suporte PWA para instalação e consulta offline.',
    ],
  },
];

export const FEATURE_DIRECTORY: FeatureDirectoryGroup[] = [
  {
    section: 'Patentes (Explorar)',
    items: [
      'Foto de capa com ligações rápidas para o Facebook (Página G.O.E), TikTok (@g.o.e.tuga) e Discord · Base Gaming',
      'Filtro por país (Todos / 15 países: PT, BR, ES, EUA, UK, FR, IT, DE, AO, CV, MZ, GW, ST, TL e UA) com cores e bandeiras próprias',
      'Pesquisa global por nome, código OTAN, função ou força (índice otimizado)',
      'Filtro por força (61 estruturas e 796 postos no total em 15 países)',
      'Filtros por categoria adaptados a cada instituição e filtro só de Favoritos',
      'Identificador visual «Que patente vi?» (cor incl. Preto BOPE, elemento e símbolo incl. Caveira)',
      'Atalho rápido para o Glossário OTAN (OF/WO/OR), 32 Unidades Especiais, siglas das 61 forças e Protocolo',
      'Barra tática compacta no topo com bússola, contador de passos, meteorologia e horas',
    ],
  },
  {
    section: 'Ficha de detalhe do posto',
    items: [
      'Insígnia vetorial ampliada com visualização em ecrã inteiro',
      'Botão «Partilhar ficha» que gera imagem vertical (Stories) do posto',
      'Descrição completa, nota adicional e tratamento habitual (ex.: Meu Capitão, Sr. Chefe)',
      'Código OTAN (ou Civil / SCOS) e posição na hierarquia da força',
      'Equivalências aproximadas clicáveis noutras forças',
      'Guardar nos favoritos e navegar rapidamente para o posto acima/abaixo',
    ],
  },
  {
    section: 'Comparar Forças',
    items: [
      'Comparação lado a lado de 2 ou 3 forças em simultâneo entre os 15 países incluídos',
      'Botão «Partilhar (Stories)» para gerar imagem vertical da comparação',
      'Agrupamento em 6 escalões hierárquicos/protocolares',
      'Filtro por categoria (Tudo, Oficiais, Sargentos / Chefes, Praças / Base)',
    ],
  },
  {
    section: 'Quiz, Mini-jogos e Estudo',
    items: [
      'Desafio do dia (igual para todos) com contador de dias seguidos',
      'Filtro por país (Todos / 15 países), força e categoria',
      'Insígnia → Posto e Equivalências (rondas de 10 perguntas)',
      'Modo «Qual é o superior?» (10 duelos frente a frente entre patentes)',
      'Morte Súbita (joga até ao primeiro erro) e Contra-Relógio (60s)',
      '9 mini-jogos com Top 10 Global e painel unificado «Ranking Top 10» (Tetris 3D, Pinball 3D, Memória, Ordenar Hierarquia, Batalha, Adivinha a Força, Verdadeiro/Falso, Quem Sou Eu? e Bingo de Siglas)',
      'Flashcards, Quiz dos Favoritos e Rever pontos fracos',
      'Efeitos sonoros e vibração tátil opcionais durante o Quiz',
      'Partilhar resultado (Stories) e botão «Desafiar um amigo»',
    ],
  },
  {
    section: 'Ferramentas (11 módulos organizados)',
    items: [
      'Localização e Equipa (GPS): Onde Estou? (mapa instantâneo com WGS84, DMS, UTM, qualidade de sinal, Wake Lock, Relatório Tático, GPX e «Regressar ao início») e Radar GPS em tempo real',
      'Cálculo e Terreno (offline): Calculadora PAF, Kit de Terreno (NATO, Morse, WGS84/UTM) e Ótica (MOA / MRAD)',
      'Consulta e Carreira (offline): Siglas, Boinas & Cursos, Toques & Bandeira, Simulador de Barretes, Concursos e Checklist',
    ],
  },
  {
    section: 'Comunidade: Sondagens, Chat, Facebook, Pack e Admin Privado',
    items: [
      'Separador Facebook com feed oficial (facebook.com/maybeagoe), seguidores editáveis ao vivo no Admin, avisos offline e ligação externa JogarAirsoft.pt',
      'Separador Pack com GIFs animados, Stickers PNG transparentes, fundos verticais e 4 recompensas bónus do Quiz',
      'Chat da Comunidade em tempo real (Firebase) com login Google, indicativo personalizável sem expor email, emojis/smiles, menções @indicativo, separadores de data e proteção anti-spam',
      'Resultados públicos com contagem de votos e barras de percentagem em tempo real',
      'Votação anónima sem conta (1 voto por dispositivo por sondagem)',
      'Sondagem principal sincronizada com os votos iniciais do canal Messenger e sondagem Prioridades 2027',
      'Separador privado «Admin» (em Mais) com KPIs, visitas, cliques (incl. JogarAirsoft.pt), gestão de sondagens, salas GPS e exportação CSV',
    ],
  },
  {
    section: 'Perfil e Temas (em Mais)',
    items: [
      'Seletor de 11 temas visuais animados em WebP otimizado (Última Razão, Fim de Ano, Glass, Glass Escuro, Caveira, Camuflado, Deserto, Noite GOE, Naval, Ártico e Clássico) com transições direcionais entre abas',
      'Patente do Perfil com 13 níveis, XP de Carreira unificado (Quiz + Arcade + Estudo + Sequência) e cartão partilhável (Stories)',
      'Conquistas e Medalhas (14 marcos colecionáveis com progresso)',
      'Sincronização na Nuvem opcional via Google (privada, sem expor email) para favoritos, sequência e recordes',
      'Sequência do Desafio do dia, favoritos e recordes de todos os modos',
      'Interruptores de efeitos sonoros, vibração tátil, gestos tácteis e movimento reduzido',
      'Cartão dedicado «GPS e Dados Locais» (formato WGS84/DMS/UTM, velocidade e limpeza confirmada de recordes/pontos GPS)',
      'Cópia de segurança sem conta (exportar e importar código de progresso)',
      'Reposição de dados locais',
    ],
  },
  {
    section: 'Novidades (Changelog)',
    items: [
      'Botão «Procurar atualizações» para verificar novas versões da app',
      'Histórico de versões (Changelog a amarelo) e lista completa de opções da app',
    ],
  },
  {
    section: 'Tutorial (Instalação)',
    items: [
      'Aba dedicada com guia visual passo a passo para Android (Chrome) e iPhone (Safari)',
      'Aviso destacado para escolher «Instalar aplicação» em vez de criar atalho',
      'Guia rápido «Como usar a app» (identificador visual, Desafio do dia e cópia de segurança)',
      'Secção «Problemas comuns» (FAQ) e botão direto de instalação',
    ],
  },
  {
    section: 'Sobre (Objetivo & Redes)',
    items: [
      'Explicação clara do objetivo do PostosPT e resumo de todas as funcionalidades com atalhos',
      'Redes Sociais & Comunidade (Página G.O.E, Canal Quartel-General, TikTok, Discord Base Gaming, GitHub e ligação externa JogarAirsoft.pt), botão «Copiar link da app» e Glossário OTAN',
      'Aviso claro de projeto independente e não oficial (15 países incluídos)',
      'Lista minimizável das 61 estruturas incluídas (796 postos em 15 países)',
      'Interruptor de privacidade para estatísticas anónimas, nota orientativa de calculadoras e política de privacidade RGPD/LGPD',
    ],
  },
  {
    section: 'PWA e Modo Offline',
    items: [
      'Instalável no ecrã inicial (Android/Chrome e instruções para iOS/Safari)',
      'Atalhos rápidos da app para Patentes, Comparar e Quiz',
      'Consulta de patentes, insígnias, capa, comparador e quiz sem internet',
      'Aviso automático quando o dispositivo fica offline',
      'Aviso flutuante automático em qualquer aba quando há uma nova atualização pronta',
      'Atualização automática e verificação manual de novas versões em Novidades',
      'Carregamento sob demanda (lazy loading), divisão de cache e aceleração GPU para scroll fluido e arranque >75% mais leve',
    ],
  },
];
