/* ----------------------------------------------------
   AEGIS SIEM // CORE ENGINE & TELEMETRY CONTROLLER
   IMPLEMENTS STATE MACHINES, WEB AUDIO SYNTH, EVENTS
   ---------------------------------------------------- */

// --- Global SIEM Dashboard State ---
const SIEM_STATE = {
  totalEvents: 1482903,
  criticalAlerts: 14,
  activeThreats: 3,
  securityPosture: 98.4,
  isPaused: false,
  logFilter: 'all',
  searchQuery: '',
  audioEnabled: false,
  lockdownMode: false,
  lockdownDuration: 0,
  lockdownTimerInterval: null,
  activeSessions: [],
  logsList: [],
  maxLogsBuffer: 500,
  alarmLoopInterval: null,
  wsClient: null,
  wsUrl: 'ws://localhost:3001/ws/security-stream',
  isWsConnected: false,
  mockFeedInterval: null,
  language: 'en' // Default language
};

// --- Localization Translation Matrix (EN, UZ, RU) ---
const TRANSLATIONS = {
  en: {
    tab_title: "AEGIS NEURAL SIEM v4.8 // SECURITY OPERATIONS CENTER",
    app_title: "AEGIS NEURAL SIEM",
    app_subtitle: "AUTONOMOUS THREAT INTELLIGENCE & DETECTION MATRIX",
    status_nominal: "SYSTEM STATE: NOMINAL",
    status_warning: "SYSTEM STATE: ELEVATED THREATS",
    status_critical: "SYSTEM STATE: RED ALERT CRITICAL",
    threat_profile: "GLOBAL THREAT PROFILE:",
    threat_nominal: "NOMINAL (GUARD-1)",
    threat_elevated: "ELEVATED (GUARD-3)",
    threat_critical: "CRITICAL (GUARD-5)",
    time_utc: "UTC",
    kpi_events: "SEC EVENTS INGESTED // 24H",
    kpi_datarate: "INBOUND DATARATE:",
    kpi_alerts: "CRITICAL ALERTS PENDING",
    kpi_urgent: "URGENT",
    kpi_arcs_detected: "UNRESOLVED THREAT ARCS DETECTED",
    kpi_threats: "ACTIVE INTRUSION THREATS",
    kpi_attacks_active: "ATTACKS ACTIVE",
    kpi_intel_level: "INTELLIGENCE THREAT LEVEL INDEX: 84.1%",
    kpi_posture: "SECURITY POSTURE INDEX",
    kpi_shields: "SHIELDS CAPACITY // FULL NOMINAL CAPACITY",
    deck_cntrl_title: "🛡️ CORE SECURITY OPERATIONS CONTROLS",
    deck_command_modules: "SYSTEM COMMAND MODULES",
    btn_attack: "🔥 SIMULATE BRUTEATTACK",
    btn_lockdown: "🚨 SYSTEM DECREE LOCKDOWN",
    btn_purge: "🟢 PURGE RESOLVED VECTORS",
    deck_shields: "FIREWALL SHIELD SECTORS",
    sector_secure: "100% SECURE",
    sector_mitigated: "INTRUSIONS MITIGATED",
    deck_logistics: "THREAT ATTACK VECTORS LOGISTICS",
    deck_map_title: "🌍 DYNAMIC CYBER ATTACK GEOGRAPHIC TARGET VECTORS",
    map_monitoring: "MONITORING GEOGRAPHIC INTEL FEED // ALL PORTS LISTENING",
    map_telemetry_title: "TELEMETRY DECODER ACTIVE",
    legend_targets: "Target Nodes",
    legend_threats: "Threat Center",
    legend_pings: "Suspicious Ping",
    legend_arcs: "Attack Arc",
    deck_logs_title: "🖥️ LOG TERMINAL REAL-TIME INGESTION",
    search_placeholder: "Search logs (IP, Action, Severity)...",
    btn_pause_feed: "PAUSE FEED",
    btn_resume_feed: "RESUME FEED",
    filter_all: "ALL LOGS",
    filter_critical: "CRITICAL",
    filter_warning: "WARNING",
    filter_authorized: "AUTHORIZED",
    logs_buffer: "TERMINAL BUFFER: 500/500 LOGS PRINTED",
    logs_scroll: "SCROLL LOCK: ACTIVE",
    deck_sessions_title: "👥 USER CONCURRENT SYSTEM SESSIONS MATRIX",
    badge_sessions_active: "12 ACTIVE USER CHANNELS",
    table_admin: "ADMIN USER",
    table_role: "ROLE CLASSIFICATION",
    table_ip: "IP LOCALIZATION",
    table_locale: "LOCALE",
    table_login: "LOGIN TIMESTAMP",
    table_duration: "ACTIVE DURATION",
    table_security: "CHANNEL SECURITY",
    table_action: "DEFENSIVE TERMINAL ACTION",
    deck_heatmap_title: "📈 BRUTE-FORCE CORRELATION & FAILED LOGIN HEATMAP",
    badge_monitoring: "MONITORING TARGET ACCOUNTS",
    heatmap_max_tries: "MAX FAILED CONCURRENT TRIES",
    heatmap_blacklists: "FIREWALL BLACKLISTS AUTOMATED",
    heatmap_failed_hour: "FAILED LOGINS BY HOUR (24H TRACK)",
    drawer_title: "👁️‍🗨️ DETAILED CYBERATTACK PACKET DECODER",
    lockdown_title: "EMERGENCY LOCKDOWN ACTIVE",
    lockdown_sub: "CORE SYSTEM PARTITIONS IN ISOLATION // ALL ACTIVE SESSIONS TERMINATED // FIREWALL SHELLS AT 100%",
    lockdown_duration: "LOCKDOWN DURATION:",
    btn_cancel_lockdown: "TERMINATE LOCKDOWN DECREE",
    audio_banner: "SOC AUDIOPHONIC COGNITION READY. CLICK TO INITIALIZE SYNTH AUDIBLE ENGAGEMENT.",
    btn_enable_audio: "INITIALIZE SYSTEM AUDIO",
    sys_stream_linked: "LIVE TELEMETRY STREAM LINKED. SUSPENDING NEURAL SIMULATION BASELINE.",
    sys_stream_offline: "LIVE TELEMETRY STREAM OFFLINE. REVERTING TO AUTONOMOUS NEURAL SIMULATION...",
    session_revoke_confirm: "[AEGIS SIEM CONTROL] Revoke auth tokens and quarantine concurrent session for user: {user}?",
    session_quarantine_done: "[AEGIS CENTRAL CONTROL] Quarantine decree issued for network address: {ip}. IP added to firewall blacklist pool.",
    purge_msg: "[AEGIS CONTROL MATRIX] Active cyber security alert state successfully purged. All firewall shields restored to green levels.",
    attacker_loc: "Shanghai, China",
    attacker_sh: "Shanghai, CN",
    sim_attack_alert: "ALERT // EXPLOIT TARGETING MAIN DIAL PORT 22 DETECTED // FROM IP {ip}",
    sim_attack_msg: "CRITICAL INTRUSION ATTACK VECTOR DETECTED: Multi-threaded exploit attempt",
    btn_revoke_txt: "REVOKE TOKEN"
  },
  uz: {
    tab_title: "AEGIS NEURAL SIEM v4.8 // KIBERXAVFSIZLIK OPERATSIYALARI MARKAZI",
    app_title: "AEGIS NEURAL SIEM",
    app_subtitle: "MUVOFIQ TAHDID TAHLILI VA AVTONOM ANIQLASH MATRIXI",
    status_nominal: "TIZIM HOLATI: NOMINAL",
    status_warning: "TIZIM HOLATI: YUQORI XAVF-XATARLAR",
    status_critical: "TIZIM HOLATI: FAVQULODDA QIZIL ALERT",
    threat_profile: "GLOBAL XAVF PROFILI:",
    threat_nominal: "NOMINAL (GUARD-1)",
    threat_elevated: "YUQORI (GUARD-3)",
    threat_critical: "FAVQULODDA (GUARD-5)",
    time_utc: "UTC",
    kpi_events: "QABUL QILINGAN XAVFSIZLIK HODISALARI // 24 SOAT",
    kpi_datarate: "KIRISH TEZLIGI:",
    kpi_alerts: "KUTILAYOTGAN XAVFLI OGOHLANTIRISHLAR",
    kpi_urgent: "TEZKOR",
    kpi_arcs_detected: "HAL ETILMAGAN KIBER-TAHDIDLAR ANIQLANDI",
    kpi_threats: "FAOL KIBER-TAHDIDLAR",
    kpi_attacks_active: "FAOL HUJUMLAR",
    kpi_intel_level: "TAHLILIY TAHDID DARAJASI INDEKSI: 84.1%",
    kpi_posture: "XAVFSIZLIK INDEKSI",
    kpi_shields: "HIMOYA SHALTI // TO'LIQ NOMINAL QUVVAT",
    deck_cntrl_title: "🛡️ TIZIMNING CORE XAVFSIZLIK BOSHQARUV TUGMALARI",
    deck_command_modules: "TIZIM BOSHQARUV MODULLARI",
    btn_attack: "🔥 HUJUMNI SIMULYATSIYA QILISH",
    btn_lockdown: "🚨 TIZIMNI FAVQULODDA BLOKLASH",
    btn_purge: "🟢 TAHDIDLARNI TOZALASH",
    deck_shields: "FAYRVALL QALQON SEKTORLARI",
    sector_secure: "100% XAVFSIZ",
    sector_mitigated: "XAVFLAR BARTARAF ETILDI",
    deck_logistics: "TAHDID HUJUMLARI LOGISTIKASI",
    deck_map_title: "🌍 GEOGRAFIK KIBER-HUJUM MAQSAD VEKTORLARI",
    map_monitoring: "GEOGRAFIK AXBOROT OQIMI MONITORINGI // BARCHA PORTLAR TINGLANMOQDA",
    map_telemetry_title: "TELEMETRIYA DEKODERI FAOL",
    legend_targets: "Nishon Tugunlar",
    legend_threats: "Xavf Markazi",
    legend_pings: "Shubhali Pinglar",
    legend_arcs: "Hujum Yoyi",
    deck_logs_title: "🖥️ LOG TERMINALI REAL-VAQTLI QABUL QILISH",
    search_placeholder: "Loglarni qidirish (IP, Hodisa, Daraja)...",
    btn_pause_feed: "OQIMNI TO'XTATISH",
    btn_resume_feed: "OQIMNI DAVOM ETTIRISH",
    filter_all: "BARCHA LOGLAR",
    filter_critical: "XAVFLI (CRITICAL)",
    filter_warning: "OGOHLANTIRISH",
    filter_authorized: "RUXSAT ETILGAN",
    logs_buffer: "TERMINAL BUFERI: 500/500 LOGS CHOP ETILDI",
    logs_scroll: "SCROLL LOCK: FAOL",
    deck_sessions_title: "👥 TIZIMDAGI FAOL FOYDALANUVCHILAR MATRITSASI",
    badge_sessions_active: "12 TA FAOL FOYDALANUVCHI KANALI",
    table_admin: "ADMIN FOYDALANUVCHI",
    table_role: "ROL TASNIFI",
    table_ip: "IP LOKALIZATSIYASI",
    table_locale: "LOKATSIYA",
    table_login: "LOGIN VAQTI",
    table_duration: "FAOLIK MUDDATI",
    table_security: "KANAL XAVFSIZLIGI",
    table_action: "HIMOYA TERMINAL CHORASI",
    deck_heatmap_title: "📈 BRUTE-FORCE KORRELATSIYASI VA FAILED LOGINLAR HEATMAP'I",
    badge_monitoring: "NAZORAT OSTIDAGI PROFILLAR",
    heatmap_max_tries: "MAKSIMAL XATO URINISHLAR",
    heatmap_blacklists: "AVTOMATLASHTIRILGAN FAYRVOL BLOKLARI",
    heatmap_failed_hour: "SOATLIK FAILED LOGINLAR (24S MONITOR)",
    drawer_title: "👁️‍🗨️ TAFSILOTLI KIBER-HUJUM PACKET DEKODERI",
    lockdown_title: "FAVQULODDA TIZIM BLOKLANISHI FAOL",
    lockdown_sub: "TIZIMNING ASOSIY QISMLARI IZOLYATSIYADA // BARCHA SEANSLAR YOPILDI // FAYRVALL SHALTI 100% DA",
    lockdown_duration: "LOCKDOWN MUDDATI:",
    btn_cancel_lockdown: "BLOKLASH REJIMINI BEKOR QILISH",
    audio_banner: "SOC AUDIO TIZIMI TAYYOR. SINTEZATOR OVOZLARINI FAOLASHTIRISH UCHUN BOSING.",
    btn_enable_audio: "TIZIM OVOZLARINI YOQISH",
    sys_stream_linked: "REAL VAQTLI LOGLAR OQIMI ULANDI. SIMULYATSIYA TO'XTATILDI.",
    sys_stream_offline: "REAL VAQTLI LOGLAR OQIMI OFLAYN. SIMULYATSIYAGA QAYTILMOQDA...",
    session_revoke_confirm: "[AEGIS SIEM CENTRAL] Foydalanuvchi {user} ning sessiya ruxsatnomasini bekor qilmoqchimisiz?",
    session_quarantine_done: "[AEGIS CENTRAL CONTROL] Tarmoq manzili: {ip} uchun karantin e'lon qilindi va fayrvolga qo'shildi.",
    purge_msg: "[AEGIS CONTROL MATRIX] Faol kiber-tahdidlar muvaffaqiyatli tozalandi. Barcha himoya tizimlari nominal holatga qaytarildi.",
    attacker_loc: "Shanxay, Xitoy",
    attacker_sh: "Shanxay, CN",
    sim_attack_alert: "DIQQAT // PORT 22 PORTIGA EXPLOIT HUJUMI ANIQLANDI // IP: {ip}",
    sim_attack_msg: "CRITICAL KIBER-HUJUM DETEKTORI: Ko'p tarmoqli brute-force urinishi",
    btn_revoke_txt: "BEKOR QILISH"
  },
  ru: {
    tab_title: "AEGIS NEURAL SIEM v4.8 // ЦЕНТР УПРАВЛЕНИЯ БЕЗОПАСНОСТЬЮ",
    app_title: "AEGIS NEURAL SIEM",
    app_subtitle: "АВТОНОМНАЯ МАТРИЦА АНАЛИЗА И ОБНАРУЖЕНИЯ УГРОЗ",
    status_nominal: "СОСТОЯНИЕ СИСТЕМЫ: НОМИНАЛЬНОЕ",
    status_warning: "СОСТОЯНИЕ СИСТЕМЫ: ПОВЫШЕННЫЕ УГРОЗЫ",
    status_critical: "СОСТОЯНИЕ СИСТЕМЫ: КРИТИЧЕСКАЯ ТРЕВОГА",
    threat_profile: "ГЛОБАЛЬНЫЙ ПРОФИЛЬ УГРОЗ:",
    threat_nominal: "НОМИНАЛЬНЫЙ (GUARD-1)",
    threat_elevated: "ПОВЫШЕННЫЙ (GUARD-3)",
    threat_critical: "КРИТИЧЕСКИЙ (GUARD-5)",
    time_utc: "UTC",
    kpi_events: "ОБРАБОТАНО СОБЫТИЙ // 24Ч",
    kpi_datarate: "СКОРОСТЬ ВХОДЯЩИХ ДАННЫХ:",
    kpi_alerts: "КРИТИЧЕСКИЕ УГРОЗЫ В ОЧЕРЕДИ",
    kpi_urgent: "СРОЧНО",
    kpi_arcs_detected: "ОБНАРУЖЕНЫ НЕРАЗРЕШЕННЫЕ ВЕКТОРЫ АТАК",
    kpi_threats: "АКТИВНЫЕ КИБЕРАТАКИ",
    kpi_attacks_active: "АТАКИ АКТИВНЫ",
    kpi_intel_level: "ИНДЕКС УГРОЗ БЕЗОПАСНОСТИ: 84.1%",
    kpi_posture: "ИНДЕКС БЕЗОПАСНОСТИ СИСТЕМЫ",
    kpi_shields: "ЕМКОСТЬ ЩИТОВ // ПОЛНЫЙ НОМИНАЛ",
    deck_cntrl_title: "🛡️ ОСНОВНЫЕ ОРГАНЫ УПРАВЛЕНИЯ БЕЗОПАСНОСТЬЮ",
    deck_command_modules: "СИСТЕМНЫЕ КОМАНДНЫЕ МОДУЛИ",
    btn_attack: "🔥 СИМУЛИРОВАТЬ КИБЕРАТАКУ",
    btn_lockdown: "🚨 БЛОКИРОВКА СИСТЕМЫ LOCKDOWN",
    btn_purge: "🟢 ОЧИСТИТЬ УСТРАНЕННЫЕ УГРОЗЫ",
    deck_shields: "СЕКТОРЫ СЕТЕВЫХ ЭКРАНОВ FIREWALL",
    sector_secure: "100% БЕЗОПАСНО",
    sector_mitigated: "УГРОЗЫ НЕЙТРАЛИЗОВАНЫ",
    deck_logistics: "ЛОГИСТИКА ВЕКТОРОВ УГРОЗ",
    deck_map_title: "🌍 ДИНАМИЧЕСКИЕ ГЕОГРАФИЧЕСКИЕ НАПРАВЛЕНИЯ КИБЕРАТАК",
    map_monitoring: "ГЕОГРАФИЧЕСКИЙ ИНТЕЛ-МОНИТОРИНГ // ВСЕ ПОРТЫ ПРОСЛУШИВАЮТСЯ",
    map_telemetry_title: "ТЕЛЕМЕТРИЧЕСКИЙ ДЕКОДЕР АКТИВЕН",
    legend_targets: "Целевые узлы",
    legend_threats: "Центр угроз",
    legend_pings: "Подозрительный пинг",
    legend_arcs: "Дуга атаки",
    deck_logs_title: "🖥️ ТЕРМИНАЛ СИСТЕМНЫХ ЛОГОВ В РЕАЛЬНОМ ВРЕМЕНИ",
    search_placeholder: "Поиск логов (IP, Событие, Угроза)...",
    btn_pause_feed: "ПРИОСТАНОВИТЬ ПОТОК",
    btn_resume_feed: "ВОЗОБНОВИТЬ ПОТОК",
    filter_all: "ВСЕ ЛОГИ",
    filter_critical: "КРИТИЧЕСКИЕ",
    filter_warning: "ПРЕДУПРЕЖДЕНИЯ",
    filter_authorized: "РАЗРЕШЕННЫЕ",
    logs_buffer: "БУФЕР ТЕРМИНАЛА: 500/500 ЛОГОВ НАПЕЧАТАНО",
    logs_scroll: "SCROLL LOCK: АКТИВЕН",
    deck_sessions_title: "👥 МАТРИЦА АКТИВНЫХ СЕССИЙ ПОЛЬЗОВАТЕЛЕЙ",
    badge_sessions_active: "12 АКТИВНЫХ КАНАЛОВ ПОЛЬЗОВАТЕЛЕЙ",
    table_admin: "АДМИНИСТРАТОР",
    table_role: "КЛАССИФИКАЦИЯ РОЛИ",
    table_ip: "ЛОКАЛИЗАЦИЯ IP",
    table_locale: "ГЕО-ЛОКАЦИЯ",
    table_login: "ВРЕМЯ ВХОДА",
    table_duration: "ВРЕМЯ АКТИВНОСТИ",
    table_security: "БЕЗОПАСНОСТЬ КАНАЛА",
    table_action: "ЗАЩИТНОЕ ДЕЙСТВИЕ SOC",
    deck_heatmap_title: "📈 КОРРЕЛЯЦИЯ BRUTE-FORCE И HEATMAP НЕУДАЧНЫХ ВХОДОВ",
    badge_monitoring: "МОНИТОРИНГ ЦЕЛЕВЫХ АККАУНТОВ",
    heatmap_max_tries: "МАКС. ПОПЫТОК НЕУДАЧНОГО ВХОДА",
    heatmap_blacklists: "АВТОМАТИЧЕСКИЕ БЛОКИРОВКИ БРАНДМАУЭРА",
    heatmap_failed_hour: "НЕУДАЧНЫЕ ВХОДЫ ПО ЧАСАМ (МОНИТОР 24Ч)",
    drawer_title: "👁️‍🗨️ ДЕКОДЕР СЕТЕВЫХ ПАКЕТОВ КИБЕРАТАКИ",
    lockdown_title: "ЭКСТРЕННАЯ БЛОКИРОВКА СИСТЕМЫ АКТИВНА",
    lockdown_sub: "ОСНОВНЫЕ РАЗДЕЛЫ СИСТЕМЫ ИЗОЛИРОВАНЫ // ВСЕ СЕССИИ ПРЕРВАНЫ // ЩИТЫ FIREWALL НА 100%",
    lockdown_duration: "ДЛИТЕЛЬНОСТЬ БЛОКИРОВКИ:",
    btn_cancel_lockdown: "ОТМЕНИТЬ РЕЖИМ БЛОКИРОВКИ",
    audio_banner: "СИСТЕМА SOC ГОТОВА К ЗВУКОВОМУ СОПРОВОЖДЕНИЮ. НАЖМИТЕ ДЛЯ АКТИВАЦИИ СИНТЕЗАТОРА.",
    btn_enable_audio: "ВКЛЮЧИТЬ СИНТЕЗАТОР ЗВУКА",
    sys_stream_linked: "ПОТОК ТЕЛЕМЕТРИИ В РЕАЛЬНОМ ВРЕМЕНИ ПОДКЛЮЧЕН. СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА.",
    sys_stream_offline: "ПОТОК ТЕЛЕМЕТРИИ ОФЛАЙН. ВОЗВРАТ К АВТОНОМНОЙ СИМУЛЯЦИИ...",
    session_revoke_confirm: "[AEGIS CENTRAL] Аннулировать сессионные ключи для пользователя: {user}?",
    session_quarantine_done: "[AEGIS CENTRAL CONTROL] Объявлен карантин для сетевого адреса: {ip}. IP внесен в черный список брандмауэра.",
    purge_msg: "[AEGIS CONTROL MATRIX] Активные угрозы успешно устранены. Все системы защиты переведены в штатный режим.",
    attacker_loc: "Шанхай, Китай",
    attacker_sh: "Шанхай, CN",
    sim_attack_alert: "ВНИМАНИЕ // ОБНАРУЖЕНА АТАКА EXPLOIT НА ПОРТ SSH 22 // IP: {ip}",
    sim_attack_msg: "ДЕТЕКТОР КРИТИЧЕСКОЙ АТАКИ: Многопоточная попытка подбора пароля (Brute-force)",
    btn_revoke_txt: "АННУЛИРОВАТЬ"
  }
};

