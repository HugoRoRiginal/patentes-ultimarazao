import React, { useEffect, useState } from 'react';
import { BarChart3, ChevronDown, Info, Scale, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';
import {
  isAnalyticsEnabled,
  setAnalyticsEnabled,
  subscribeAnalyticsConsent,
} from '../services/analyticsConsent';

export const LEGAL_COPY: Record<
  AppLanguage,
  {
    disclaimerTitle: string;
    disclaimerP1: string;
    disclaimerP2: string;
    toolsTitle: string;
    toolsIntro: string;
    toolsPafTitle: string;
    toolsPafBody: string;
    toolsMedalsTitle: string;
    toolsMedalsBody: string;
    toolsOtherTitle: string;
    toolsOtherBody: string;
    privacyTitle: string;
    privacyIntro: string;
    privacyLocalTitle: string;
    privacyLocalBody: string;
    privacyStatsTitle: string;
    privacyStatsBody: string;
    privacyPollsTitle: string;
    privacyPollsBody: string;
    privacyAccountTitle: string;
    privacyAccountBody: string;
    privacyLinksTitle: string;
    privacyLinksBody: string;
    privacySecurityTitle: string;
    privacySecurityBody: string;
    privacyRightsTitle: string;
    privacyRightsBody: string;
    privacyUpdated: string;
    statsToggleTitle: string;
    statsToggleDesc: string;
    statsToggleOn: string;
    statsToggleOff: string;
  }
> = {
  pt: {
    disclaimerTitle: 'Aviso de Projeto Independente e Não Oficial',
    disclaimerP1:
      'A PostosPT é uma aplicação educativa, gratuita e de código aberto desenvolvida no âmbito do projeto independente Última Razão. Não tem qualquer afiliação, patrocínio, aprovação ou ligação institucional com quaisquer forças armadas, polícias, corpos de bombeiros, guardas prisionais ou serviços de proteção civil dos 15 países incluídos (61 estruturas / 796 patentes): Portugal (incl. Polícia Municipal e ASAE), Brasil (incl. PM, Polícia Civil, Polícia Penal e GCM), Espanha (incl. Mossos d’Esquadra e Ertzaintza), EUA (incl. Space Force), Reino Unido (incl. Met Police), França (incl. Marine Nationale), Itália (incl. Polizia di Stato), Alemanha (incl. Deutsche Marine), Angola (incl. PNA), Cabo Verde (incl. PN), Moçambique (incl. PRM), Guiné-Bissau, São Tomé e Príncipe, Timor-Leste e Ucrânia.',
    disclaimerP2:
      'Todas as denominações, estruturas hierárquicas e conteúdos apresentados baseiam-se exclusivamente em fontes públicas. As ilustrações vetoriais em efeito 3D, insígnias, boinas e condecorações têm caráter meramente esquemático e informativo, não constituindo representações oficiais nem devendo ser utilizadas para fins que induzam em erro quanto à titularidade ou autoridade pública.',
    toolsTitle: 'Nota Orientativa — Calculadoras, Jogos e Simuladores',
    toolsIntro:
      'As ferramentas disponíveis na aplicação destinam-se apenas a consulta, estudo e apoio informal:',
    toolsPafTitle: 'Calculadora de Provas Físicas (PAF)',
    toolsPafBody:
      'Os resultados apresentados (estimativa de nota de 0 a 20 e estado Apto/Inapto) são indicativos e baseiam-se em tabelas públicas conhecidas. Os critérios, escalões etários e baremos podem variar consoante a força, o ramo ou o aviso de concurso, pelo que devem ser sempre confirmados nos regulamentos e editais em vigor.',
    toolsMedalsTitle: 'Simulador de Barretes e Condecorações',
    toolsMedalsBody:
      'A ordenação automática de precedência tem caráter auxiliar, apoiada nas regras públicas aplicáveis (incluindo o regime geral das medalhas militares previsto no Decreto-Lei n.º 316/2002, na sua redação atual). As imagens exportadas em PNG são meramente ilustrativas e não substituem documentação, validação protocolar nem registo oficial de titularidade.',
    toolsOtherTitle: 'Ferramentas GPS, Modo Estudo e Mini-jogos',
    toolsOtherBody:
      'As conversões, coordenadas WGS84/UTM, navegação GPS, siglas, toques de clarim, regras de protocolo, perguntas de treino e mini-jogos offline servem exclusivamente fins educativos, recreativos e de cultura geral; qualquer aplicação operacional real deve reger-se pelos manuais, cartas oficiais e legislação vigentes.',
    privacyTitle: 'Política de Privacidade e Segurança',
    privacyIntro:
      'A PostosPT funciona maioritariamente offline e não exige criação de conta para consultar as 796 patentes, comparar equivalências, estudar, jogar os 9 mini-jogos ou usar as ferramentas offline.',
    privacyLocalTitle: 'Dados guardados apenas no dispositivo',
    privacyLocalBody:
      'Idioma, tema visual, favoritos, progresso no Quiz, recordes dos 9 mini-jogos (incl. Tetris e Pinball 3D), pontos/trilhos GPS guardados offline (GPX), medalhas, estado de estudo e o código de cópia de segurança permanecem exclusivamente no armazenamento local do teu navegador ou telemóvel. Podes apagá-los em qualquer altura em Mais → Perfil → GPS e Dados Locais ou limpando os dados do site.',
    privacyStatsTitle: 'Estatísticas de visitas anónimas e cliques',
    privacyStatsBody:
      'Para acompanhar o funcionamento técnico e a utilização geral, são registadas métricas agregadas anónimas (visitas por sessão, instalações, cliques nos links da comunidade e origem aproximada por país — incluindo os 15 países do catálogo) através do Google Firebase Firestore. A estimativa de país é calculada localmente a partir do fuso horário e idioma do navegador; durante o transporte HTTPS o alojamento pode processar momentaneamente o IP apenas para entrega do pedido, nunca sendo usado pela PostosPT para identificar utilizadores ou criar perfis individuais.',
    privacyAccountTitle: 'Conta Google opcional — Chat da Comunidade e Radar GPS',
    privacyAccountBody:
      'O início de sessão com Google (Firebase Authentication) é totalmente opcional e serve apenas para o Chat da Comunidade e o Radar GPS em salas privadas de 8 caracteres. O teu endereço de e-mail nunca é exposto publicamente a outros utilizadores (apenas o indicativo que escolheres). No Radar GPS, a tua posição só é partilhada enquanto ativares explicitamente a partilha numa sala e pode ser pausada ou apagada de imediato ao sair. Mensagens no Chat podem ser eliminadas pelo próprio autor ou pelo administrador.',
    privacyPollsTitle: 'Sondagens da Comunidade',
    privacyPollsBody:
      'Para aplicar o limite de 1 voto por dispositivo e apresentar os resultados agregados na aplicação, é utilizado um marcador técnico no navegador (localStorage / sessionStorage), sem associação a uma conta pessoal.',
    privacyLinksTitle: 'Feed do Facebook e ligações externas',
    privacyLinksBody:
      'Ao abrir o separador Comunidade → Facebook, o widget público oficial da Meta é carregado diretamente a partir dos servidores do Facebook e está sujeito aos cookies e política de privacidade da Meta (os avisos da comunidade acima do feed funcionam offline sem dados pessoais). Os atalhos externos (GitHub, Facebook, Messenger, TikTok, Discord ou JogarAirsoft.pt) regem-se igualmente pelas políticas desses serviços.',
    privacySecurityTitle: 'Proteções técnicas e segurança em larga escala',
    privacySecurityBody:
      'A aplicação utiliza ligação encriptada HTTPS/HSTS, cabeçalhos de segurança no servidor (bloqueio de deteção incorreta de ficheiros, proteção de origem compatível com popups Google e permissão de geolocalização apenas para o próprio domínio), regras estritas de validação e isolamento por função no Firestore (bloqueio global por omissão, validação de tamanho/formato, proteção contra usurpação de nomes administrativos e contadores atómicos) e ausência de renderização insegura de HTML.',
    privacyRightsTitle: 'Direitos do utilizador (RGPD / LGPD) e contacto',
    privacyRightsBody:
      'Nos termos do Regulamento Geral sobre a Proteção de Dados (RGPD), da Lei n.º 58/2019 (Portugal) e da Lei Geral de Proteção de Dados — LGPD, Lei n.º 13.709/2018 (Brasil), podes pedir esclarecimentos ou exercer os direitos aplicáveis (acesso, retificação ou eliminação) através dos canais da comunidade Última Razão ou do separador Issues do repositório público no GitHub. Podes também reclamar junto da CNPD (Portugal) ou da ANPD (Brasil).',
    privacyUpdated: 'Última atualização: janeiro de 2027 · v4.8.0 (15 países · 61 estruturas · 796 patentes).',
    statsToggleTitle: 'Estatísticas anónimas',
    statsToggleDesc: 'Registar visitas, instalações e cliques em links neste dispositivo.',
    statsToggleOn: 'Ativadas',
    statsToggleOff: 'Desativadas',
  },
  en: {
    disclaimerTitle: 'Independent & Unofficial Project Notice',
    disclaimerP1:
      'PostosPT is a free, open-source educational app developed under the independent Última Razão project. It has no affiliation, sponsorship, endorsement or official link with any military, police, prison guard, fire service or civil protection institution across the 15 countries included (61 structures / 796 ranks): Portugal (incl. Polícia Municipal & ASAE), Brazil (incl. PM, Civil Police, Penal Police & GCM), Spain (incl. Mossos d’Esquadra & Ertzaintza), United States (incl. Space Force), United Kingdom (incl. Met Police), France (incl. Marine Nationale), Italy (incl. Polizia di Stato), Germany (incl. Deutsche Marine), Angola (incl. PNA), Cape Verde (incl. PN), Mozambique (incl. PRM), Guinea-Bissau, São Tomé and Príncipe, Timor-Leste and Ukraine.',
    disclaimerP2:
      'All rank names, hierarchies and content rely solely on public sources. Vector 3D illustrations, insignia, berets and decorations are schematic and informational only, not official representations, and must not be used to mislead regarding rank or public authority.',
    toolsTitle: 'Guidance Note — Calculators, Games & Simulators',
    toolsIntro:
      'The tools inside the app are intended strictly for reference, study and informal support:',
    toolsPafTitle: 'Physical Fitness Calculator (PAF)',
    toolsPafBody:
      'Displayed scores (0–20 estimate and Pass/Fail status) are indicative based on known public standards. Official criteria, age brackets and thresholds vary by branch and recruitment notice, so always verify against official regulations.',
    toolsMedalsTitle: 'Ribbon Rack & Decorations Simulator',
    toolsMedalsBody:
      'Automatic precedence sorting is advisory and based on public rules (including Decree-Law 316/2002 for Portuguese military medals, as amended). Exported PNG images are illustrative only and do not replace official validation or entitlement records.',
    toolsOtherTitle: 'GPS Tools, Study Mode & Mini-games',
    toolsOtherBody:
      'Conversions, WGS84/UTM coordinates, GPS navigation, acronyms, bugle calls, protocol rules, exam-prep questions and offline mini-games serve educational and recreational purposes only; real operational use must follow official manuals, maps and law.',
    privacyTitle: 'Privacy & Security Policy',
    privacyIntro:
      'PostosPT works mostly offline and requires no account creation to browse all 796 ranks, compare equivalences, study, play all 9 mini-games or use offline tools.',
    privacyLocalTitle: 'Device-only local data',
    privacyLocalBody:
      'Language, theme, favorites, Quiz progress, 9 mini-games high scores (incl. Tetris & Pinball 3D), offline GPS waypoints/GPX tracks, medals, study state and backup codes stay strictly in your device local storage. Clear them anytime under More → Profile → GPS & Local Data or by clearing browser site data.',
    privacyStatsTitle: 'Anonymous visit stats & clicks',
    privacyStatsBody:
      'To monitor general usage and technical health, aggregate anonymous metrics (visits per session, installs, community link clicks and coarse country origin across all 15 supported countries) are recorded via Google Firebase Firestore. Coarse country is estimated locally from browser timezone and language; during standard HTTPS transport, hosting providers may momentarily process IP addresses only to deliver requests, never used by PostosPT to identify or profile users.',
    privacyAccountTitle: 'Optional Google Sign-In — Community Chat & GPS Radar',
    privacyAccountBody:
      'Google Sign-In (Firebase Authentication) is completely optional and used solely for Community Chat and private 8-character GPS Radar rooms. Your email address is never displayed publicly (only your chosen callsign). In GPS Radar, location is shared only while you explicitly enable sharing in a room and stops immediately when paused or leaving. Chat messages can be deleted by their author or the administrator.',
    privacyPollsTitle: 'Community Polls',
    privacyPollsBody:
      'A technical browser marker (localStorage / sessionStorage) enforces 1 vote per device without linking votes to any personal account.',
    privacyLinksTitle: 'Facebook feed & external links',
    privacyLinksBody:
      'Opening Community → Facebook loads Meta’s official public page plugin directly from Facebook servers under Meta’s own cookies and privacy terms (admin notices above the feed work offline with no personal data). External shortcuts (GitHub, Facebook, Messenger, TikTok, Discord, JogarAirsoft.pt) are governed by their own policies.',
    privacySecurityTitle: 'Technical safeguards & large-scale security',
    privacySecurityBody:
      'The app enforces HTTPS/HSTS, hardened server security headers (MIME-sniffing protection, popup-safe origin policy and same-origin-only geolocation permission), strict default-deny Firestore validation rules (length/format checks, admin impersonation protection and atomic paired counters) and safe framework rendering without raw HTML injection.',
    privacyRightsTitle: 'User rights (GDPR / LGPD) & contact',
    privacyRightsBody:
      'Under the GDPR, Portuguese Law 58/2019 and Brazil’s LGPD (Law 13.709/2018), you may request clarification or exercise applicable rights (access, rectification or deletion) via the Última Razão community channels or the public GitHub repository Issues tab. You may also lodge a complaint with CNPD (Portugal) or ANPD (Brazil).',
    privacyUpdated: 'Last updated: January 2027 · v4.8.0 (15 countries · 61 structures · 796 ranks).',
    statsToggleTitle: 'Anonymous statistics',
    statsToggleDesc: 'Record visits, installs and link clicks on this device.',
    statsToggleOn: 'Enabled',
    statsToggleOff: 'Disabled',
  },
  es: {
    disclaimerTitle: 'Aviso de Proyecto Independiente y No Oficial',
    disclaimerP1:
      'PostosPT es una aplicación educativa, gratuita y de código abierto desarrollada en el ámbito del proyecto independiente Última Razão. No tiene afiliación, patrocinio, aprobación ni relación oficial con ninguna fuerza armada, policía, guardia penitenciaria, bomberos o protección civil de los 15 países incluidos (61 estructuras / 796 rangos): Portugal (incl. Polícia Municipal y ASAE), Brasil (incl. PM, Policía Civil, Policía Penal y GCM), España (incl. Mossos d’Esquadra y Ertzaintza), Estados Unidos (incl. Space Force), Reino Unido (incl. Met Police), Francia (incl. Marine Nationale), Italia (incl. Polizia di Stato), Alemania (incl. Deutsche Marine), Angola (incl. PNA), Cabo Verde (incl. PN), Mozambique (incl. PRM), Guinea-Bisáu, Santo Tomé y Príncipe, Timor Oriental y Ucrania.',
    disclaimerP2:
      'Todas las denominaciones, jerarquías y contenidos se basan exclusivamente en fuentes públicas. Las ilustraciones vectoriales 3D, insignias, boinas y condecoraciones tienen carácter meramente esquemático e informativo y no deben utilizarse para inducir a error sobre autoridad pública.',
    toolsTitle: 'Nota Orientativa — Calculadoras, Juegos y Simuladores',
    toolsIntro:
      'Las herramientas disponibles en la app se destinan únicamente a consulta, estudio y apoyo informal:',
    toolsPafTitle: 'Calculadora de Pruebas Físicas (PAF)',
    toolsPafBody:
      'Los resultados (estimación 0–20 y estado Apto/No apto) son indicativos y basados en tablas públicas. Los baremos pueden variar según fuerza, rama o convocatoria oficial, por lo que deben confirmarse siempre en los reglamentos vigentes.',
    toolsMedalsTitle: 'Simulador de Pasadores y Condecoraciones',
    toolsMedalsBody:
      'La ordenación automática es auxiliar y basada en normas públicas (incluido el Decreto-Ley n.º 316/2002 de Portugal). Las imágenes PNG exportadas son meramente ilustrativas y no sustituyen validación oficial.',
    toolsOtherTitle: 'Herramientas GPS, Modo Estudio y Mini-juegos',
    toolsOtherBody:
      'Las conversiones, coordenadas WGS84/UTM, navegación GPS, siglas, toques de clarín, protocolo, preguntas de preparación y mini-juegos offline tienen fines educativos, recreativos y de cultura general.',
    privacyTitle: 'Política de Privacidad y Seguridad',
    privacyIntro:
      'PostosPT funciona mayoritariamente sin conexión y no exige cuenta para consultar los 796 rangos, comparar equivalencias, estudiar, jugar los 9 mini-juegos o usar las herramientas offline.',
    privacyLocalTitle: 'Datos guardados solo en el dispositivo',
    privacyLocalBody:
      'Idioma, tema, favoritos, progreso del Quiz, récords de los 9 mini-juegos (incl. Tetris y Pinball 3D), puntos/rutas GPS offline (GPX), medallas, estado de estudio y código de respaldo permanecen únicamente en tu dispositivo. Puedes borrarlos en Más → Perfil → GPS y Datos Locales o limpiando los datos del navegador.',
    privacyStatsTitle: 'Estadísticas anónimas y clics',
    privacyStatsBody:
      'Se registran métricas agregadas anónimas (visitas por sesión, instalaciones, clics en enlaces y país aproximado en los 15 países) mediante Google Firebase Firestore. La estimación de país se calcula localmente a partir de la zona horaria e idioma del navegador; durante el transporte HTTPS técnico el alojamiento puede procesar momentáneamente la IP sin que PostosPT identifique ni perfile usuarios.',
    privacyAccountTitle: 'Inicio Google opcional — Chat y Radar GPS',
    privacyAccountBody:
      'Iniciar sesión con Google (Firebase Authentication) es opcional y se usa solo para el Chat de la Comunidad y salas privadas de 8 caracteres del Radar GPS. Tu correo nunca se muestra públicamente (solo tu indicativo elegido). En el Radar GPS, la ubicación solo se comparte mientras lo actives explícitamente en una sala y puede pausarse o borrarse al salir. Los mensajes del Chat pueden eliminarse por su autor o por el administrador.',
    privacyPollsTitle: 'Encuestas de la Comunidad',
    privacyPollsBody:
      'Se utiliza un marcador técnico local (localStorage / sessionStorage) para aplicar el límite de 1 voto por dispositivo sin cuenta personal.',
    privacyLinksTitle: 'Feed de Facebook y enlaces externos',
    privacyLinksBody:
      'Al abrir Comunidad → Facebook se carga el widget oficial público de Meta bajo sus propias cookies y política (los avisos sobre el feed funcionan sin conexión y sin datos personales). Los enlaces externos (GitHub, Facebook, Messenger, TikTok, Discord o JogarAirsoft.pt) se rigen por sus propias políticas.',
    privacySecurityTitle: 'Protecciones técnicas y seguridad a gran escala',
    privacySecurityBody:
      'La app utiliza HTTPS/HSTS, cabeceras de seguridad en el servidor (protección MIME, política de origen compatible con popups Google y geolocalización restringida al propio dominio), reglas estrictas de Firestore (denegación por defecto, validación de tamaño/formato, protección contra suplantación de nombres admin y contadores atómicos) y renderizado seguro sin inyección HTML.',
    privacyRightsTitle: 'Derechos del usuario (RGPD / LGPD) y contacto',
    privacyRightsBody:
      'Según el RGPD, la Ley portuguesa 58/2019 y la LGPD de Brasil (Ley 13.709/2018), puedes contactar a través de la comunidad Última Razão o de la pestaña Issues en GitHub. También puedes reclamar ante la CNPD (Portugal) o la ANPD (Brasil).',
    privacyUpdated: 'Última actualización: enero de 2027 · v4.8.0 (15 países · 61 estructuras · 796 rangos).',
    statsToggleTitle: 'Estadísticas anónimas',
    statsToggleDesc: 'Registrar visitas, instalaciones y clics en enlaces en este dispositivo.',
    statsToggleOn: 'Activadas',
    statsToggleOff: 'Desactivadas',
  },
};

interface AboutLegalSectionsProps {
  mode?: 'full' | 'disclaimer-only' | 'rest';
}

export const AboutLegalSections: React.FC<AboutLegalSectionsProps> = ({ mode = 'full' }) => {
  const { lang } = useI18n();
  const c = LEGAL_COPY[lang];
  const [statsEnabled, setStatsEnabled] = useState<boolean>(() => isAnalyticsEnabled());

  useEffect(() => {
    return subscribeAnalyticsConsent(setStatsEnabled);
  }, []);

  const handleToggleStats = () => {
    setAnalyticsEnabled(!statsEnabled);
  };

  const showDisclaimer = mode === 'full' || mode === 'disclaimer-only';
  const showRest = mode === 'full' || mode === 'rest';

  return (
    <div className="flex flex-col gap-3">
      {/* Independent Project Disclaimer (expanded by default, still minimizable) */}
      {showDisclaimer && (
        <details open className="group rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-secondary-container)]/75 text-[var(--md-on-secondary-container)] overflow-hidden">
          <summary className="list-none px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <Info className="w-5 h-5 text-[var(--md-primary)] shrink-0" />
              <span className="text-sm font-bold text-[var(--md-on-surface)]">
                {c.disclaimerTitle}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-4 sm:px-5 pb-4 pt-2 text-xs leading-relaxed flex flex-col gap-2 border-t border-[var(--md-outline-variant)]/40">
            <p>{c.disclaimerP1}</p>
            <p>{c.disclaimerP2}</p>
          </div>
        </details>
      )}

      {/* Expandable Guidance Note for Calculators & Simulators */}
      {showRest && (
        <>
          <details className="group rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] overflow-hidden">
        <summary className="list-none px-5 py-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--md-surface-container-high)] transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <Scale className="w-5 h-5 text-[#f2cc4d] shrink-0" />
            <span className="text-sm font-bold text-[var(--md-on-surface)]">
              {c.toolsTitle}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-5 pb-5 pt-1 text-xs leading-relaxed text-[var(--md-on-surface-variant)] flex flex-col gap-2.5 border-t border-[var(--md-outline-variant)]/40">
          <p className="text-[var(--md-on-surface)]/90">{c.toolsIntro}</p>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.toolsPafTitle}:</strong>{' '}
            {c.toolsPafBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.toolsMedalsTitle}:</strong>{' '}
            {c.toolsMedalsBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.toolsOtherTitle}:</strong>{' '}
            {c.toolsOtherBody}
          </div>
        </div>
      </details>

      {/* Expandable Privacy Policy */}
      <details className="group rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] overflow-hidden">
        <summary className="list-none px-5 py-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--md-surface-container-high)] transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#f2cc4d] shrink-0" />
            <span className="text-sm font-bold text-[var(--md-on-surface)]">
              {c.privacyTitle}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-5 pb-5 pt-1 text-xs leading-relaxed text-[var(--md-on-surface-variant)] flex flex-col gap-2.5 border-t border-[var(--md-outline-variant)]/40">
          <p className="text-[var(--md-on-surface)]/90">{c.privacyIntro}</p>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyLocalTitle}:</strong>{' '}
            {c.privacyLocalBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyStatsTitle}:</strong>{' '}
            {c.privacyStatsBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyAccountTitle}:</strong>{' '}
            {c.privacyAccountBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyPollsTitle}:</strong>{' '}
            {c.privacyPollsBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyLinksTitle}:</strong>{' '}
            {c.privacyLinksBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacySecurityTitle}:</strong>{' '}
            {c.privacySecurityBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyRightsTitle}:</strong>{' '}
            {c.privacyRightsBody}
          </div>
          <p className="pt-1 font-mono text-[11px] text-[#f2cc4d]">{c.privacyUpdated}</p>
        </div>
      </details>

      {/* Anonymous Statistics Opt-in / Opt-out Toggle */}
      <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <BarChart3
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              statsEnabled ? 'text-[#74b4ed]' : 'text-[var(--md-on-surface-variant)]'
            }`}
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--md-on-surface)]">
              {c.statsToggleTitle}
            </p>
            <p className="text-xs text-[var(--md-on-surface-variant)] leading-snug mt-0.5">
              {c.statsToggleDesc}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={statsEnabled}
          aria-label={c.statsToggleTitle}
          onClick={handleToggleStats}
          className="shrink-0 flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2cc4d] rounded-full"
        >
          <span
            className={`text-[11px] font-semibold hidden sm:inline ${
              statsEnabled ? 'text-[#f2cc4d]' : 'text-[var(--md-on-surface-variant)]'
            }`}
          >
            {statsEnabled ? c.statsToggleOn : c.statsToggleOff}
          </span>
          <span
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors border ${
              statsEnabled
                ? 'bg-[#335f88] border-[#74b4ed]'
                : 'bg-[var(--md-surface-container-highest)] border-[var(--md-outline-variant)]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full transition-transform ${
                statsEnabled
                  ? 'translate-x-5.5 bg-[#f2cc4d]'
                  : 'translate-x-1 bg-[var(--md-on-surface-variant)]'
              }`}
            />
          </span>
        </button>
      </div>
        </>
      )}
    </div>
  );
};
