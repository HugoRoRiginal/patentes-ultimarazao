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
    privacyLinksTitle: string;
    privacyLinksBody: string;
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
      'A PostosPT é uma aplicação educativa, gratuita e de código aberto desenvolvida no âmbito do projeto independente Última Razão. Não tem qualquer afiliação, patrocínio, aprovação ou ligação institucional com a GNR, PSP, PJ, Polícia Marítima, Guarda Prisional, Forças Armadas, Bombeiros, ANEPC ou quaisquer instituições militares, policiais ou de emergência de Portugal, Brasil, Espanha, Estados Unidos, Reino Unido, França, Itália, Alemanha, Angola, Cabo Verde ou Moçambique.',
    disclaimerP2:
      'Todas as denominações, estruturas hierárquicas e conteúdos apresentados baseiam-se exclusivamente em fontes públicas. As ilustrações vetoriais, insígnias, boinas e condecorações têm caráter meramente esquemático e informativo, não constituindo representações oficiais nem devendo ser utilizadas para fins que induzam em erro quanto à titularidade ou autoridade pública.',
    toolsTitle: 'Nota Orientativa — Calculadoras e Simuladores',
    toolsIntro:
      'As ferramentas disponíveis na aplicação destinam-se apenas a consulta, estudo e apoio informal:',
    toolsPafTitle: 'Calculadora de Provas Físicas (PAF)',
    toolsPafBody:
      'Os resultados apresentados (estimativa de nota de 0 a 20 e estado Apto/Inapto) são indicativos e baseiam-se em tabelas públicas conhecidas. Os critérios, escalões etários e baremos podem variar consoante a força, o ramo ou o aviso de concurso, pelo que devem ser sempre confirmados nos regulamentos e editais em vigor.',
    toolsMedalsTitle: 'Simulador de Barretes e Condecorações',
    toolsMedalsBody:
      'A ordenação automática de precedência tem caráter auxiliar, apoiada nas regras públicas aplicáveis (incluindo o regime geral das medalhas militares previsto no Decreto-Lei n.º 316/2002, na sua redação atual). As imagens exportadas em PNG são meramente ilustrativas e não substituem documentação, validação protocolar nem registo oficial de titularidade.',
    toolsOtherTitle: 'Outras ferramentas e Modo Estudo',
    toolsOtherBody:
      'As conversões, coordenadas, siglas, toques de clarim, regras de protocolo e perguntas de treino servem apenas fins de preparação e cultura geral, devendo qualquer aplicação operacional ou avaliação formal reger-se pelos manuais e legislação vigentes.',
    privacyTitle: 'Política de Privacidade',
    privacyIntro:
      'A PostosPT funciona maioritariamente offline e não exige criação de conta, início de sessão nem preenchimento de nome, email ou telefone.',
    privacyLocalTitle: 'Dados guardados apenas no dispositivo',
    privacyLocalBody:
      'Preferências de idioma, favoritos, progresso no Quiz, medalhas, estado de estudo e o código de cópia de segurança permanecem exclusivamente no armazenamento local do teu navegador ou telemóvel. Podes apagá-los a qualquer momento ao limpar os dados do site ou desinstalar a aplicação.',
    privacyStatsTitle: 'Estatísticas de visitas anónimas e cliques',
    privacyStatsBody:
      'Para acompanhar o funcionamento técnico e a utilização geral da aplicação, são registadas métricas agregadas anónimas (visitas por sessão, cliques nos links da comunidade e origem aproximada por país) através do serviço Google Firebase Firestore. Na própria app, a estimativa de país é calculada localmente a partir do fuso horário e idioma do navegador; durante o transporte técnico HTTPS, o alojamento/fornecedor pode processar momentaneamente o endereço IP para entrega do pedido, não sendo usado pela PostosPT para identificar utilizadores ou criar perfis individuais.',
    privacyPollsTitle: 'Sondagens da Comunidade',
    privacyPollsBody:
      'Para aplicar o limite de 1 voto por dispositivo e apresentar os resultados agregados na aplicação, é utilizado um marcador técnico no navegador (localStorage / sessionStorage), sem associação a uma conta pessoal.',
    privacyLinksTitle: 'Ligações externas',
    privacyLinksBody:
      'Os atalhos para plataformas de terceiros (GitHub, Facebook, Messenger, TikTok, Discord ou JogarAirsoft.pt) estão sujeitos às políticas de privacidade e termos de utilização desses serviços.',
    privacyRightsTitle: 'Direitos do utilizador e contacto',
    privacyRightsBody:
      'Nos termos do Regulamento Geral sobre a Proteção de Dados (RGPD) e da Lei n.º 58/2019, podes pedir esclarecimentos ou exercer eventuais direitos aplicáveis (acesso, retificação ou eliminação) através dos canais da comunidade Última Razão ou do separador Issues do repositório público no GitHub. Assiste-te igualmente o direito de apresentar reclamação junto da Comissão Nacional de Proteção de Dados (CNPD).',
    privacyUpdated: 'Última atualização: janeiro de 2027.',
    statsToggleTitle: 'Estatísticas anónimas',
    statsToggleDesc: 'Registar visitas, instalações e cliques em links neste dispositivo.',
    statsToggleOn: 'Ativadas',
    statsToggleOff: 'Desativadas',
  },
  en: {
    disclaimerTitle: 'Independent & Unofficial Project Notice',
    disclaimerP1:
      'PostosPT is a free, open-source educational app developed under the independent Última Razão project. It has no affiliation, sponsorship, endorsement or official link with GNR, PSP, PJ, Maritime Police, Prison Guard, Armed Forces, Fire Services, ANEPC or any military, police or emergency institution of Portugal, Brazil, Spain, United States, United Kingdom, France, Italy, Germany, Angola, Cape Verde or Mozambique.',
    disclaimerP2:
      'All rank names, hierarchies and content rely solely on public sources. Vector illustrations, insignia, berets and decorations are schematic and informational only, not official representations, and must not be used to mislead regarding rank or public authority.',
    toolsTitle: 'Guidance Note — Calculators & Simulators',
    toolsIntro:
      'The tools inside the app are intended strictly for reference, study and informal support:',
    toolsPafTitle: 'Physical Fitness Calculator (PAF)',
    toolsPafBody:
      'Displayed scores (0–20 estimate and Pass/Fail status) are indicative based on known public standards. Official criteria, age brackets and thresholds vary by branch and recruitment notice, so always verify against official regulations.',
    toolsMedalsTitle: 'Ribbon Rack & Decorations Simulator',
    toolsMedalsBody:
      'Automatic precedence sorting is advisory and based on public rules (including Decree-Law 316/2002 for Portuguese military medals, as amended). Exported PNG images are illustrative only and do not replace official validation or entitlement records.',
    toolsOtherTitle: 'Other tools & Study Mode',
    toolsOtherBody:
      'Conversions, coordinates, acronyms, bugle calls, protocol rules and exam-prep questions serve educational and preparation purposes only; operational use or formal assessment must follow official manuals and law.',
    privacyTitle: 'Privacy Policy',
    privacyIntro:
      'PostosPT works mostly offline and requires no account creation, sign-in, name, email or phone number.',
    privacyLocalTitle: 'Device-only local data',
    privacyLocalBody:
      'Language preferences, favorites, Quiz progress, medals, study state and backup codes stay strictly in your browser/device local storage. You can delete them anytime by clearing site data or uninstalling the app.',
    privacyStatsTitle: 'Anonymous visit stats & clicks',
    privacyStatsBody:
      'To monitor general usage and technical health, aggregate anonymous metrics (visits per session, community link clicks and coarse country origin) are recorded via Google Firebase Firestore. Coarse country is estimated locally from browser timezone and language; during standard HTTPS transport, hosting providers may momentarily process IP addresses to deliver requests, never used by PostosPT to identify or profile users.',
    privacyPollsTitle: 'Community Polls',
    privacyPollsBody:
      'A technical browser marker (localStorage / sessionStorage) enforces 1 vote per device without linking votes to any personal account.',
    privacyLinksTitle: 'External links',
    privacyLinksBody:
      'Shortcuts to third-party platforms (GitHub, Facebook, Messenger, TikTok, Discord, JogarAirsoft.pt) are governed by their own privacy policies and terms.',
    privacyRightsTitle: 'User rights & contact',
    privacyRightsBody:
      'Under the GDPR and Portuguese Law 58/2019, you may request clarification or exercise applicable rights via the Última Razão community channels or the public GitHub repository Issues tab. You also have the right to lodge a complaint with CNPD.',
    privacyUpdated: 'Last updated: January 2027.',
    statsToggleTitle: 'Anonymous statistics',
    statsToggleDesc: 'Record visits, installs and link clicks on this device.',
    statsToggleOn: 'Enabled',
    statsToggleOff: 'Disabled',
  },
  es: {
    disclaimerTitle: 'Aviso de Proyecto Independiente y No Oficial',
    disclaimerP1:
      'PostosPT es una aplicación educativa, gratuita y de código abierto desarrollada en el ámbito del proyecto independiente Última Razão. No tiene afiliación, patrocinio, aprobación ni relación oficial con la GNR, PSP, PJ, Policía Marítima, Guardia de Prisiones, Fuerzas Armadas, Bomberos, ANEPC ni ninguna institución militar, policial o de emergencias de Portugal, Brasil, España, Estados Unidos, Reino Unido, Francia, Italia, Alemania, Angola, Cabo Verde o Mozambique.',
    disclaimerP2:
      'Todas las denominaciones, jerarquías y contenidos se basan exclusivamente en fuentes públicas. Las ilustraciones vectoriales, insignias, boinas y condecoraciones tienen carácter meramente esquemático e informativo y no deben utilizarse para inducir a error sobre autoridad pública.',
    toolsTitle: 'Nota Orientativa — Calculadoras y Simuladores',
    toolsIntro:
      'Las herramientas disponibles en la app se destinan únicamente a consulta, estudio y apoyo informal:',
    toolsPafTitle: 'Calculadora de Pruebas Físicas (PAF)',
    toolsPafBody:
      'Los resultados (estimación 0–20 y estado Apto/No apto) son indicativos y basados en tablas públicas. Los baremos pueden variar según fuerza, rama o convocatoria oficial, por lo que deben confirmarse siempre en los reglamentos vigentes.',
    toolsMedalsTitle: 'Simulador de Pasadores y Condecoraciones',
    toolsMedalsBody:
      'La ordenación automática es auxiliar y basada en normas públicas (incluido el Decreto-Ley n.º 316/2002 de Portugal). Las imágenes PNG exportadas son meramente ilustrativas y no sustituyen validación oficial.',
    toolsOtherTitle: 'Otras herramientas y Modo Estudio',
    toolsOtherBody:
      'Las conversiones, coordenadas, siglas, toques de clarín, protocolo y preguntas de preparación tienen fines educativos y de cultura general.',
    privacyTitle: 'Política de Privacidad',
    privacyIntro:
      'PostosPT funciona mayoritariamente sin conexión y no exige cuenta, inicio de sesión ni nombre, correo o teléfono.',
    privacyLocalTitle: 'Datos guardados solo en el dispositivo',
    privacyLocalBody:
      'Idioma, favoritos, progreso del Quiz, medallas, estado de estudio y código de respaldo permanecen únicamente en el almacenamiento local de tu navegador o móvil.',
    privacyStatsTitle: 'Estadísticas anónimas y clics',
    privacyStatsBody:
      'Se registran métricas agregadas anónimas (visitas por sesión, clics en enlaces de comunidad y país aproximado) mediante Google Firebase Firestore. La estimación de país se calcula localmente a partir de la zona horaria e idioma del navegador; durante el transporte HTTPS técnico el alojamiento puede procesar momentáneamente la IP sin que PostosPT identifique ni perfile usuarios.',
    privacyPollsTitle: 'Encuestas de la Comunidad',
    privacyPollsBody:
      'Se utiliza un marcador técnico local (localStorage / sessionStorage) para aplicar el límite de 1 voto por dispositivo sin cuenta personal.',
    privacyLinksTitle: 'Enlaces externos',
    privacyLinksBody:
      'Los enlaces a plataformas de terceros (GitHub, Facebook, Messenger, TikTok, Discord o JogarAirsoft.pt) están sujetos a sus propias políticas.',
    privacyRightsTitle: 'Derechos del usuario y contacto',
    privacyRightsBody:
      'De acuerdo con el RGPD y la Ley portuguesa 58/2019, puedes contactar a través de la comunidad Última Razão o de la pestaña Issues en GitHub. También tienes derecho a reclamar ante la CNPD.',
    privacyUpdated: 'Última actualización: enero de 2027.',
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
            <strong className="text-[var(--md-on-surface)]">{c.privacyPollsTitle}:</strong>{' '}
            {c.privacyPollsBody}
          </div>
          <div>
            <strong className="text-[var(--md-on-surface)]">{c.privacyLinksTitle}:</strong>{' '}
            {c.privacyLinksBody}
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