// Safe localStorage wrapper to prevent sandboxed iframe or local file protocol SecurityErrors
const safeStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }
};

// Get translation helper
function getTranslation(key) {
  const lang = SIEM_STATE.language || 'en';
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS['en']?.[key] || key;
}

// Set global active language
function setLanguage(lang) {
  try {
    if (!TRANSLATIONS[lang]) lang = 'en';
    SIEM_STATE.language = lang;
    safeStorage.setItem('aegis_siem_lang', lang);

    // 1. Translate browser document title
    document.title = getTranslation('tab_title');

    // 2. Translate all [data-i18n] elements smartly
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const translation = TRANSLATIONS[lang] && TRANSLATIONS[lang][key];
      if (!translation) return;

      // Check if element has child ELEMENT nodes (e.g. legend-dot spans, v-tag spans)
      const hasChildElements = el.querySelector('*') !== null;

      if (hasChildElements) {
        // Only replace the last text node — preserve inner child elements
        // Walk child nodes in reverse and update the first text node found
        let replaced = false;
        for (let i = el.childNodes.length - 1; i >= 0; i--) {
          const node = el.childNodes[i];
          if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
            node.textContent = translation;
            replaced = true;
            break;
          }
        }
        // If no text node found at end, append one
        if (!replaced) {
          el.appendChild(document.createTextNode(translation));
        }
      } else {
        // Safe to replace full textContent — no child elements to lose
        el.textContent = translation;
      }
    });

    // 3. Translate placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
        el.placeholder = TRANSLATIONS[lang][key];
      }
    });

    // 4. Update active language button highlight
    document.querySelectorAll('.lang-btn').forEach(btn => {
      if (btn.getAttribute('data-lang') === lang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // 5. Update html lang attribute for accessibility
    document.documentElement.lang = lang;

    // 6. Refresh dynamic UI labels
    updateHudMetrics();
    renderSessionsTable();

  } catch (err) {
    console.error('[AEGIS SIEM] setLanguage error:', err);
  }
}


// --- Web Audio API Synth Node ---
let audioCtx = null;
let alarmOscillator = null;
let alarmGain = null;

function initAudioContext() {
  if (audioCtx) return;
  // Initialize context
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  SIEM_STATE.audioEnabled = true;
  
  // Adjust UI buttons
  const btnToggle = document.getElementById('btn-toggle-sound');
  const banner = document.getElementById('audio-banner');
  
  btnToggle.classList.remove('muted');
  banner.classList.add('hidden');
  
  // Play subtle system startup chime
  playSuccessSound();
}

function toggleAudio() {
  const btnToggle = document.getElementById('btn-toggle-sound');
  if (!audioCtx) {
    initAudioContext();
    return;
  }
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
    SIEM_STATE.audioEnabled = true;
    btnToggle.classList.remove('muted');
    playClickSound();
  } else if (audioCtx.state === 'running') {
    audioCtx.suspend();
    SIEM_STATE.audioEnabled = false;
    btnToggle.classList.add('muted');
  }
}

