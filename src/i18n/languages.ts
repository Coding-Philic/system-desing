export type SupportedLocale =
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'it'
  | 'nl'
  | 'pl'
  | 'ru'
  | 'tr'
  | 'ar'
  | 'hi'
  | 'bn'
  | 'ur'
  | 'ja'
  | 'ko'
  | 'zh-CN'
  | 'zh-TW'
  | 'id'
  | 'vi'
  | 'th';

export interface LanguageMeta {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', dir: 'ltr' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', dir: 'ltr' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', dir: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', dir: 'ltr' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', dir: 'ltr' },
];

export type UiKey =
  | 'appTitle'
  | 'tagline'
  | 'heroTitle'
  | 'heroSubtitle'
  | 'startFree'
  | 'exploreCurriculum'
  | 'resumeLesson'
  | 'curriculum'
  | 'searchPlaceholder'
  | 'stepOf'
  | 'prev'
  | 'next'
  | 'play'
  | 'pause'
  | 'reset'
  | 'speed'
  | 'previousLesson'
  | 'nextLesson'
  | 'completed'
  | 'free'
  | 'pro'
  | 'unlockPro'
  | 'languages'
  | 'progress'
  | 'openAccessOn'
  | 'proGateMode'
  | 'resetProgress'
  | 'bookmark'
  | 'bookmarked'
  | 'copyCode'
  | 'copied'
  | 'zoomFit'
  | 'allModules';

type PartialUiDict = Partial<Record<UiKey, string>>;

const EN_UI: Record<UiKey, string> = {
  appTitle: 'Designed to Scale',
  tagline: 'Interactive Visual System Design',
  heroTitle: 'Learn System Design Visually, Step by Step',
  heroSubtitle:
    'Master backend architecture across 40 animated lessons and 9 core modules. Trace every packet, failure mode, and scaling trade-off interactively.',
  startFree: 'Start Free (Foundations)',
  exploreCurriculum: 'Explore All 40 Lessons',
  resumeLesson: 'Resume Lesson',
  curriculum: 'Curriculum',
  searchPlaceholder: 'Search 40 lessons, concepts, or steps...',
  stepOf: 'Step {current} of {total}',
  prev: 'Prev',
  next: 'Next',
  play: 'Play',
  pause: 'Pause',
  reset: 'Restart',
  speed: 'Speed',
  previousLesson: 'Previous Lesson',
  nextLesson: 'Next Lesson',
  completed: 'Completed',
  free: 'Free',
  pro: 'Pro',
  unlockPro: 'Unlock Full Course',
  languages: '21 Languages',
  progress: 'Course Progress',
  openAccessOn: 'Open Access',
  proGateMode: 'Pro Gate Demo',
  resetProgress: 'Reset Progress',
  bookmark: 'Bookmark',
  bookmarked: 'Bookmarked',
  copyCode: 'Copy',
  copied: 'Copied',
  zoomFit: 'Fit',
  allModules: '9 Modules • 40 Animated Lessons',
};

