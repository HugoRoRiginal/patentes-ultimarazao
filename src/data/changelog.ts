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

export const APP_VERSION = '2.6.0';

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: '2.6.0',
    dateLabel: 'Atualização atual',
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
      'Foto de capa com ligações rápidas para o Facebook (Página G.O.E) e TikTok (@g.o.e.tuga)',
      'Filtro por país (Todos / Portugal / Brasil) com separação visual dourado/esmeralda e bandeiras PT/BR',
      'Pesquisa global por nome, código OTAN, função ou força',
      'Filtro por força (9 estruturas: 7 de Portugal e 2 do Brasil — 141 postos no total)',
      'Filtros por categoria adaptados a cada instituição e filtro só de Favoritos',
      'Identificador visual «Que patente vi?» (cor incl. Preto BOPE, elemento e símbolo incl. Caveira)',
      'Atalho rápido para o Glossário OTAN (OF/OR), siglas das 9 forças e Protocolo',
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
      'Comparação lado a lado de 2 ou 3 forças em simultâneo com bandeiras e siglas PT / BR',
      'Agrupamento em 6 escalões hierárquicos/protocolares',
      'Filtro por categoria (Tudo, Oficiais, Sargentos / Chefes, Praças / Base)',
    ],
  },
  {
    section: 'Quiz e Estudo',
    items: [
      'Desafio do dia (igual para todos) com contador de dias seguidos',
      'Filtros combinados por força e categoria no Quiz e nos Flashcards',
      'Insígnia → Posto e Equivalências (rondas de 10 perguntas)',
      'Modo «Qual é o superior?» (10 duelos frente a frente entre patentes)',
      'Morte Súbita (joga até ao primeiro erro) e Contra-Relógio (60s)',
      'Flashcards, Quiz dos Favoritos e Rever pontos fracos',
      'Efeitos sonoros e vibração tátil opcionais durante o Quiz',
      'Partilhar resultado (gera imagem vertical para Stories ou download)',
    ],
  },
  {
    section: 'Sondagens da Comunidade',
    items: [
      'Resultados públicos com contagem de votos e barras de percentagem em tempo real',
      'Votação anónima sem conta (1 voto por dispositivo por sondagem)',
      'Sondagem principal sincronizada com os votos iniciais do canal Messenger',
      'Painel reservado ao administrador para criar, encerrar/reabrir, apagar ou adicionar opções',
    ],
  },
  {
    section: 'Perfil',
    items: [
      'Patente do Perfil com 13 níveis de progressão e cartão partilhável (Stories)',
      'Conquistas e Medalhas (9 marcos colecionáveis com progresso)',
      'Sequência do Desafio do dia, favoritos e recordes de todos os modos',
      'Interruptores de efeitos sonoros e vibração tátil para o Quiz',
      'Cópia de segurança sem conta (exportar e importar código de progresso)',
      'Reposição de dados locais',
    ],
  },
  {
    section: 'Novidades (Changelog & Redes)',
    items: [
      'Contador público e anónimo «Instalações da aplicação» com botão de atualização manual',
      'Botão rápido «Copiar link da app» para partilhar facilmente',
      'Links da comunidade (Página G.O.E, Canal Quartel-General, TikTok e GitHub)',
      'Aviso claro de projeto independente e não oficial',
      'Botão «Procurar atualizações» para verificar novas versões da app',
      'Atalho para o Glossário OTAN (OF/OR), siglas das 9 forças e guia de Protocolo',
      'Histórico de versões (Changelog a amarelo) e lista completa de opções da app',
    ],
  },
  {
    section: 'Tutorial (Instalação)',
    items: [
      'Aba dedicada com guia visual passo a passo para Android (Chrome) e iPhone (Safari)',
      'Resumo rápido do número de dispositivos instalados',
      'Aviso destacado para escolher «Instalar aplicação» em vez de criar atalho',
      'Guia rápido «Como usar a app» (identificador visual, Desafio do dia e cópia de segurança)',
      'Secção «Problemas comuns» (FAQ) e botão direto de instalação',
    ],
  },
  {
    section: 'Sobre (Objetivo da app)',
    items: [
      'Explicação clara do objetivo do PostosPT e do projeto independente',
      'Resumo rápido de todas as funcionalidades com atalhos diretos para cada aba',
      'Lista das 9 estruturas incluídas (141 postos — Portugal e Brasil) e atalho para Glossário e Protocolo',
    ],
  },
  {
    section: 'PWA e Modo Offline',
    items: [
      'Instalável no ecrã inicial (Android/Chrome e instruções para iOS/Safari)',
      'Atalhos rápidos da app para Patentes, Comparar e Quiz',
      'Consulta de patentes, insígnias, capa, comparador e quiz sem internet',
      'Aviso automático quando o dispositivo fica offline',
      'Atualização automática e verificação manual de novas versões em Novidades',
    ],
  },
];