// --- Synthesizer Sound Libraries (Web Audio API) ---

// 1. Digital Click Blip
function playClickSound(freq = 1200, duration = 0.04) {
  if (!SIEM_STATE.audioEnabled || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    // Exponential frequency decay
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + duration);
    
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) { console.warn('Synth error:', e); }
}

// 2. Alert Success Rising Chime
function playSuccessSound() {
  if (!SIEM_STATE.audioEnabled || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      
      gainNode.gain.setValueAtTime(0.06, now + idx * 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.12);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.15);
    });
  } catch (e) { console.warn('Synth error:', e); }
}

// 3. Cyber Threat Warning Sound (Dual Ring Modulator)
function playWarningSound() {
  if (!SIEM_STATE.audioEnabled || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const duration = 0.4;
    
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(120, now);
    osc1.frequency.linearRampToValueAtTime(320, now + duration);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(122, now); // Detuned for chorus beats
    
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc1.start();
    osc2.start();
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  } catch (e) { console.warn('Synth error:', e); }
}

// 4. Lockdown Sweep Sirens
function playLockdownSound(isStarting = true) {
  if (!SIEM_STATE.audioEnabled || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const duration = 1.2;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sawtooth';
    if (isStarting) {
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + duration);
    } else {
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + duration);
    }
    
    gainNode.gain.setValueAtTime(0.12, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(now + duration);
  } catch (e) { console.warn('Synth error:', e); }
}

