# PostosPT — Guia Interativo de Patentes e Hierarquias (v4.8.0)

Aplicação web progressiva (**PWA offline-first**) para consulta de patentes, insígnias em efeito 3D, códigos OTAN (`OF / WO / OR`), equivalências, unidades especiais e ferramentas práticas de treino e instrução.

- **Versão atual:** `v4.8.0`
- **Link oficial:** `https://patentesapp.net/`
- **Temas visuais (11):** **Última Razão ★** (novo padrão animado com sniper Ghillie, brilho na lente, raios de sol e partículas), **Fim de Ano**, **Glass**, **Glass Escuro**, **Caveira**, **Camuflado**, **Deserto**, **Noite GOE**, **Naval**, **Ártico** e **Clássico** — todos em vidro escuro de alto contraste no cabeçalho e em `Mais → Perfil`
- **Navegação:** **5 abas principais** (`Patentes` · `Quiz` · `Ferramentas` · `Comunidade` · `Mais`) com **barra inferior flutuante em vidro fosco** no telemóvel, **Chat da Comunidade com emojis e menções**, **caveira minimalista no ponto do clique** e barras/modais adaptados ao tema ativo
- **Cobertura:** **15 países · 61 estruturas · 796 postos · 32 unidades especiais · 9 mini-jogos offline (incl. Tetris & Pinball Tático 3D com efeitos de fogo e plasma)**
- **Idiomas da interface:** Português (`PT`), English (`EN`) e Español (`ES`)
- **Desempenho:** pré-carregamento PWA otimizado (~20 MB a menos no arranque), Google Maps isolado fora do carregamento inicial (carregado apenas ao abrir GPS ou Ferramentas), cache imutável de 1 ano para ficheiros otimizados, pré-ligação rápida ao Firebase, *vendor chunks*, `content-visibility: auto`, insígnias memoizadas e aceleração GPU
- **Histórico de alterações:** ver [`CHANGELOG.md`](./CHANGELOG.md)

---

## Países e Estruturas Incluídas

| País | Estruturas | Postos | Forças incluídas |
| :--- | :---: | :---: | :--- |
| 🇵🇹 Portugal | 13 | 157 | Exército, Marinha, Força Aérea, PSP, GNR, PJ, Polícia Marítima, Guarda Prisional, Bombeiros Sapadores, Bombeiros Voluntários, Proteção Civil, Polícia Municipal, ASAE |
| 🇧🇷 Brasil | 11 | 125 | Exército Brasileiro, BOPE, Marinha, FAB, Polícia Federal, PRF, Bombeiros Militar, Polícia Militar (PM), Polícia Civil (PC), Polícia Penal, Guarda Civil Municipal (GCM) |
| 🇪🇸 Espanha | 7 | 93 | Guardia Civil, Policía Nacional (GEO), Ejército de Tierra, Armada, Aire y Espacio, Mossos d'Esquadra, Ertzaintza |
| 🇺🇸 Estados Unidos | 6 | 125 | U.S. Army, U.S. Navy, U.S. Air Force, U.S. Marine Corps, U.S. Coast Guard, U.S. Space Force |
| 🇬🇧 Reino Unido | 4 | 60 | British Army, Royal Navy, Royal Air Force, Metropolitan Police |
| 🇫🇷 França | 4 | 51 | Armée de Terre, Gendarmerie Nationale, RAID, Marine Nationale |
| 🇮🇹 Itália | 3 | 35 | Carabinieri, Esercito Italiano, Polizia di Stato |
| 🇩🇪 Alemanha | 3 | 34 | Bundeswehr (Heer), GSG 9, Deutsche Marine |
| 🇦🇴 Angola | 2 | 24 | FAA, Polícia Nacional de Angola (PNA) |
| 🇨🇻 Cabo Verde | 2 | 21 | Forças Armadas (FA), Polícia Nacional (PN) |
| 🇲🇿 Moçambique | 2 | 24 | FADM, Polícia da República de Moçambique (PRM) |
| 🇬🇼 Guiné-Bissau | 1 | 12 | Forças Armadas (FARP) |
| 🇸🇹 São Tomé e Príncipe | 1 | 10 | Forças Armadas (FASTP) |
| 🇹🇱 Timor-Leste | 1 | 11 | Falintil-FDTL |
| 🇺🇦 Ucrânia | 1 | 14 | Forças Armadas da Ucrânia (ZSU) |

