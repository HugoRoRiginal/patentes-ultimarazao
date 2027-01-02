# PostosPT — Guia Interativo de Patentes e Hierarquias (v4.1.0)

Aplicação web progressiva (**PWA offline-first**) para consulta de patentes, insígnias, códigos OTAN (`OF / WO / OR`), equivalências, unidades especiais e ferramentas práticas de treino e instrução.

- **Versão atual:** `v4.1.0`
- **Temas visuais (10):** **Fim de Ano**, **Glass**, **Glass Escuro**, **Caveira**, **Camuflado**, **Deserto**, **Noite GOE**, **Naval**, **Ártico** e **Clássico** — todos em vidro escuro de alto contraste no cabeçalho e em `Mais → Perfil`
- **Navegação:** **5 abas principais** (`Patentes` · `Quiz` · `Ferramentas` · `Comunidade` · `Mais`) com **barra inferior flutuante em vidro fosco** no telemóvel, **Chat da Comunidade com emojis e menções**, **caveira minimalista no ponto do clique** e barras/modais adaptados ao tema ativo
- **Cobertura:** **11 países · 41 estruturas · 599 postos · 32 unidades especiais · 9 mini-jogos offline (incl. Tetris & Pinball Tático)**
- **Idiomas da interface:** Português (`PT`), English (`EN`) e Español (`ES`)
- **Desempenho:** arranque **>75% mais leve** (`3,7 MB → 908 KB` de código inicial) com pré-carregamento instantâneo das abas e jogos, *vendor chunks*, imagem de fundo única, `content-visibility: auto`, insígnias memoizadas e aceleração GPU
- **Histórico de alterações:** ver [`CHANGELOG.md`](./CHANGELOG.md)

---

## Países e Estruturas Incluídas

| País | Estruturas | Postos | Forças incluídas |
| :--- | :---: | :---: | :--- |
| 🇵🇹 Portugal | 11 | 143 | Exército, Marinha, Força Aérea, PSP, GNR, PJ, Polícia Marítima, Guarda Prisional (DGRSP), Bombeiros Sapadores, Bombeiros Voluntários, Proteção Civil (ANEPC) |
| 🇧🇷 Brasil | 7 | 89 | Exército Brasileiro (FE), BOPE (PMERJ), Marinha do Brasil (GRUMEC), FAB (PARA-SAR), Polícia Federal (COT), PRF (GRR), Corpo de Bombeiros Militar |
| 🇪🇸 Espanha | 5 | 78 | Guardia Civil, Policía Nacional (GEO), Ejército de Tierra, Armada Española (FGNE), Ejército del Aire y del Espacio (EZAPAC) |
| 🇺🇸 Estados Unidos | 5 | 111 | U.S. Army, U.S. Navy (SEALs), U.S. Air Force, U.S. Marine Corps, U.S. Coast Guard (MSRT) — inclui Warrant Officers (`WO1–CW5 / CWO2–CWO5`) |
| 🇬🇧 Reino Unido | 3 | 50 | British Army (SAS), Royal Navy (SBS), Royal Air Force |
| 🇫🇷 França | 3 | 38 | Armée de Terre (2e REP), Gendarmerie Nationale (GIGN), Police Nationale (RAID) |
| 🇮🇹 Itália | 2 | 25 | Arma dei Carabinieri (GIS), Esercito Italiano (Col Moschin) |
| 🇩🇪 Alemanha | 2 | 22 | Bundeswehr — Heer (KSK), Bundespolizei (GSG 9) |
| 🇦🇴 Angola | 1 | 15 | Forças Armadas Angolanas (FAA) |
| 🇨🇻 Cabo Verde | 1 | 13 | Forças Armadas de Cabo Verde (FA) |
| 🇲🇿 Moçambique | 1 | 15 | Forças Armadas de Defesa de Moçambique (FADM) |

---

## Funcionalidades Principais

- **Patentes (Explorar):** pesquisa global por nome, código OTAN, função ou força; filtro por país e categoria; favoritos; identificador visual **«Que patente vi?»**; barra tática no topo (bússola, passos, tempo e relógio).
- **Comparador de Equivalências:** comparação lado a lado de 2 ou 3 forças em 6 escalões hierárquicos/protocolares, com exportação vertical (Stories).
- **Glossário OTAN, Unidades Especiais & Protocolo:** tabelas `OF / WO / OR`, siglas das 41 estruturas, mini-guia de **32 unidades especiais** e formas de tratamento/precedência.
- **Quiz, 9 Mini-jogos e Estudo:** Desafio do dia, Insígnia → Posto, Equivalências, «Qual é o superior?», Morte Súbita, Contra-Relógio (60s), **9 mini-jogos offline** (Tetris Tático, Pinball Tático, Memória, Ordenar Hierarquia, Batalha de Patentes, Adivinha a Força, Verdadeiro/Falso, Quem Sou Eu? 30/20/10 e Bingo de Siglas e Boinas), Flashcards, Favoritos, Pontos fracos e partilha de resultado.
- **Ferramentas (12 módulos + Comunidade Airsoft):** **Onde Estou?** (também acessível em qualquer aba pelo botão GPS no topo, com WGS84, DMS, UTM, pontos guardados offline, gravação/exportação GPX, ETA a pé, contra-azimute e salto por coordenadas), **Radar GPS** em tempo real (Google Maps, salas privadas de 8 caracteres, círculos de precisão, linhas de rumo tracejadas e azimute em mils OTAN, com mini-tutorial flutuante «Como funciona?»), ligação externa independente **JogarAirsoft.pt** (com contagem ao vivo de cliques), Calculadora PAF, Simulador de Barretes, Kit de Terreno (NATO, Morse, WGS84/UTM), Ótica (MOA/MRAD), Dicionário de Siglas, Guia de Boinas & Cursos, Toques de Clarim, Estudo para Concursos, Checklist de Concursos e Pack da Comunidade.
- **Comunidade, Mais, Admin & PWA:** **Chat da Comunidade** em tempo real (Firebase + Google Sign-In sem expor email, indicativo próprio, emojis/smiles, respostas `@indicativo` e anti-spam), Sondagens e Novidades reunidas em **Comunidade**; Sobre, **Perfil** (10 temas táticos, movimento reduzido, formato GPS favorito, unidade de velocidade, limpeza local com confirmação, 13 níveis, 9 conquistas e backup local), Instalar App e separador privado **Admin** (6 painéis de gestão) reunidos em **Mais**; **Tour v2** em portal (PT/EN/ES), saudação especial «Boas Entradas e Feliz 2027!», barra tática ancorada sob o cabeçalho (sem cortes em iPhone/Android), regras Firestore publicadas e funcionamento offline.

---

## Aviso Legal

**Projeto independente, educativo e não oficial**, sem afiliação, patrocínio ou ligação institucional com qualquer força armada, polícia, corpo de bombeiros ou serviço de proteção civil dos 11 países apresentados. As ilustrações e equivalências têm caráter meramente esquemático e informativo.