// 5. Active Loop Emergency Alarm Klaxon
function startAlarmLoop() {
  if (SIEM_STATE.alarmLoopInterval) clearInterval(SIEM_STATE.alarmLoopInterval);
  
  // Play immediately
  playWarningSound();
  
  SIEM_STATE.alarmLoopInterval = setInterval(() => {
    if (SIEM_STATE.audioEnabled && audioCtx) {
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.35);
        
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(now + 0.4);
      } catch (e) {}
    }
  }, 600);
}

function stopAlarmLoop() {
  if (SIEM_STATE.alarmLoopInterval) {
    clearInterval(SIEM_STATE.alarmLoopInterval);
    SIEM_STATE.alarmLoopInterval = null;
  }
}

// --- WebSocket Telemetry Link Integration ---
function connectWebSocketTelemetry() {
  if (SIEM_STATE.wsClient) {
    try { SIEM_STATE.wsClient.close(); } catch(e) {}
  }
  
  console.log('[AEGIS LINK] Attempting WebSocket telemetry bridge to:', SIEM_STATE.wsUrl);
  SIEM_STATE.wsClient = new WebSocket(SIEM_STATE.wsUrl);
  
  SIEM_STATE.wsClient.onopen = () => {
    SIEM_STATE.isWsConnected = true;
    console.log('[AEGIS LINK] Live telemetry stream successfully linked!');
    
    // Silence dynamic simulation mock logs
    stopAutonomousSimulation();
    
    // Print success log on terminal feed
    const systemLog = {
      type: 'info',
      tag: 'SYSTEM',
      message: getTranslation('sys_stream_linked'),
      srcIp: '127.0.0.1',
      location: 'SIEM Core Controller',
      target: 'ws://localhost:3001/ws/security-stream',
      port: 3001,
      cve: 'SYSTEM ONLINE',
      packet: 'websocket-handshake: SUCCESS // connection established // ready for stream',
      mitigation: 'System nominal. Direct real-time surveillance active.',
      id: 'SEC-SYS-' + Math.floor(Math.random()*9000 + 1000),
      timestamp: new Date().toISOString().split('T')[1].slice(0, -1)
    };
    addLogToTerminal(systemLog);
    playSuccessSound();
  };
  
  SIEM_STATE.wsClient.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.action === 'telemetry_event') {
        const log = payload.log;
        
        // Dynamic timestamps assignment
        const time = new Date();
        log.timestamp = time.toISOString().split('T')[1].slice(0, -1);
        
        addLogToTerminal(log);
        
        // If alert contains Canvas world map attack coordinates, draw trajectory
        if (log.mapVector && window.siemMap && typeof window.siemMap.drawAttackArc === 'function') {
          window.siemMap.drawAttackArc(
            log.mapVector.src,
            log.mapVector.target,
            log.type
          );
        }
        
        // If alert is critical, raise KPI indexes and play warning synthesizer
        if (log.type === 'critical') {
          SIEM_STATE.criticalAlerts += 1;
          SIEM_STATE.activeThreats += 1;
          SIEM_STATE.securityPosture = parseFloat((SIEM_STATE.securityPosture - 1.5).toFixed(1));
          updateHudMetrics();
          playWarningSound();
          startAlarmLoop();
        } else if (log.type === 'warning') {
          SIEM_STATE.activeThreats += 1;
          updateHudMetrics();
          playWarningSound();
        }
      } else if (payload.action === 'session_sync') {
        // Sync real session lists from website
        SIEM_STATE.activeSessions = payload.sessions;
        renderSessionsTable();
      }
    } catch(err) {
      console.warn('[AEGIS LINK] Failed parsing incoming payload packet:', err);
    }
  };
  
  SIEM_STATE.wsClient.onerror = () => {
    console.warn('[AEGIS LINK] Connection error encountered on host.');
  };
  
  SIEM_STATE.wsClient.onclose = () => {
    if (SIEM_STATE.isWsConnected) {
      SIEM_STATE.isWsConnected = false;
      
      const systemOfflineLog = {
        type: 'warning',
        tag: 'SYSTEM',
        message: getTranslation('sys_stream_offline'),
        srcIp: '127.0.0.1',
        location: 'SIEM Core Controller',
        target: 'ws://localhost:3001/ws/security-stream',
        port: 3001,
        cve: 'CONNECTION LOST',
        packet: 'websocket-error: CONNECTION REFUSED // retrying in 8000ms',
        mitigation: 'Verify the SIEM integration server is running at node server.js.',
        id: 'SEC-SYS-' + Math.floor(Math.random()*9000 + 1000),
        timestamp: new Date().toISOString().split('T')[1].slice(0, -1)
      };
      addLogToTerminal(systemOfflineLog);
      playWarningSound();
    }
    
    // Enable autonomous simulated baseline loops
    startAutonomousSimulation();
    
    // Attempt reconnect after delay
    setTimeout(connectWebSocketTelemetry, 8000);
  };
}