const TRANSLATIONS: Partial<Record<SupportedLocale, PartialUiDict>> = {
  es: {
    heroTitle: 'Aprende Diseño de Sistemas Visualmente, Paso a Paso',
    startFree: 'Empezar Gratis (Fundamentos)',
    exploreCurriculum: 'Explorar 40 Lecciones',
    resumeLesson: 'Reanudar Lección',
    curriculum: 'Plan de Estudios',
    searchPlaceholder: 'Buscar 40 lecciones o conceptos...',
    stepOf: 'Paso {current} de {total}',
    prev: 'Anterior',
    next: 'Siguiente',
    play: 'Reproducir',
    pause: 'Pausar',
    reset: 'Reiniciar',
    previousLesson: 'Lección Anterior',
    nextLesson: 'Siguiente Lección',
    completed: 'Completado',
    free: 'Gratis',
    unlockPro: 'Desbloquear Curso Completo',
    progress: 'Progreso del Curso',
  },
  fr: {
    heroTitle: 'Apprenez le System Design Visuellement, Étape par Étape',
    startFree: 'Commencer Gratuitement',
    exploreCurriculum: 'Explorer les 40 Leçons',
    resumeLesson: 'Reprendre la Leçon',
    curriculum: 'Programme',
    searchPlaceholder: 'Rechercher parmi 40 leçons...',
    stepOf: 'Étape {current} sur {total}',
    prev: 'Préc.',
    next: 'Suiv.',
    play: 'Lire',
    pause: 'Pause',
    reset: 'Recommencer',
    previousLesson: 'Leçon Précédente',
    nextLesson: 'Leçon Suivante',
    completed: 'Terminé',
    free: 'Gratuit',
    unlockPro: 'Débloquer le Cours',
    progress: 'Progression',
  },
  de: {
    heroTitle: 'Systemdesign Visuell & Schritt für Schritt Lernen',
    startFree: 'Kostenlos Starten',
    exploreCurriculum: 'Alle 40 Lektionen',
    resumeLesson: 'Lektion Fortsetzen',
    curriculum: 'Lehrplan',
    searchPlaceholder: '40 Lektionen durchsuchen...',
    stepOf: 'Schritt {current} von {total}',
    prev: 'Zurück',
    next: 'Weiter',
    play: 'Abspielen',
    pause: 'Pause',
    reset: 'Neustart',
    previousLesson: 'Vorherige Lektion',
    nextLesson: 'Nächste Lektion',
    completed: 'Abgeschlossen',
    free: 'Kostenlos',
    unlockPro: 'Vollzugriff Freischalten',
    progress: 'Fortschritt',
  },
  pt: {
    heroTitle: 'Aprenda System Design Visualmente, Passo a Passo',
    startFree: 'Começar Grátis',
    exploreCurriculum: 'Explorar 40 Lições',
    resumeLesson: 'Retomar Lição',
    curriculum: 'Currículo',
    stepOf: 'Passo {current} de {total}',
    prev: 'Anterior',
    next: 'Próximo',
    play: 'Iniciar',
    pause: 'Pausar',
    free: 'Grátis',
  },
  it: {
    heroTitle: 'Impara il System Design Visivamente, Passo dopo Passo',
    startFree: 'Inizia Gratis',
    curriculum: 'Programma',
    stepOf: 'Passo {current} di {total}',
    prev: 'Prec.',
    next: 'Succ.',
    play: 'Avvia',
    pause: 'Pausa',
  },
  nl: {
    heroTitle: 'Leer System Design Visueel, Stap voor Stap',
    startFree: 'Gratis Starten',
    curriculum: 'Curriculum',
    stepOf: 'Stap {current} van {total}',
    prev: 'Vorige',
    next: 'Volgende',
  },
  pl: {
    heroTitle: 'Ucz się System Design Wizualnie, Krok po Kroku',
    startFree: 'Zacznij za darmo',
    curriculum: 'Program',
    stepOf: 'Krok {current} z {total}',
    prev: 'Wstecz',
    next: 'Dalej',
  },
  ru: {
    heroTitle: 'Изучайте System Design наглядно, шаг за шагом',
    startFree: 'Начать бесплатно',
    exploreCurriculum: 'Все 40 уроков',
    curriculum: 'Программа',
    stepOf: 'Шаг {current} из {total}',
    prev: 'Назад',
    next: 'Далее',
    play: 'Пуск',
    pause: 'Пауза',
    free: 'Бесплатно',
  },
  tr: {
    heroTitle: 'Sistem Tasarımını Adım Adım Görsel Olarak Öğrenin',
    startFree: 'Ücretsiz Başla',
    curriculum: 'Müfredat',
    stepOf: 'Adım {current} / {total}',
    prev: 'Önceki',
    next: 'Sonraki',
  },
  ar: {
    appTitle: 'Designed to Scale',
    heroTitle: 'تعلّم تصميم الأنظمة بصرياً، خطوة بخطوة',
    heroSubtitle:
      'أتقن معمارية الخوادم الموزعة عبر 40 درساً تفاعلياً متحركاً في 9 وحدات أساسية.',
    startFree: 'ابدأ مجاناً (الأساسيات)',
    exploreCurriculum: 'استكشف جميع الدروس (40)',
    resumeLesson: 'استئناف الدرس',
    curriculum: 'المنهج الدراسي',
    searchPlaceholder: 'ابحث في 40 درساً ومفهوماً...',
    stepOf: 'الخطوة {current} من {total}',
    prev: 'السابق',
    next: 'التالي',
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    reset: 'إعادة',
    previousLesson: 'الدرس السابق',
    nextLesson: 'الدرس التالي',
    completed: 'مكتمل',
    free: 'مجاني',
    unlockPro: 'فتح الدورة الكاملة',
    progress: 'تقدم الدورة',
  },
  hi: {
    heroTitle: 'सिस्टम डिज़ाइन को विज़ुअली और स्टेप-बाय-स्टेप सीखें',
    heroSubtitle:
      '9 मॉड्यूल और 40 एनिमेटेड इंटरैक्टिव पाठों के माध्यम से बैकएंड आर्किटेक्चर में महारत हासिल करें।',
    startFree: 'मुफ़्त शुरू करें (Foundations)',
    exploreCurriculum: 'सभी 40 पाठ देखें',
    resumeLesson: 'पाठ फिर से शुरू करें',
    curriculum: 'पाठ्यक्रम',
    searchPlaceholder: '40 पाठ और कॉन्सेप्ट खोजें...',
    stepOf: 'चरण {current} / {total}',
    prev: 'पिछला',
    next: 'अगला',
    play: 'चलाएं',
    pause: 'रोकें',
    reset: 'रीसेट',
    previousLesson: 'पिछला पाठ',
    nextLesson: 'अगला पाठ',
    completed: 'पूर्ण',
    free: 'मुफ़्त',
    unlockPro: 'पूरा कोर्स अनलॉक करें',
    progress: 'कोर्स प्रगति',
  },
  bn: {
    heroTitle: 'ধাপে ধাপে ভিজ্যুয়ালি সিস্টেম ডিজাইন শিখুন',
    startFree: 'বিনামূল্যে শুরু করুন',
    curriculum: 'পাঠ্যক্রম',
    stepOf: 'ধাপ {current} / {total}',
    prev: 'পূর্ববর্তী',
    next: 'পরবর্তী',
  },
  ur: {
    heroTitle: 'سسٹم ڈیزائن کو بصری طور پر قدم بہ قدم سیکھیں',
    startFree: 'مفت شروع کریں',
    curriculum: 'نصاب',
    stepOf: 'مرحلہ {current} از {total}',
    prev: 'پچھلا',
    next: 'اگلا',
    play: 'چلائیں',
    pause: 'روکیں',
    free: 'مفت',
  },
  ja: {
    heroTitle: 'システム設計を視覚的にステップバイステップで学ぶ',
    heroSubtitle:
      '9つのモジュール・40のアニメーション付きインタラクティブレッスンで分散アーキテクチャを体系的に習得します。',
    startFree: '無料で始める (Foundations)',
    exploreCurriculum: '全40レッスンを見る',
    resumeLesson: 'レッスンを再開',
    curriculum: 'カリキュラム',
    searchPlaceholder: '40のレッスンや概念を検索...',
    stepOf: 'ステップ {current} / {total}',
    prev: '前へ',
    next: '次へ',
    play: '再生',
    pause: '一時停止',
    reset: '最初へ',
    previousLesson: '前のレッスン',
    nextLesson: '次のレッスン',
    completed: '完了',
    free: '無料',
    unlockPro: '全コースをアンロック',
    progress: '学習の進捗',
  },
  ko: {
    heroTitle: '시스템 디자인을 시각적으로 단계별로 배우세요',
    startFree: '무료로 시작하기',
    exploreCurriculum: '40개 레슨 모두 보기',
    curriculum: '커리큘럼',
    stepOf: '{current} / {total} 단계',
    prev: '이전',
    next: '다음',
    play: '재생',
    pause: '일시정지',
    free: '무료',
  },
  'zh-CN': {
    heroTitle: '通过交互式动画一步步可视化学习系统设计',
    heroSubtitle:
      '涵盖 9 大核心模块与 40 节动画交互课程，直观追踪请求链路、扩展瓶颈与容错机制。',
    startFree: '免费开始 (基础模块)',
    exploreCurriculum: '浏览全部 40 节课程',
    resumeLesson: '继续学习',
    curriculum: '课程目录',
    searchPlaceholder: '搜索 40 节课程与核心概念...',
    stepOf: '第 {current} / {total} 步',
    prev: '上一步',
    next: '下一步',
    play: '播放',
    pause: '暂停',
    reset: '重播',
    previousLesson: '上一课',
    nextLesson: '下一课',
    completed: '已完成',
    free: '免费',
    unlockPro: '解锁全部课程',
    progress: '学习进度',
  },
  'zh-TW': {
    heroTitle: '透過互動動畫一步步視覺化學習系統設計',
    startFree: '免費開始 (基礎模組)',
    curriculum: '課程目錄',
    stepOf: '第 {current} / {total} 步',
    prev: '上一步',
    next: '下一步',
    play: '播放',
    pause: '暫停',
    free: '免費',
  },
  id: {
    heroTitle: 'Pelajari System Design Secara Visual, Langkah demi Langkah',
    startFree: 'Mulai Gratis',
    curriculum: 'Kurikulum',
    stepOf: 'Langkah {current} dari {total}',
    prev: 'Sebelumnya',
    next: 'Berikutnya',
    free: 'Gratis',
  },
  vi: {
    heroTitle: 'Học System Design Trực Quan Từng Bước Một',
    startFree: 'Bắt đầu miễn phí',
    curriculum: 'Chương trình học',
    stepOf: 'Bước {current} / {total}',
    prev: 'Trước',
    next: 'Tiếp',
  },
  th: {
    heroTitle: 'เรียนรู้ System Design แบบเห็นภาพทีละขั้นตอน',
    startFree: 'เริ่มเรียนฟรี',
    curriculum: 'หลักสูตร',
    stepOf: 'ขั้นตอนที่ {current} จาก {total}',
    prev: 'ก่อนหน้า',
    next: 'ถัดไป',
  },
};

export function getLanguageMeta(code: SupportedLocale): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export function tUi(
  locale: SupportedLocale,
  key: UiKey,
  vars?: Record<string, string | number>,
): string {
  const dict = TRANSLATIONS[locale];
  let text = dict?.[key] ?? EN_UI[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
