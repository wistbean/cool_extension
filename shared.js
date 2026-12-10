(function (root) {
  'use strict';

  var DEFAULT_SYSTEM_PROMPT =
    '你是一个高效的网页阅读助手。针对用户选中的内容，请直接给出准确、通俗的中文解释或翻译：\n' +
    '1. 若为外文，先给出自然流畅的中文翻译，再简要补充关键术语或背景；\n' +
    '2. 若为中文概念、专业术语或代码片段，直接用简明语言解释其含义与作用；\n' +
    '3. 排版清晰，直奔主题，避免寒暄和废话。';

  var DEFAULT_SETTINGS = {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
    timeoutSec: 30,
    triggerMode: 'direct',
    petMode: 'peek',
    petPersonality: 'default'
  };

  var PET_SPECIES = [
    { id: 'cat', name: '黑猫', defaultName: '墨丸' },
    { id: 'shiba', name: '柴犬', defaultName: '团子' },
    { id: 'bunny', name: '小兔', defaultName: '雪球' },
    { id: 'penguin', name: '企鹅', defaultName: '波波' }
  ];

  var PET_STAGES = [
    { stage: 1, id: 'baby', min: 0, name: '幼年期' },
    { stage: 2, id: 'young', min: 1000, name: '成长期' },
    { stage: 3, id: 'adult', min: 3000, name: '成年期' },
    { stage: 4, id: 'veteran', min: 10000, name: '资深伙伴' }
  ];

  var PET_PERSONALITIES = [
    { id: 'default', name: '标准', promptSuffix: '' },
    {
      id: 'tsundere',
      name: '毒舌',
      promptSuffix: '\n语气要求：以略带傲娇毒舌但极其靠谱的口吻简短解释（可偶带一点俏皮吐槽，但务必保持结论清晰准确）。'
    },
    {
      id: 'gentle',
      name: '书童',
      promptSuffix: '\n语气要求：以温和耐心的书童口吻回复，善用贴近生活的简短类比让人一眼看懂。'
    }
  ];

  var PET_PALETTE = {
    K: '#18181B',
    D: '#27272A',
    M: '#3F3F46',
    W: '#FAFAFA',
    P: '#D4A39A',
    A: '#D4A359',
    B: '#CBD5E1',
    R: '#F87171',
    O: '#C98849',
    L: '#F3E5D0',
    E: '#E4E4E7',
    N: '#1E293B',
    Y: '#E09F3E'
  };

  function setGridPixel(grid, r, c, ch) {
    if (r < 0 || r >= grid.length || c < 0 || c >= 16) {
      return;
    }
    var line = grid[r];
    grid[r] = line.slice(0, c) + ch + line.slice(c + 1);
  }

  function getBaseSpeciesGrid(species, stage, includePaws) {
    var isVet = stage === 'veteran';
    var grid;

    if (species === 'shiba') {
      if (stage === 'baby') {
        grid = [
          '................',
          '................',
          '................',
          '....K......K....',
          '...KPK....KPK...',
          '...KOOKKKKOOK...',
          '...KOOOOOOOOK...',
          '...KOKOOOOKOK...',
          '...KOLLLLLLOK...',
          '...KLLLKKLLLK...',
          '....KKKKKKKK....'
        ];
        if (includePaws) {
          grid.push('....KLK..KLK....');
          grid.push('....KKK..KKK....');
        }
        return grid;
      }
      if (stage === 'young') {
        grid = [
          '................',
          '................',
          '...KK......KK...',
          '..KPKK....KKPK..',
          '..KOOKKKKKKOOK..',
          '..KOOOOOOOOOOK..',
          '..KOOOOOOOOOOK..',
          '..KOOKOOOOKOOK..',
          '..KOOLLLLLLOOK..',
          '..KLLLLKKLLLLK..',
          '...KKKKKKKKKK...'
        ];
        if (includePaws) {
          grid.push('...KLLK..KLLK...');
          grid.push('...KKKK..KKKK...');
        }
        return grid;
      }
      grid = [
        '................',
        '..KK........KK..',
        '.KPPK......KPPK.',
        '.KOOKK....KKOOK.',
        '.KOOOOKKKKOOOOK.',
        'KOOOOOOOOOOOOOOK',
        'KOOOOOOOOOOOOOOK',
        'KOOOKOOOOOOKOOOK',
        'KOOLLLLLLLLLLOOK',
        'KLLLLLLKKLLLLLLK',
        isVet ? '.KKKAAAPPAAAKKK.' : '.KKKKKKKKKKKKKK.'
      ];
      if (includePaws) {
        grid.push('.KLLK......KLLK.');
        grid.push('.KKKK......KKKK.');
      }
      return grid;
    }

    if (species === 'bunny') {
      if (stage === 'baby') {
        grid = [
          '................',
          '....KK....KK....',
          '....KPK..KPK....',
          '....KPK..KPK....',
          '...KWWKKKKWWK...',
          '...KWWWWWWWWK...',
          '...KWWWWWWWWK...',
          '...KWKWWWWKWK...',
          '...KWWWWWWWWK...',
          '...KWWWPPWWWK...',
          '....KKKKKKKK....'
        ];
        if (includePaws) {
          grid.push('....KPK..KPK....');
          grid.push('....KKK..KKK....');
        }
        return grid;
      }
      if (stage === 'young') {
        grid = [
          '...KK......KK...',
          '...KPK....KPK...',
          '...KPK....KPK...',
          '...KPK....KPK...',
          '..KWWKKKKKKWWK..',
          '..KWEEEEEEEEWK..',
          '..KWWWWWWWWWWK..',
          '..KWWKWWWWKWWK..',
          '..KWWWWWWWWWWK..',
          '..KWWWWPPWWWWK..',
          '...KKKKKKKKKK...'
        ];
        if (includePaws) {
          grid.push('...KPPK..KPPK...');
          grid.push('...KKKK..KKKK...');
        }
        return grid;
      }
      grid = [
        '...KK......KK...',
        '..KPPK....KPPK..',
        '..KPPK....KPPK..',
        '..KWWK....KWWK..',
        '.KWWWKKKKKKWWWK.',
        'KWWEEEEEEEEEEWWK',
        'KWWWWWWWWWWWWWWK',
        'KWWWKWWWWWWKWWWK',
        'KWWWWWWWWWWWWWWK',
        'KWWWWWWPPWWWWWWK',
        isVet ? '.KKKAAAPPAAAKKK.' : '.KKKKKKKKKKKKKK.'
      ];
      if (includePaws) {
        grid.push('.KPPK......KPPK.');
        grid.push('.KKKK......KKKK.');
      }
      return grid;
    }

    if (species === 'penguin') {
      if (stage === 'baby') {
        grid = [
          '................',
          '................',
          '................',
          '................',
          '....KKKKKKKK....',
          '...KNNNNNNNNK...',
          '...KNWWNNWWNK...',
          '...KNKWWWWKNK...',
          '...KNWWYYWWNK...',
          '...KNNWWWWNNK...',
          '....KKKKKKKK....'
        ];
        if (includePaws) {
          grid.push('....KYK..KYK....');
          grid.push('....KKK..KKK....');
        }
        return grid;
      }
      if (stage === 'young') {
        grid = [
          '................',
          '................',
          '................',
          '....KKKKKKKK....',
          '...KNNNNNNNNK...',
          '..KNNWWNNWWNNK..',
          '..KNWWWNNWWWNK..',
          '..KNWKWWWWKWNK..',
          '..KNWWWYYWWWNK..',
          '..KNNWWWWWWNNK..',
          '...KKKKKKKKKK...'
        ];
        if (includePaws) {
          grid.push('...KYYK..KYYK...');
          grid.push('...KKKK..KKKK...');
        }
        return grid;
      }
      grid = [
        '................',
        '....KKKKKKKK....',
        '..KKNNNNNNNNKK..',
        '.KNNNNNNNNNNNNK.',
        '.KNNWWNNNNWWNNK.',
        'KNNWWWNNNNWWWNNK',
        'KNWWWWNNNNWWWWNK',
        'KNWWKWWWWWWKWWNK',
        'KNWWWWWYYWWWWWNK',
        'KNNWWWWWWWWWWNNK',
        isVet ? '.KKKAAAPPAAAKKK.' : '.KKKKKKKKKKKKKK.'
      ];
      if (includePaws) {
        grid.push('.KYYK......KYYK.');
        grid.push('.KKKK......KKKK.');
      }
      return grid;
    }

    // Default: cat
    if (stage === 'baby') {
      grid = [
        '................',
        '................',
        '................',
        '....K......K....',
        '...KPK....KPK...',
        '...KDDKKKKDDK...',
        '...KDDDDDDDDK...',
        '...KDWDDDDWDK...',
        '...KDWDDDDWDK...',
        '...KDDDPPDDDK...',
        '....KKKKKKKK....'
      ];
      if (includePaws) {
        grid.push('....KMK..KMK....');
        grid.push('....KKK..KKK....');
      }
      return grid;
    }
    if (stage === 'young') {
      grid = [
        '................',
        '................',
        '...KK......KK...',
        '..KPPK....KPPK..',
        '..KDDKKKKKKDDK..',
        '..KDMMMMMMMMDK..',
        '..KDDDDDDDDDDK..',
        '..KDDWDDDDWDDK..',
        '..KDDWDDDDWDDK..',
        '..KDDDDPPDDDDK..',
        '...KKKKKKKKKK...'
      ];
      if (includePaws) {
        grid.push('...KMMK..KMMK...');
        grid.push('...KKKK..KKKK...');
      }
      return grid;
    }
    grid = [
      '................',
      '..KK........KK..',
      '.KPPK......KPPK.',
      '.KDDKK....KKDDK.',
      '.KDDDDKKKKDDDDK.',
      'KDDMMMMMMMMMMDDK',
      'KDDDDDDDDDDDDDDK',
      'KDDDWDDDDDDWDDDK',
      'KDDDWDDDDDDWDDDK',
      'KDDDDDDPPDDDDDDK',
      isVet ? '.KKKAAAPPAAAKKK.' : '.KKKKKKKKKKKKKK.'
    ];
    if (includePaws) {
      grid.push('.KMMK......KMMK.');
      grid.push('.KKKK......KKKK.');
    }
    return grid;
  }

  function getPetPixelGrid(mood, stageId, includePaws, speciesId) {
    var activeMood = mood || 'idle';
    var stage = stageId === 'kitten' ? 'baby' : (stageId || 'baby');
    var species = (speciesId === 'shiba' || speciesId === 'bunny' || speciesId === 'penguin')
      ? speciesId
      : 'cat';

    var grid = getBaseSpeciesGrid(species, stage, Boolean(includePaws));
    var isLarge = stage === 'adult' || stage === 'veteran';
    var leftEye = isLarge ? 4 : 5;
    var rightEye = isLarge ? 11 : 10;
    var isCat = species === 'cat';
    var eyeColor = isCat ? 'W' : 'K';
    var bgColor = isCat ? 'D' : (species === 'shiba' ? 'O' : 'W');
    var sleepColor = isCat ? 'B' : 'K';

    if (activeMood === 'happy' || activeMood === 'thinking') {
      setGridPixel(grid, 0, 14, 'A');
    }

    if (activeMood === 'idle' || activeMood === 'streaming') {
      return grid;
    }

    // Clear default eye pixels before applying non-idle expressions
    setGridPixel(grid, 7, leftEye, bgColor);
    setGridPixel(grid, 7, rightEye, bgColor);
    if (isCat) {
      setGridPixel(grid, 8, leftEye, bgColor);
      setGridPixel(grid, 8, rightEye, bgColor);
    }

    if (activeMood === 'thinking') {
      setGridPixel(grid, 6, leftEye + 1, 'A');
      setGridPixel(grid, 7, leftEye + 1, 'A');
      setGridPixel(grid, 6, rightEye + 1, 'A');
      setGridPixel(grid, 7, rightEye + 1, 'A');
    } else if (activeMood === 'happy') {
      setGridPixel(grid, 7, leftEye, eyeColor);
      setGridPixel(grid, 8, leftEye - 1, eyeColor);
      setGridPixel(grid, 8, leftEye + 1, eyeColor);
      setGridPixel(grid, 7, rightEye, eyeColor);
      setGridPixel(grid, 8, rightEye - 1, eyeColor);
      setGridPixel(grid, 8, rightEye + 1, eyeColor);
    } else if (activeMood === 'sleeping') {
      setGridPixel(grid, 7, leftEye - 1, sleepColor);
      setGridPixel(grid, 7, leftEye, sleepColor);
      setGridPixel(grid, 7, leftEye + 1, sleepColor);
      setGridPixel(grid, 7, rightEye - 1, sleepColor);
      setGridPixel(grid, 7, rightEye, sleepColor);
      setGridPixel(grid, 7, rightEye + 1, sleepColor);
    } else if (activeMood === 'error') {
      setGridPixel(grid, 6, leftEye - 1, 'R');
      setGridPixel(grid, 6, leftEye + 1, 'R');
      setGridPixel(grid, 7, leftEye, 'R');
      setGridPixel(grid, 8, leftEye - 1, 'R');
      setGridPixel(grid, 8, leftEye + 1, 'R');
      setGridPixel(grid, 6, rightEye - 1, 'R');
      setGridPixel(grid, 6, rightEye + 1, 'R');
      setGridPixel(grid, 7, rightEye, 'R');
      setGridPixel(grid, 8, rightEye - 1, 'R');
      setGridPixel(grid, 8, rightEye + 1, 'R');
    }

    return grid;
  }

  var API_PRESETS = [
    {
      id: 'openai',
      name: 'OpenAI',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      requiresKey: true
    },
    {
      id: 'deepseek',
      name: 'DeepSeek',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      requiresKey: true
    },
    {
      id: 'siliconflow',
      name: '硅基流动',
      baseUrl: 'https://api.siliconflow.cn/v1',
      model: 'Qwen/Qwen2.5-7B-Instruct',
      requiresKey: true
    },
    {
      id: 'ollama',
      name: 'Ollama (本地)',
      baseUrl: 'http://localhost:11434/v1',
      model: 'qwen2.5:7b',
      requiresKey: false
    },
    {
      id: 'magpie',
      name: 'Magpie (本地)',
      baseUrl: 'http://127.0.0.1:3425/v1',
      model: '',
      requiresKey: false
    }
  ];

  function parseUrlSafe(urlStr) {
    if (typeof urlStr !== 'string') {
      return null;
    }
    var trimmed = urlStr.trim();
    if (!trimmed) {
      return null;
    }
    try {
      return new URL(trimmed);
    } catch (e) {
      return null;
    }
  }

  function isLocalUrl(urlStr) {
    var parsed = parseUrlSafe(urlStr);
    if (!parsed) {
      return false;
    }
    var host = (parsed.hostname || '').toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '[::1]' ||
      host === '::1' ||
      host === '0.0.0.0'
    );
  }

  function buildChatCompletionsUrl(baseUrl) {
    var parsed = parseUrlSafe(baseUrl);
    if (!parsed) {
      return null;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    var normalized = parsed.href.replace(/\/+$/, '');
    var pathname = (parsed.pathname || '').replace(/\/+$/, '');
    if (/\/chat\/completions$/i.test(pathname)) {
      return normalized;
    }
    if (!pathname) {
      return normalized + '/v1/chat/completions';
    }
    return normalized + '/chat/completions';
  }

  function buildModelsUrl(baseUrl) {
    var parsed = parseUrlSafe(baseUrl);
    if (!parsed) {
      return null;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    var normalized = parsed.href.replace(/\/+$/, '');
    var pathname = (parsed.pathname || '').replace(/\/+$/, '');
    if (/\/chat\/completions$/i.test(pathname)) {
      return normalized.replace(/\/chat\/completions$/i, '/models');
    }
    if (/\/models$/i.test(pathname)) {
      return normalized;
    }
    if (!pathname) {
      return normalized + '/v1/models';
    }
    return normalized + '/models';
  }

  function parseModelsResponse(data) {
    var list = null;
    if (Array.isArray(data)) {
      list = data;
    } else if (data && typeof data === 'object') {
      if (Array.isArray(data.data)) {
        list = data.data;
      } else if (Array.isArray(data.models)) {
        list = data.models;
      }
    }
    if (!list) {
      return [];
    }

    var seen = Object.create(null);
    var result = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var id = '';
      if (typeof item === 'string') {
        id = item.trim();
      } else if (item && typeof item === 'object') {
        if (typeof item.id === 'string' && item.id.trim()) {
          id = item.id.trim();
        } else if (typeof item.name === 'string' && item.name.trim()) {
          id = item.name.trim();
        }
      }
      if (id && !seen[id]) {
        seen[id] = true;
        result.push(id);
      }
    }
    result.sort();
    return result;
  }

  function clampTimeoutSec(val) {
    var num = Number(val);
    if (!isFinite(num) || num <= 0) {
      return DEFAULT_SETTINGS.timeoutSec;
    }
    if (num < 5) {
      return 5;
    }
    if (num > 120) {
      return 120;
    }
    return Math.round(num);
  }

  function mergeSettings(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    return {
      baseUrl: typeof src.baseUrl === 'string' && src.baseUrl.trim()
        ? src.baseUrl.trim()
        : DEFAULT_SETTINGS.baseUrl,
      apiKey: typeof src.apiKey === 'string' ? src.apiKey.trim() : '',
      model: typeof src.model === 'string' && src.model.trim()
        ? src.model.trim()
        : DEFAULT_SETTINGS.model,
      systemPrompt: typeof src.systemPrompt === 'string' && src.systemPrompt.trim()
        ? src.systemPrompt
        : DEFAULT_SETTINGS.systemPrompt,
      timeoutSec: clampTimeoutSec(src.timeoutSec),
      triggerMode: src.triggerMode === 'button' ? 'button' : 'direct',
      petMode: (src.petMode === 'corner' || src.petMode === 'off') ? src.petMode : 'peek',
      petPersonality: (src.petPersonality === 'tsundere' || src.petPersonality === 'gentle')
        ? src.petPersonality
        : 'default'
    };
  }

  function getTodayKey(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var y = String(d.getFullYear());
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) {
      m = '0' + m;
    }
    if (day.length < 2) {
      day = '0' + day;
    }
    return y + '-' + m + '-' + day;
  }

  function normalizePetStats(raw, todayKey) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var key = typeof todayKey === 'string' && todayKey ? todayKey : getTodayKey();
    var totalFed = Math.max(0, Math.floor(Number(src.totalFed) || 0));
    var sameDay = src.todayDate === key;
    var todayFed = sameDay ? Math.max(0, Math.floor(Number(src.todayFed) || 0)) : 0;
    var species = (src.species === 'shiba' || src.species === 'bunny' || src.species === 'penguin')
      ? src.species
      : 'cat';
    var fallbackName = '墨丸';
    for (var i = 0; i < PET_SPECIES.length; i++) {
      if (PET_SPECIES[i].id === species) {
        fallbackName = PET_SPECIES[i].defaultName;
        break;
      }
    }
    var rawName = typeof src.name === 'string' ? src.name.trim() : '';
    var name = rawName ? rawName.slice(0, 12) : fallbackName;
    var adoptedDate = typeof src.adoptedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(src.adoptedDate)
      ? src.adoptedDate
      : key;

    return {
      adopted: Boolean(src.adopted),
      species: species,
      name: name,
      adoptedDate: adoptedDate,
      totalFed: totalFed,
      todayFed: todayFed,
      todayDate: key
    };
  }

  function parseDateKeyUtc(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return null;
    }
    var parts = dateStr.split('-');
    return Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function getCompanionDays(adoptedDate, todayKey) {
    var key = typeof todayKey === 'string' && todayKey ? todayKey : getTodayKey();
    var t1 = parseDateKeyUtc(adoptedDate);
    var t2 = parseDateKeyUtc(key);
    if (t1 === null || t2 === null) {
      return 1;
    }
    var diff = Math.floor((t2 - t1) / 86400000);
    return Math.max(1, diff + 1);
  }

  function getPetStageInfo(totalFed) {
    var total = Math.max(0, Math.floor(Number(totalFed) || 0));
    var idx = 0;
    for (var i = 0; i < PET_STAGES.length; i++) {
      if (total >= PET_STAGES[i].min) {
        idx = i;
      }
    }
    var current = PET_STAGES[idx];
    var next = idx + 1 < PET_STAGES.length ? PET_STAGES[idx + 1] : null;
    var isMax = !next;
    var nextMin = next ? next.min : current.min;
    var remaining = isMax ? 0 : Math.max(0, nextMin - total);
    var progressPct = 100;
    if (!isMax) {
      var span = nextMin - current.min;
      progressPct = span > 0
        ? Math.min(100, Math.max(0, Math.round(((total - current.min) / span) * 100)))
        : 0;
    }
    return {
      stage: current.stage,
      id: current.id,
      name: current.name,
      totalFed: total,
      currentMin: current.min,
      nextMin: nextMin,
      nextName: next ? next.name : '',
      remaining: remaining,
      progressPct: progressPct,
      isMax: isMax
    };
  }

  function buildEffectiveSystemPrompt(systemPrompt, petPersonality) {
    var base = typeof systemPrompt === 'string' && systemPrompt.trim()
      ? systemPrompt
      : DEFAULT_SYSTEM_PROMPT;
    var pid = typeof petPersonality === 'string' ? petPersonality : 'default';
    for (var i = 0; i < PET_PERSONALITIES.length; i++) {
      if (PET_PERSONALITIES[i].id === pid) {
        return base + PET_PERSONALITIES[i].promptSuffix;
      }
    }
    return base;
  }

  function validateSettings(settings) {
    var cfg = settings && typeof settings === 'object' ? settings : {};
    var baseUrl = typeof cfg.baseUrl === 'string' ? cfg.baseUrl.trim() : '';
    var apiKey = typeof cfg.apiKey === 'string' ? cfg.apiKey.trim() : '';
    var model = typeof cfg.model === 'string' ? cfg.model.trim() : '';

    var endpoint = buildChatCompletionsUrl(baseUrl);
    if (!baseUrl || !endpoint) {
      return {
        ok: false,
        code: 'INVALID_URL',
        message: 'Base URL 格式无效，请填写以 http:// 或 https:// 开头的有效地址。'
      };
    }

    if (!model) {
      return {
        ok: false,
        code: 'MISSING_MODEL',
        message: '请填写模型名称（Model），例如 gpt-4o-mini 或 deepseek-chat。'
      };
    }

    if (!isLocalUrl(endpoint) && !apiKey) {
      return {
        ok: false,
        code: 'UNCONFIGURED',
        message: '尚未配置 API Key，请先点击下方按钮完成 API 设置。'
      };
    }

    return {
      ok: true,
      endpoint: endpoint
    };
  }

  function extractErrorDetail(bodyText) {
    if (typeof bodyText !== 'string') {
      return '';
    }
    var trimmed = bodyText.trim();
    if (!trimmed) {
      return '';
    }
    var detail = '';
    try {
      var parsed = JSON.parse(trimmed);
      if (parsed && parsed.error && typeof parsed.error.message === 'string') {
        detail = parsed.error.message;
      } else if (parsed && typeof parsed.error === 'string') {
        detail = parsed.error;
      } else if (parsed && typeof parsed.message === 'string') {
        detail = parsed.message;
      }
    } catch (e) {
      detail = trimmed;
    }
    detail = String(detail || '').replace(/\s+/g, ' ').trim();
    if (detail.length > 200) {
      detail = detail.slice(0, 200) + '...';
    }
    return detail;
  }

  function formatHttpError(status, bodyText) {
    var detail = extractErrorDetail(bodyText);
    var hint;

    if (status === 400) {
      hint = '请求参数有误（HTTP 400），请检查模型名称或接口兼容性。';
    } else if (status === 401) {
      hint = 'API Key 无效或已过期（HTTP 401），请检查设置中的 API Key。';
    } else if (status === 403) {
      hint = '没有访问权限或账户余额不足（HTTP 403），请检查 API Key 权限与额度。';
    } else if (status === 404) {
      hint = '接口地址或模型不存在（HTTP 404），请检查 Base URL（通常需包含 /v1）及模型名称。';
    } else if (status === 429) {
      hint = '请求过于频繁或额度已耗尽（HTTP 429），请稍后重试或检查账户配额。';
    } else if (status >= 500) {
      hint = '模型服务端异常（HTTP ' + status + '），请稍后重试或更换节点。';
    } else {
      hint = '请求失败（HTTP ' + status + '）。';
    }

    if (detail) {
      return hint + '\n详情：' + detail;
    }
    return hint;
  }

  function parseSseLines(buffer) {
    var text = typeof buffer === 'string' ? buffer : '';
    var lines = text.split(/\r?\n/);
    var remainder = lines.pop();
    if (typeof remainder !== 'string') {
      remainder = '';
    }

    var events = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line || line.charAt(0) === ':') {
        continue;
      }
      if (line.indexOf('data:') !== 0) {
        continue;
      }
      var payload = line.slice(5).trim();
      if (!payload) {
        continue;
      }
      if (payload === '[DONE]') {
        events.push({ done: true });
        continue;
      }
      try {
        var json = JSON.parse(payload);
        if (json && json.error) {
          var errMsg = typeof json.error.message === 'string'
            ? json.error.message
            : (typeof json.error === 'string' ? json.error : JSON.stringify(json.error));
          events.push({ error: errMsg });
          continue;
        }
        var choice = json && json.choices && json.choices[0] ? json.choices[0] : null;
        var deltaContent = choice && choice.delta && typeof choice.delta.content === 'string'
          ? choice.delta.content
          : '';
        var msgContent = choice && choice.message && typeof choice.message.content === 'string'
          ? choice.message.content
          : '';
        var content = deltaContent || msgContent;
        if (content) {
          events.push({ content: content });
        }
      } catch (e) {
        // Ignore malformed or partial JSON chunks to avoid breaking the stream
      }
    }

    return {
      events: events,
      remainder: remainder
    };
  }

  function parseMarkdownInline(text, depth) {
    var str = typeof text === 'string' ? text : '';
    var level = typeof depth === 'number' ? depth : 0;
    var nodes = [];
    var buf = '';

    function flushText() {
      if (buf) {
        nodes.push({ type: 'text', text: buf });
        buf = '';
      }
    }

    var i = 0;
    while (i < str.length) {
      var ch = str.charAt(i);

      // Inline code `...`
      if (ch === '`') {
        var closeCode = str.indexOf('`', i + 1);
        if (closeCode > i + 1) {
          flushText();
          nodes.push({ type: 'code', text: str.slice(i + 1, closeCode) });
          i = closeCode + 1;
          continue;
        }
      }

      // Bold **...**
      if (level < 2 && ch === '*' && str.charAt(i + 1) === '*') {
        var closeBold = str.indexOf('**', i + 2);
        if (closeBold > i + 2) {
          var boldInner = str.slice(i + 2, closeBold);
          if (!/^\s/.test(boldInner) && boldInner.trim().length > 0) {
            flushText();
            nodes.push({
              type: 'strong',
              children: parseMarkdownInline(boldInner.trim(), level + 1)
            });
            i = closeBold + 2;
            continue;
          }
        }
      }

      // Strikethrough ~~...~~
      if (ch === '~' && str.charAt(i + 1) === '~') {
        var closeDel = str.indexOf('~~', i + 2);
        if (closeDel > i + 2) {
          var delInner = str.slice(i + 2, closeDel);
          if (!/^\s/.test(delInner) && delInner.trim().length > 0) {
            flushText();
            nodes.push({ type: 'del', text: delInner });
            i = closeDel + 2;
            continue;
          }
        }
      }

      // Safe http/https link [label](url)
      if (ch === '[') {
        var closeBracket = str.indexOf(']', i + 1);
        if (closeBracket > i + 1 && str.charAt(closeBracket + 1) === '(') {
          var closeParen = str.indexOf(')', closeBracket + 2);
          if (closeParen > closeBracket + 2) {
            var linkLabel = str.slice(i + 1, closeBracket);
            var linkHref = str.slice(closeBracket + 2, closeParen).trim();
            if (linkLabel.trim().length > 0 && /^https?:\/\/\S+$/i.test(linkHref)) {
              flushText();
              nodes.push({ type: 'link', text: linkLabel, href: linkHref });
              i = closeParen + 1;
              continue;
            }
          }
        }
      }

      // Italic *...*
      if (ch === '*' && str.charAt(i + 1) !== '*') {
        var k = i + 1;
        while (k < str.length) {
          if (
            str.charAt(k) === '*' &&
            str.charAt(k + 1) !== '*' &&
            str.charAt(k - 1) !== '*'
          ) {
            break;
          }
          k += 1;
        }
        if (k < str.length && k > i + 1) {
          var emInner = str.slice(i + 1, k);
          if (!/^\s/.test(emInner) && !/\s$/.test(emInner) && emInner.trim().length > 0) {
            flushText();
            nodes.push({ type: 'em', text: emInner });
            i = k + 1;
            continue;
          }
        }
      }

      buf += ch;
      i += 1;
    }

    flushText();
    return nodes;
  }

  function parseMarkdownBlocks(markdown) {
    var raw = typeof markdown === 'string' ? markdown : '';
    if (!raw.trim()) {
      return [];
    }
    var lines = raw.split(/\r?\n/);
    var blocks = [];
    var i = 0;

    function isBlockStarter(line) {
      return (
        /^\s*```/.test(line) ||
        /^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line) ||
        /^\s*#{1,4}\s+/.test(line) ||
        /^\s*>\s?/.test(line) ||
        /^\s*[-*+]\s+/.test(line) ||
        /^\s*\d+\.\s+/.test(line)
      );
    }

    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) {
        i += 1;
        continue;
      }

      var fenceMatch = line.match(/^\s*```(.*)$/);
      if (fenceMatch) {
        var lang = (fenceMatch[1] || '').trim();
        var codeLines = [];
        i += 1;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
          codeLines.push(lines[i]);
          i += 1;
        }
        if (i < lines.length && /^\s*```\s*$/.test(lines[i])) {
          i += 1;
        }
        blocks.push({
          type: 'codeblock',
          lang: lang,
          code: codeLines.join('\n')
        });
        continue;
      }

      if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
        blocks.push({ type: 'hr' });
        i += 1;
        continue;
      }

      var headingMatch = line.match(/^\s*(#{1,4})\s+(.+?)\s*$/);
      if (headingMatch) {
        blocks.push({
          type: 'heading',
          level: headingMatch[1].length,
          text: headingMatch[2]
        });
        i += 1;
        continue;
      }

      if (/^\s*>\s?/.test(line)) {
        var quoteLines = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
          i += 1;
        }
        blocks.push({ type: 'blockquote', lines: quoteLines });
        continue;
      }

      if (/^\s*[-*+]\s+/.test(line)) {
        var ulItems = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          ulItems.push(lines[i].replace(/^\s*[-*+]\s+/, ''));
          i += 1;
        }
        blocks.push({ type: 'ul', items: ulItems });
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        var olItems = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          olItems.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i += 1;
        }
        blocks.push({ type: 'ol', items: olItems });
        continue;
      }

      var pLines = [];
      while (i < lines.length && lines[i].trim() && !isBlockStarter(lines[i])) {
        pLines.push(lines[i]);
        i += 1;
      }
      if (pLines.length) {
        blocks.push({ type: 'paragraph', lines: pLines });
      }
    }

    return blocks;
  }

  var api = {
    DEFAULT_SYSTEM_PROMPT: DEFAULT_SYSTEM_PROMPT,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    API_PRESETS: API_PRESETS,
    PET_SPECIES: PET_SPECIES,
    PET_STAGES: PET_STAGES,
    PET_PERSONALITIES: PET_PERSONALITIES,
    PET_PALETTE: PET_PALETTE,
    getPetPixelGrid: getPetPixelGrid,
    getTodayKey: getTodayKey,
    getCompanionDays: getCompanionDays,
    normalizePetStats: normalizePetStats,
    getPetStageInfo: getPetStageInfo,
    buildEffectiveSystemPrompt: buildEffectiveSystemPrompt,
    isLocalUrl: isLocalUrl,
    buildChatCompletionsUrl: buildChatCompletionsUrl,
    buildModelsUrl: buildModelsUrl,
    parseModelsResponse: parseModelsResponse,
    clampTimeoutSec: clampTimeoutSec,
    mergeSettings: mergeSettings,
    validateSettings: validateSettings,
    formatHttpError: formatHttpError,
    parseSseLines: parseSseLines,
    parseMarkdownInline: parseMarkdownInline,
    parseMarkdownBlocks: parseMarkdownBlocks
  };

  root.ExplainAllShared = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof self !== 'undefined' ? self : (typeof window !== 'undefined' ? window : global));