function startAutonomousSimulation() {
  if (SIEM_STATE.mockFeedInterval) return;
  console.log('[AEGIS Simulation] Activating autonomous neural mock generator baseline...');
  SIEM_STATE.mockFeedInterval = setInterval(() => {
    if (!SIEM_STATE.lockdownMode) {
      const newLog = generateRandomLog();
      addLogToTerminal(newLog);
      
      if (newLog.type === 'critical' && SIEM_STATE.activeThreats > 0) {
        playWarningSound();
      }
    }
  }, 1200);
}

function stopAutonomousSimulation() {
  if (SIEM_STATE.mockFeedInterval) {
    console.log('[AEGIS Simulation] Suspending autonomous neural mock generator baseline.');
    clearInterval(SIEM_STATE.mockFeedInterval);
    SIEM_STATE.mockFeedInterval = null;
  }
}


// --- Telemetry Event Core Logging ---
const MOCK_ATTACKS = [
  {
    type: 'critical',
    tag: 'SQL_INJECTION',
    message: 'SQL injection exploit query detected on public portal database endpoint',
    srcIp: '185.220.101.4',
    location: 'Frankfurt, Germany',
    target: 'Main DB cluster Node-12',
    port: 5432,
    cve: 'CVE-2025-4829',
    packet: 'SELECT * FROM users WHERE username = \'admin\' OR \'1\'=\'1\' -- UNION SELECT password, email FROM account_keys;',
    mitigation: 'Block Source IP, sanitize active HTTP sessions, enable strict Web Application Firewall (WAF) rule sets.'
  },
  {
    type: 'critical',
    tag: 'BRUTE_FORCE_SSH',
    message: 'SSH authentication failure limit threshold breached. User: root',
    srcIp: '103.201.88.12',
    location: 'Shenzhen, China',
    target: 'Core Mainframe Host-3',
    port: 22,
    cve: 'CVE-2024-3819',
    packet: 'SSH_MSG_USERAUTH_REQUEST: root password brute-force payload transmission cycle #42.',
    mitigation: 'Quarantine SSH IP via Firewall, rotate administrator access tokens, enforce active multi-factor verification.'
  },
  {
    type: 'warning',
    tag: 'ANOMALOUS_DOWNLOAD',
    message: 'Data exfiltration threshold alarm: anomalous outbound transfer volume',
    srcIp: '192.168.1.182',
    location: 'New York, USA (Internal Node)',
    target: 'AWS Storage Bucket S3-A9',
    port: 443,
    cve: 'N/A - Insiders Threat Pattern',
    packet: 'OUTBOUND DATAFLOW: 12.8 GB transferred within 4 minutes by credentials admin_mark_corp.',
    mitigation: 'Revoke active security tokens for corporate accounts, quarantine target S3 endpoint, invoke network packet captures.'
  },
  {
    type: 'warning',
    tag: 'PORTSCAN_ALERT',
    message: 'Stealth SYN port-scan packet sweeps launched from unauthorized host',
    srcIp: '45.143.203.88',
    location: 'Moscow, Russia',
    target: 'Web DMZ firewall cluster',
    port: 0,
    cve: 'CVE-2023-19822',
    packet: 'TCP SYN sweeps over ports [21, 22, 23, 80, 443, 8080, 3306, 3389] completed in 12ms.',
    mitigation: 'Deploy adaptive IDS/IPS dynamic defenses, drop all TCP connection attempts from subnets.'
  },
  {
    type: 'info',
    tag: 'AUTH_SUCCESS',
    message: 'Administrative user login authorization approved via MFA',
    srcIp: '82.165.92.110',
    location: 'London, UK',
    target: 'SOC Central Controller console',
    port: 443,
    cve: 'Authorized Access System',
    packet: 'MFA TOKEN VERIFICATION: USER sysop_jane verified by hardware-key secure token channel v1.02.',
    mitigation: 'System nominal. Maintain continuous baseline surveillance audits.'
  },
  {
    type: 'info',
    tag: 'BACKUP_SYNC',
    message: 'Scheduled cryptographic transaction backup synchronization complete',
    srcIp: '10.100.8.4',
    location: 'Frankfurt, Germany (Private Node)',
    target: 'Secondary Vault Node-B',
    port: 9002,
    cve: 'System Service Node',
    packet: 'SYNC OK: AES-256 block backup completed. Hash value: 8a9f82d1c5e42aef912f...',
    mitigation: 'Baseline activity. System indexes fully sync-locked.'
  }
];

function generateRandomLog() {
  const weight = Math.random();
  let selected = null;
  
  if (weight < 0.65) {
    // 65% normal info events
    const infoLogs = MOCK_ATTACKS.filter(a => a.type === 'info');
    selected = infoLogs[Math.floor(Math.random() * infoLogs.length)];
  } else if (weight < 0.90) {
    // 25% warning events
    const warnLogs = MOCK_ATTACKS.filter(a => a.type === 'warning');
    selected = warnLogs[Math.floor(Math.random() * warnLogs.length)];
  } else {
    // 10% critical threats
    const critLogs = MOCK_ATTACKS.filter(a => a.type === 'critical');
    selected = critLogs[Math.floor(Math.random() * critLogs.length)];
  }
  
  // Clone and add dynamic timestamps and randomized IP details
  const time = new Date();
  const timeStr = time.toISOString().split('T')[1].slice(0, -1);
  
  const log = {
    ...selected,
    id: 'SEC-' + Math.floor(Math.random()*9000 + 1000) + '-' + Math.floor(Math.random()*90000 + 10000),
    timestamp: timeStr,
  };
  
  if (log.type !== 'info' && Math.random() > 0.5) {
    const randomSub = Math.floor(Math.random()*254 + 1);
    log.srcIp = log.srcIp.split('.').slice(0, 3).join('.') + '.' + randomSub;
  }
  
  return log;
}