---

## Funcionalidades Principais

- **Patentes (Explorar):** pesquisa global por nome, código OTAN, função ou força; filtro por país e categoria; favoritos; identificador visual **«Que patente vi?»**; barra tática no topo (bússola, passos, tempo e relógio).
- **Comparador de Equivalências:** comparação lado a lado de 2 ou 3 forças em 6 escalões hierárquicos/protocolares, com exportação vertical (Stories).
- **Glossário OTAN, Unidades Especiais & Protocolo:** tabelas `OF / WO / OR`, siglas das 61 estruturas, mini-guia de **32 unidades especiais** e formas de tratamento/precedência.
- **Quiz, 9 Mini-jogos e Estudo:** Desafio do dia, Insígnia → Posto, Equivalências, «Qual é o superior?», Morte Súbita, Contra-Relógio (60s), **9 mini-jogos offline** (Tetris Tático 3D, Pinball Tático 3D, Memória, Ordenar Hierarquia, Batalha de Patentes, Adivinha a Força, Verdadeiro/Falso, Quem Sou Eu? 30/20/10 e Bingo de Siglas e Boinas), Flashcards, Favoritos, Pontos fracos e partilha de resultado.
- **Ferramentas (11 módulos em 2 + 3 + 6):** **Onde Estou?** (também acessível em qualquer aba pelo botão GPS no topo, com WGS84, DMS, UTM, qualidade do sinal, Wake Lock, Relatório Tático, pontos guardados offline, gravação/importação/exportação GPX, «Regressar ao início», ETA a pé, contra-azimute, azimute magnético e salto por coordenadas), **Radar GPS** em tempo real (Google Maps, salas privadas de 8 caracteres, círculos de precisão, linhas de rumo tracejadas e azimute em mils OTAN, com mini-tutorial flutuante «Como funciona?»), Calculadora PAF, Kit de Terreno (NATO, Morse, WGS84/UTM), Ótica (MOA/MRAD), Simulador de Barretes, Dicionário de Siglas, Guia de Boinas & Cursos, Toques de Clarim, Estudo para Concursos e Checklist de Concursos.
- **Comunidade, Mais, Admin & PWA:** Sondagens, **Chat da Comunidade** em tempo real (Firebase + Google Sign-In sem expor email, indicativo próprio, emojis/smiles, respostas `@indicativo` e anti-spam), **Feed oficial do Facebook** (`facebook.com/maybeagoe` com avisos offline-friendly, contador de seguidores ao vivo e ligação externa independente **JogarAirsoft.pt**), **Pack da Comunidade** (GIFs, stickers e fundos) e Novidades reunidos em **Comunidade**; Sobre (único local do aviso legal e do botão **Rever Tour da App**), **Perfil** (11 temas táticos incl. Última Razão animado, movimento reduzido, GPS e Dados Locais, 13 níveis, 9 conquistas e backup local), Instalar App e painel privado **Admin** em **4 sub-abas** (`Resumo · Estatísticas · Comunidade · GPS & Sistema`, com moderação do Chat, atalhos rápidos, Consola Firebase, filtros de Salas GPS/Sondagens e diagnóstico) reunidos em **Mais**; sem avisos ou tutoriais duplicados, regras Firestore publicadas e funcionamento offline.

---

## Aviso Legal

**Projeto independente, educativo e não oficial**, sem afiliação, patrocínio ou ligação institucional com qualquer força armada, polícia, corpo de bombeiros ou serviço de proteção civil dos 15 países apresentados. As ilustrações e equivalências têm caráter meramente esquemático e informativo.