// Prepend logs to UI and enforce limits
function addLogToTerminal(log) {
  SIEM_STATE.logsList.unshift(log);
  
  if (SIEM_STATE.logsList.length > SIEM_STATE.maxLogsBuffer) {
    SIEM_STATE.logsList.pop();
  }
  
  if (SIEM_STATE.isPaused) return;
  renderLogsFeed();
}

function renderLogsFeed() {
  const container = document.getElementById('log-feed-container');
  if (!container) return;
  
  let filtered = SIEM_STATE.logsList;
  
  if (SIEM_STATE.logFilter !== 'all') {
    filtered = filtered.filter(l => l.type === SIEM_STATE.logFilter);
  }
  
  if (SIEM_STATE.searchQuery) {
    const q = SIEM_STATE.searchQuery.toLowerCase();
    filtered = filtered.filter(l => 
      l.srcIp.includes(q) || 
      l.tag.toLowerCase().includes(q) || 
      l.message.toLowerCase().includes(q)
    );
  }
  
  container.innerHTML = '';
  
  filtered.forEach(log => {
    const row = document.createElement('div');
    row.className = `log-line log-${log.type}`;
    row.id = `log-evt-${log.id}`;
    row.onclick = () => openInspectionDrawer(log);
    
    row.innerHTML = `
      <span class="log-time">[${log.timestamp}]</span>
      <span class="log-tag">${log.tag}</span>
      <span class="log-message">${log.message} (IP: ${log.srcIp})</span>
    `;
    container.appendChild(row);
  });
}


// --- Details Inspection Sidebar Drawer ---
function openInspectionDrawer(log) {
  playClickSound(1500, 0.05);
  
  pauseLogsFeed(true);
  
  const drawer = document.getElementById('detail-drawer');
  const uuidNode = document.getElementById('drawer-event-uuid');
  const bodyContent = document.getElementById('drawer-body-content');
  
  uuidNode.textContent = `UUID: ${log.id}`;
  
  const secureStatusText = log.type === 'info' ? 'AUTHORIZED SYSTEM OK' : 
                         log.type === 'warning' ? 'SUSPICIOUS INTELLIGENCE DETECTED' : 'CRITICAL PENETRATION ATTEMPT';
  const statusColorClass = log.type === 'info' ? 'emerald-text' : 
                           log.type === 'warning' ? 'warning-text' : 'critical-text';
  
  bodyContent.innerHTML = `
    <div class="detail-item-card">
      <div class="detail-item-title" data-i18n="drawer_severity">TELEMETRY SEVERITY</div>
      <div class="detail-item-val ${statusColorClass}">${log.type.toUpperCase()} // ${secureStatusText}</div>
    </div>

    <div class="detail-item-card">
      <div class="detail-item-title" data-i18n="drawer_ip">ATTACK VECTOR IP LOCALIZATION</div>
      <div class="detail-item-val mono cyan">${log.srcIp} (${log.location})</div>
    </div>

    <div class="detail-item-card">
      <div class="detail-item-title" data-i18n="drawer_target">TARGET NODE ENDPOINT</div>
      <div class="detail-item-val mono">${log.target} [PORT: ${log.port === 0 ? 'ALL TCP SYN' : log.port}]</div>
    </div>

    <div class="detail-item-card">
      <div class="detail-item-title" data-i18n="drawer_cve">EXPLOIT CVE CLASSIFICATION</div>
      <div class="detail-item-val mono amber">${log.cve}</div>
    </div>

    <div class="detail-item-card">
      <div class="detail-item-title" data-i18n="drawer_packet">DECODED NETWORK PACKET TELEMETRY</div>
      <div class="detail-code-block">${log.packet}</div>
    </div>

    <div class="detail-item-card">
      <div class="detail-item-title" data-i18n="drawer_mitigation">RECOMMENDED SOC DEFENSIVE MITIGATION PROTOCOL</div>
      <div class="detail-item-val" style="font-size: 0.62rem; line-height: 1.4; color: var(--color-text-normal);">${log.mitigation}</div>
    </div>

    <div class="drawer-action-deck">
      <button class="btn cyber-btn-crimson" id="btn-block-drawer-ip" onclick="quarantineIpAddress('${log.srcIp}')" data-i18n="btn_quarantine">QUARANTINE SOURCE NETWORK</button>
      <button class="btn cyber-btn-cyan" onclick="dismissThreatAlert('${log.id}')" data-i18n="btn_dismiss">DISMISS THREAT LOG</button>
    </div>
  `;
  
  // Force text elements in the drawer to translate as soon as it opens
  document.querySelectorAll('#detail-drawer [data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (TRANSLATIONS[SIEM_STATE.language]?.[key]) {
      el.textContent = getTranslation(key);
    }
  });

  drawer.classList.remove('hidden');
}

function closeInspectionDrawer() {
  playClickSound(800, 0.05);
  const drawer = document.getElementById('detail-drawer');
  drawer.classList.add('hidden');
  
  pauseLogsFeed(false);
}

function quarantineIpAddress(ip) {
  playWarningSound();
  alert(getTranslation('session_quarantine_done').replace('{ip}', ip));
  
  const time = new Date();
  const timeStr = time.toISOString().split('T')[1].slice(0, -1);
  const quarantineLog = {
    type: 'info',
    tag: 'FIREWALL_RULE_SET',
    message: `Manual Block Rule Added: Blacklist IP address ${ip} globally across DMZs`,
    srcIp: '127.0.0.1',
    location: 'SOC Core Platform',
    target: 'Edge Firewall Alpha',
    port: 0,
    cve: 'SYSTEM SECURE',
    packet: `IPTABLES -A INPUT -s ${ip} -j DROP // RULE DECREED BY SECURITY OPERATOR`,
    mitigation: 'None. Rules nominal.',
    id: 'SEC-BL-' + Math.floor(Math.random()*9000 + 1000),
    timestamp: timeStr
  };
  
  addLogToTerminal(quarantineLog);
  
  const blacklistCountElement = document.getElementById('stat-blacklists');
  let currentNum = parseInt(blacklistCountElement.textContent.replace(/,/g, ''));
  
  // Format localized blacklist automated strings
  const formattedCount = (currentNum + 1).toLocaleString();
  if (SIEM_STATE.language === 'uz') {
    blacklistCountElement.textContent = formattedCount + ' ta IP';
  } else if (SIEM_STATE.language === 'ru') {
    blacklistCountElement.textContent = formattedCount + ' IP-адресов';
  } else {
    blacklistCountElement.textContent = formattedCount + ' IPs';
  }
  
  closeInspectionDrawer();
}

function dismissThreatAlert(id) {
  playSuccessSound();
  SIEM_STATE.logsList = SIEM_STATE.logsList.filter(l => l.id !== id);
  renderLogsFeed();
  closeInspectionDrawer();
}

function pauseLogsFeed(forceState = null) {
  const btnPause = document.getElementById('btn-pause-logs');
  const pIcon = document.getElementById('pause-icon');
  const pText = document.getElementById('pause-text');
  
  if (forceState !== null) {
    SIEM_STATE.isPaused = forceState;
  } else {
    SIEM_STATE.isPaused = !SIEM_STATE.isPaused;
  }
  
  if (SIEM_STATE.isPaused) {
    btnPause.classList.add('cyber-btn-amber');
    btnPause.classList.remove('cyber-btn-cyan');
    pIcon.textContent = '▶️';
    pText.textContent = getTranslation('btn_resume_feed');
    playClickSound(1000, 0.05);
  } else {
    btnPause.classList.remove('cyber-btn-amber');
    btnPause.classList.add('cyber-btn-cyan');
    pIcon.textContent = '⏸️';
    pText.textContent = getTranslation('btn_pause_feed');
    playClickSound(1300, 0.05);
    renderLogsFeed();
  }
}


// --- Active User Sessions Matrix & Revocation Node ---
const MOCK_SESSIONS = [
  { user: 'sysop_jane', role: 'Security Ops Master', ip: '82.165.92.110', location: 'London, UK', loginTime: '11:12:04', duration: '32m', security: 'safe' },
  { user: 'admin_mark_corp', role: 'Sysop Lead Admin', ip: '192.168.1.182', location: 'New York, USA', loginTime: '10:55:12', duration: '49m', security: 'safe' },
  { user: 'dba_felix', role: 'Database Custodian', ip: '202.101.44.82', location: 'Tokyo, Japan', loginTime: '11:30:45', duration: '13m', security: 'safe' },
  { user: 'guest_audit', role: 'External Auditor', ip: '185.220.101.4', location: 'Frankfurt, Germany', loginTime: '11:42:01', duration: '2m', security: 'compromised' }
];

function initSessionTable() {
  SIEM_STATE.activeSessions = [...MOCK_SESSIONS];
  renderSessionsTable();
}

function renderSessionsTable() {
  const tbody = document.getElementById('session-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  SIEM_STATE.activeSessions.forEach(sess => {
    const row = document.createElement('tr');
    row.id = `sess-user-${sess.user}`;
    
    row.innerHTML = `
      <td class="user-cell">👥 ${sess.user}</td>
      <td class="role-cell">${sess.role}</td>
      <td class="ip-cell">${sess.ip}</td>
      <td>${sess.location}</td>
      <td class="mono">${sess.loginTime}</td>
      <td class="mono">${sess.duration}</td>
      <td>
        <span class="status-indicator ${sess.security}">${sess.security === 'safe' ? 'NOMINAL' : 'SUSPICIOUS'}</span>
      </td>
      <td>
        <button class="btn btn-mini cyber-btn-crimson" onclick="revokeUserSession('${sess.user}')">${getTranslation('btn_revoke_txt')}</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function revokeUserSession(username) {
  playWarningSound();
  
  const confirmed = confirm(getTranslation('session_revoke_confirm').replace('{user}', username));
  if (!confirmed) return;
  
  if (SIEM_STATE.isWsConnected) {
    fetch('http://localhost:3001/api/revoke-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username })
    })
    .then(res => res.json())
    .then(data => {
      console.log('[AEGIS LINK] Session revocation dispatched successfully:', data);
    })
    .catch(err => {
      console.warn('[AEGIS LINK] Session revocation server dispatch failed:', err);
    });
  }
  
  const row = document.getElementById(`sess-user-${username}`);
  if (row) {
    row.style.opacity = '0';
    row.style.transform = 'translateX(-20px)';
    setTimeout(() => {
      SIEM_STATE.activeSessions = SIEM_STATE.activeSessions.filter(s => s.user !== username);
      renderSessionsTable();
      playSuccessSound();
      
      const time = new Date();
      const timeStr = time.toISOString().split('T')[1].slice(0, -1);
      const auditLog = {
        type: 'critical',
        tag: 'REVOCATION_DECREE',
        message: `Security Operator revoked auth token for credentials: ${username}. Session terminated.`,
        srcIp: '127.0.0.1',
        location: 'SOC Operations Desk',
        target: 'LDAP Central Controller',
        port: 389,
        cve: 'SYSTEM BLOCK NOMINAL',
        packet: `REVOCATION_DECREE: TERMINATE_SESSION_ID for ${username} // IPTABLES QUARANTINE`,
        mitigation: 'Quarantine host, audit credentials activity, perform full anti-malware client sweeps.',
        id: 'SEC-REV-' + Math.floor(Math.random()*9000 + 1000),
        timestamp: timeStr
      };
      addLogToTerminal(auditLog);
    }, 300);
  }
}


// --- Failed Logins Heatmap Grid ---
function initFailedLoginHeatmap() {
  const grid = document.getElementById('heatmap-grid-element');
  if (!grid) return;
  grid.innerHTML = '';
  
  const totalCells = 60;
  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    
    const r = Math.random();
    let intensityClass = 'level-0';
    let failedCount = 0;
    
    if (r < 0.45) {
      intensityClass = 'level-0';
    } else if (r < 0.70) {
      intensityClass = 'level-1';
      failedCount = Math.floor(Math.random()*3 + 1);
    } else if (r < 0.88) {
      intensityClass = 'level-2';
      failedCount = Math.floor(Math.random()*10 + 4);
    } else if (r < 0.97) {
      intensityClass = 'level-3';
      failedCount = Math.floor(Math.random()*15 + 12);
    } else {
      intensityClass = 'level-4';
      failedCount = Math.floor(Math.random()*25 + 25);
    }
    
    cell.classList.add(intensityClass);
    
    const accList = ['root@core', 'admin@dmz', 'sysop@terminal', 'guest@portal', 'audit@mainframe'];
    const acc = accList[Math.floor(i / 12)];
    const hour = (i % 12) + 8;
    cell.title = `Account: ${acc}\nFailed Attempts: ${failedCount}\nPeriod: ${hour}:00 - ${hour+1}:00`;
    
    cell.onclick = () => {
      playClickSound(1800, 0.03);
      if (failedCount > 0) {
        // Localized alerts for heatmap click
        let failedMessageTemplate = getTranslation('heatmap_failed_msg');
        let finalAlert = failedMessageTemplate
                          .replace('{acc}', acc)
                          .replace('{hour}', hour)
                          .replace('{failed}', failedCount);
        alert(finalAlert);
      }
    };
    
    grid.appendChild(cell);
  }
}


// --- Cyber Attack Vectors Simulations ---
function triggerAttackSimulation() {
  playWarningSound();
  
  const attackDetail = {
    type: 'critical',
    tag: 'BRUTE_FORCE_EXPLOIT',
    message: getTranslation('sim_attack_msg'),
    srcIp: '185.220.101.' + Math.floor(Math.random()*254 + 1),
    location: getTranslation('attacker_loc'),
    target: 'Central Authentication Mainframe Node-4',
    port: 22,
    cve: 'CVE-2026-9099 [UNAUTHORIZED EXPLOIT ARCS]',
    packet: 'BRUTEFORCE_DEPLOY: ssh-crack.sh v5.2 payload, thread counts: 128 concurrent sockets. Threat score: 99.2%',
    mitigation: 'Enable immediate Lockdown on Sector-Charlie APAC DMZ networks, blackhole all incoming SYN on port 22, activate deep packet inspections.'
  };
  
  const time = new Date();
  const timeStr = time.toISOString().split('T')[1].slice(0, -1);
  const log = {
    ...attackDetail,
    id: 'SEC-ATT-' + Math.floor(Math.random()*9000 + 1000),
    timestamp: timeStr
  };
  
  addLogToTerminal(log);
  
  SIEM_STATE.criticalAlerts += 1;
  SIEM_STATE.activeThreats += 1;
  SIEM_STATE.securityPosture = parseFloat((SIEM_STATE.securityPosture - 1.2).toFixed(1));
  
  updateHudMetrics();
  
  if (window.siemMap && typeof window.siemMap.drawAttackArc === 'function') {
    window.siemMap.drawAttackArc(
      { x: 0.8, y: 0.52, ip: log.srcIp, city: getTranslation('attacker_sh') },
      { x: 0.28, y: 0.42, name: 'Washington [US_NODE_3]' },
      'critical'
    );
  }
  
  startAlarmLoop();
  
  const ticker = document.querySelector('.threat-level-ticker');
  const alertLabel = document.getElementById('map-live-alert');
  ticker.style.animation = 'pulse-critical-glow 0.8s infinite';
  
  let mapAlertTemplate = getTranslation('sim_attack_alert');
  alertLabel.textContent = mapAlertTemplate.replace('{ip}', log.srcIp);
  
  setTimeout(() => {
    openInspectionDrawer(log);
  }, 1000);
}

function purgeThreatVectors() {
  playSuccessSound();
  stopAlarmLoop();
  
  SIEM_STATE.criticalAlerts = 0;
  SIEM_STATE.activeThreats = 0;
  SIEM_STATE.securityPosture = 99.8;
  
  updateHudMetrics();
  
  const ticker = document.querySelector('.threat-level-ticker');
  const alertLabel = document.getElementById('map-live-alert');
  ticker.style.animation = '';
  alertLabel.textContent = getTranslation('map_monitoring');
  
  closeInspectionDrawer();
  
  if (window.siemMap && typeof window.siemMap.clearActiveArcs === 'function') {
    window.siemMap.clearActiveArcs();
  }
  
  alert(getTranslation('purge_msg'));
}


// --- Emergency System Lockdown ---
function activateSystemLockdown() {
  playLockdownSound(true);
  
  SIEM_STATE.lockdownMode = true;
  SIEM_STATE.lockdownDuration = 0;
  
  const overlay = document.getElementById('lockdown-overlay');
  overlay.classList.remove('hidden');
  
  const clockNode = document.getElementById('lockdown-clock');
  
  if (SIEM_STATE.lockdownTimerInterval) clearInterval(SIEM_STATE.lockdownTimerInterval);
  SIEM_STATE.lockdownTimerInterval = setInterval(() => {
    SIEM_STATE.lockdownDuration += 1;
    
    const hrs = Math.floor(SIEM_STATE.lockdownDuration / 3600).toString().padStart(2, '0');
    const mins = Math.floor((SIEM_STATE.lockdownDuration % 3600) / 60).toString().padStart(2, '0');
    const secs = (SIEM_STATE.lockdownDuration % 60).toString().padStart(2, '0');
    
    clockNode.textContent = `${hrs}:${mins}:${secs}`;
    
    if (SIEM_STATE.audioEnabled) {
      playClickSound(300, 0.08);
    }
  }, 1000);
  
  SIEM_STATE.activeSessions = [];
  renderSessionsTable();
}

function cancelSystemLockdown() {
  playLockdownSound(false);
  
  SIEM_STATE.lockdownMode = false;
  
  const overlay = document.getElementById('lockdown-overlay');
  overlay.classList.add('hidden');
  
  if (SIEM_STATE.lockdownTimerInterval) {
    clearInterval(SIEM_STATE.lockdownTimerInterval);
    SIEM_STATE.lockdownTimerInterval = null;
  }
  
  stopAlarmLoop();
  initSessionTable();
  purgeThreatVectors();
}


// --- Core HUD Telemetry Updates ---
function updateHudMetrics() {
  const elTotal = document.getElementById('metric-total-events');
  const elCrit = document.getElementById('metric-critical-alerts');
  const elThreats = document.getElementById('metric-active-threats');
  const elPosture = document.getElementById('metric-security-posture');
  
  if (elTotal) elTotal.textContent = SIEM_STATE.totalEvents.toLocaleString();
  if (elCrit) elCrit.textContent = SIEM_STATE.criticalAlerts;
  if (elThreats) elThreats.textContent = SIEM_STATE.activeThreats;
  if (elPosture) elPosture.textContent = SIEM_STATE.securityPosture.toFixed(1) + '%';
  
  const statusPulse = document.getElementById('status-pulse');
  const statusLabel = document.getElementById('status-label');
  
  if (statusPulse && statusLabel) {
    if (SIEM_STATE.activeThreats === 0) {
      statusPulse.className = 'heartbeat-pulse normal';
      statusLabel.textContent = getTranslation('status_nominal');
      statusLabel.style.color = 'var(--color-neon-emerald)';
    } else if (SIEM_STATE.activeThreats < 3) {
      statusPulse.className = 'heartbeat-pulse warning';
      statusLabel.textContent = getTranslation('status_warning');
      statusLabel.style.color = 'var(--color-neon-amber)';
    } else {
      statusPulse.className = 'heartbeat-pulse critical';
      statusLabel.textContent = getTranslation('status_critical');
      statusLabel.style.color = 'var(--color-neon-crimson)';
    }
  }
}


// --- Main Clock ticks ---
function runLiveSystemClock() {
  setInterval(() => {
    const time = new Date();
    const timeStr = time.toISOString().split('T')[1].slice(0, -1);
    
    const clockNode = document.getElementById('header-clock');
    if (clockNode) clockNode.textContent = timeStr;
    
    if (!SIEM_STATE.lockdownMode) {
      const increment = Math.floor(Math.random()*8 + 2);
      SIEM_STATE.totalEvents += increment;
      updateHudMetrics();
    }
  }, 33);
}


// --- Initialize Elements ---
document.addEventListener('DOMContentLoaded', () => {
  // Bind Header Sound Buttons
  document.getElementById('btn-enable-synth').onclick = () => initAudioContext();
  document.getElementById('btn-toggle-sound').onclick = () => toggleAudio();
  
  // Command Controls Binding
  document.getElementById('btn-simulate-attack').onclick = () => triggerAttackSimulation();
  document.getElementById('btn-trigger-lockdown').onclick = () => activateSystemLockdown();
  document.getElementById('btn-clear-threats').onclick = () => purgeThreatVectors();
  document.getElementById('btn-cancel-lockdown').onclick = () => cancelSystemLockdown();
  
  // Drawer Binding
  document.getElementById('btn-close-drawer').onclick = () => closeInspectionDrawer();
  
  // Log filter bounds
  const filterBtns = document.querySelectorAll('.log-filter-btn');
  filterBtns.forEach(btn => {
    btn.onclick = (e) => {
      playClickSound(1100, 0.03);
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      SIEM_STATE.logFilter = e.target.getAttribute('data-filter');
      renderLogsFeed();
    };
  });
  
  // Log search filter bindings
  const searchInput = document.getElementById('log-search');
  searchInput.oninput = (e) => {
    SIEM_STATE.searchQuery = e.target.value;
    renderLogsFeed();
  };
  
  // Pause log feeds bindings
  document.getElementById('btn-pause-logs').onclick = () => pauseLogsFeed();
  
  // Bind language selector buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.onclick = (e) => {
      playClickSound(1400, 0.04);
      const lang = btn.getAttribute('data-lang');
      setLanguage(lang);
    };
  });
  
  // Initialize panels
  runLiveSystemClock();
  initSessionTable();
  initFailedLoginHeatmap();
  
  // Restore language setting from safeStorage (default: English)
  const savedLang = safeStorage.getItem('aegis_siem_lang') || 'en';
  setLanguage(savedLang);
  
  // Seed the system with initial logs
  for (let i = 0; i < 25; i++) {
    const seedLog = generateRandomLog();
    SIEM_STATE.logsList.push(seedLog);
  }
  renderLogsFeed();
  
  // Initialize WebSockets Telemetry stream
  connectWebSocketTelemetry();
});
