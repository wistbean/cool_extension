(function () {
  'use strict';

  var Shared = typeof ExplainAllShared !== 'undefined' ? ExplainAllShared : null;
  var STORAGE_KEYS = [
    'baseUrl',
    'apiKey',
    'model',
    'systemPrompt',
    'timeoutSec',
    'triggerMode',
    'petMode',
    'petPersonality'
  ];

  var formEl;
  var presetListEl;
  var baseUrlEl;
  var apiKeyEl;
  var toggleApiKeyBtn;
  var modelEl;
  var modelSelectEl;
  var modelDatalistEl;
  var refreshModelsBtn;
  var modelsHintEl;
  var timeoutSecEl;
  var systemPromptEl;
  var resetPromptBtn;
  var saveBtn;
  var testBtn;
  var statusBoxEl;
  var openTabBtn;
  var petDenCardEl;
  var petAvatarBtn;
  var petAvatarWrapEl;
  var petAdoptViewEl;
  var petGrownViewEl;
  var petSpeciesListEl;
  var petNameInputEl;
  var adoptPetBtn;
  var petNameLabelEl;
  var petStageBadgeEl;
  var petMetaTextEl;
  var petProgressFillEl;
  var petProgressLabelEl;
  var petPersonalityListEl;

  var fetchedModels = [];
  var lastFetchKey = '';
  var fetchSeq = 0;
  var fetchDebounceTimer = null;
  var selectedAdoptSpecies = 'cat';
  var lastAutoPetName = '墨丸';
  var selectedPetPersonality = 'default';
  var currentPetStats = { adopted: false, species: 'cat', name: '墨丸', adoptedDate: '', totalFed: 0, todayFed: 0, todayDate: '' };
  var petHappyTimer = null;
  var isPetHappy = false;

  function showStatus(type, message) {
    if (!statusBoxEl) {
      return;
    }
    statusBoxEl.className = 'status-box visible ' + type;
    statusBoxEl.textContent = message;
  }

  function clearStatus() {
    if (!statusBoxEl) {
      return;
    }
    statusBoxEl.className = 'status-box';
    statusBoxEl.textContent = '';
  }

  function updatePresetHighlight() {
    if (!presetListEl || !Shared || !Array.isArray(Shared.API_PRESETS)) {
      return;
    }
    var currentBaseUrl = (baseUrlEl.value || '').trim().replace(/\/+$/, '');
    var buttons = presetListEl.querySelectorAll('.preset-btn');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var presetUrl = (btn.getAttribute('data-base-url') || '').replace(/\/+$/, '');
      if (currentBaseUrl && presetUrl && currentBaseUrl === presetUrl) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    }
  }

  function renderPresets() {
    if (!presetListEl || !Shared || !Array.isArray(Shared.API_PRESETS)) {
      return;
    }
    while (presetListEl.firstChild) {
      presetListEl.removeChild(presetListEl.firstChild);
    }

    for (var i = 0; i < Shared.API_PRESETS.length; i++) {
      (function (preset) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.textContent = preset.name;
        btn.setAttribute('data-preset-id', preset.id);
        btn.setAttribute('data-base-url', preset.baseUrl);
        btn.addEventListener('click', function () {
          baseUrlEl.value = preset.baseUrl;
          modelEl.value = preset.model;
          updatePresetHighlight();
          showStatus('info', '已应用预设「' + preset.name + '」，当前 API Key 保持不变。');
          requestFetchModels(false);
        });
        presetListEl.appendChild(btn);
      })(Shared.API_PRESETS[i]);
    }
  }

  function getSelectedTriggerMode() {
    var checked = document.querySelector('input[name="trigger-mode"]:checked');
    return checked && checked.value === 'button' ? 'button' : 'direct';
  }

  function syncRadioGroupStyle(groupName) {
    var radios = document.querySelectorAll('input[name="' + groupName + '"]');
    for (var i = 0; i < radios.length; i++) {
      var radio = radios[i];
      var parent = radio.parentNode;
      if (parent && parent.classList) {
        if (radio.checked) {
          parent.classList.add('is-checked');
        } else {
          parent.classList.remove('is-checked');
        }
      }
    }
  }

  function syncTriggerModeCardStyle() {
    syncRadioGroupStyle('trigger-mode');
  }

  function setSelectedTriggerMode(mode) {
    var targetVal = mode === 'button' ? 'button' : 'direct';
    var radios = document.querySelectorAll('input[name="trigger-mode"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].checked = radios[i].value === targetVal;
    }
    syncTriggerModeCardStyle();
  }

  function getSelectedPetMode() {
    var checked = document.querySelector('input[name="pet-mode"]:checked');
    if (checked && (checked.value === 'corner' || checked.value === 'off')) {
      return checked.value;
    }
    return 'peek';
  }

  function syncPetDenVisibility() {
    if (!petDenCardEl) {
      return;
    }
    if (getSelectedPetMode() === 'off') {
      petDenCardEl.classList.add('is-hidden');
    } else {
      petDenCardEl.classList.remove('is-hidden');
    }
  }

  function setSelectedPetMode(mode) {
    var targetVal = (mode === 'corner' || mode === 'off') ? mode : 'peek';
    var radios = document.querySelectorAll('input[name="pet-mode"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].checked = radios[i].value === targetVal;
    }
    syncRadioGroupStyle('pet-mode');
    syncPetDenVisibility();
  }

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  function formatInt(num) {
    var s = String(Math.max(0, Math.floor(Number(num) || 0)));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function renderPetAvatarSvg(stageId, happy, speciesId) {
    if (!petAvatarWrapEl || !Shared || typeof Shared.getPetPixelGrid !== 'function') {
      return;
    }
    clearChildren(petAvatarWrapEl);

    var grid = Shared.getPetPixelGrid(
      happy ? 'happy' : 'idle',
      stageId || 'baby',
      false,
      speciesId || 'cat'
    );
    var rows = grid.length;
    var cols = rows && grid[0] ? grid[0].length : 16;
    var palette = Shared.PET_PALETTE || {};

    var svg = createSvgEl('svg', {
      viewBox: '0 0 ' + cols + ' ' + rows,
      width: '48',
      height: '33',
      'shape-rendering': 'crispEdges',
      'aria-hidden': 'true'
    });

    for (var r = 0; r < rows; r++) {
      var line = grid[r];
      for (var c = 0; c < line.length; c++) {
        var ch = line.charAt(c);
        if (ch === '.') {
          continue;
        }
        var fill = palette[ch];
        if (!fill) {
          continue;
        }
        svg.appendChild(createSvgEl('rect', {
          x: String(c),
          y: String(r),
          width: '1',
          height: '1',
          fill: fill
        }));
      }
    }

    petAvatarWrapEl.appendChild(svg);
  }

  function updatePetSpeciesButtons() {
    if (!petSpeciesListEl) {
      return;
    }
    var btns = petSpeciesListEl.querySelectorAll('.pet-seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].getAttribute('data-species-id');
      if (id === selectedAdoptSpecies) {
        btns[i].classList.add('active');
      } else {
        btns[i].classList.remove('active');
      }
    }
  }

  function renderPetSpeciesSelector() {
    if (!petSpeciesListEl || !Shared || !Array.isArray(Shared.PET_SPECIES)) {
      return;
    }
    clearChildren(petSpeciesListEl);
    for (var i = 0; i < Shared.PET_SPECIES.length; i++) {
      (function (sp) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pet-seg-btn' + (selectedAdoptSpecies === sp.id ? ' active' : '');
        btn.textContent = sp.name;
        btn.setAttribute('data-species-id', sp.id);
        btn.addEventListener('click', function () {
          selectedAdoptSpecies = sp.id;
          updatePetSpeciesButtons();
          if (petNameInputEl) {
            var cur = (petNameInputEl.value || '').trim();
            if (!cur || cur === lastAutoPetName) {
              petNameInputEl.value = sp.defaultName;
            }
          }
          lastAutoPetName = sp.defaultName;
          renderPetDen();
        });
        petSpeciesListEl.appendChild(btn);
      })(Shared.PET_SPECIES[i]);
    }
  }

  function renderPetPersonalities() {
    if (!petPersonalityListEl || !Shared || !Array.isArray(Shared.PET_PERSONALITIES)) {
      return;
    }
    clearChildren(petPersonalityListEl);
    for (var i = 0; i < Shared.PET_PERSONALITIES.length; i++) {
      (function (item) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pet-seg-btn' + (selectedPetPersonality === item.id ? ' active' : '');
        btn.textContent = item.name;
        btn.setAttribute('data-tone-id', item.id);
        btn.addEventListener('click', function () {
          selectedPetPersonality = item.id;
          updatePetPersonalityButtons();
          showStatus('info', '已选择「' + item.name + '」口吻（点击「保存设置」后生效）。');
        });
        petPersonalityListEl.appendChild(btn);
      })(Shared.PET_PERSONALITIES[i]);
    }
  }

  function updatePetPersonalityButtons() {
    if (!petPersonalityListEl) {
      return;
    }
    var btns = petPersonalityListEl.querySelectorAll('.pet-seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].getAttribute('data-tone-id');
      if (id === selectedPetPersonality) {
        btns[i].classList.add('active');
      } else {
        btns[i].classList.remove('active');
      }
    }
  }

  function setSelectedPetPersonality(personality) {
    selectedPetPersonality = (personality === 'tsundere' || personality === 'gentle')
      ? personality
      : 'default';
    updatePetPersonalityButtons();
  }

  function renderPetDen() {
    if (!Shared) {
      return;
    }
    var todayKey = Shared.getTodayKey();
    var stats = Shared.normalizePetStats(currentPetStats, todayKey);
    var info = Shared.getPetStageInfo(stats.totalFed);

    if (!stats.adopted) {
      if (petAdoptViewEl) {
        petAdoptViewEl.classList.remove('pet-view-hidden');
      }
      if (petGrownViewEl) {
        petGrownViewEl.classList.add('pet-view-hidden');
      }
      renderPetAvatarSvg('baby', isPetHappy, selectedAdoptSpecies);
      syncPetDenVisibility();
      return;
    }

    if (petAdoptViewEl) {
      petAdoptViewEl.classList.add('pet-view-hidden');
    }
    if (petGrownViewEl) {
      petGrownViewEl.classList.remove('pet-view-hidden');
    }

    renderPetAvatarSvg(info.id, isPetHappy, stats.species);

    if (petNameLabelEl) {
      petNameLabelEl.textContent = stats.name;
    }
    if (petStageBadgeEl) {
      petStageBadgeEl.textContent = info.name;
    }
    if (petMetaTextEl && !isPetHappy) {
      var days = Shared.getCompanionDays(stats.adoptedDate, todayKey);
      petMetaTextEl.textContent = '陪伴第 ' + days + ' 天 · 今日 ' + formatInt(stats.todayFed);
    }
    if (petProgressFillEl) {
      petProgressFillEl.style.width = info.progressPct + '%';
    }
    if (petProgressLabelEl) {
      if (info.isMax) {
        petProgressLabelEl.textContent = '累计 ' + formatInt(stats.totalFed) + ' 词 · 已成长为资深伙伴';
      } else {
        petProgressLabelEl.textContent =
          formatInt(stats.totalFed) + ' / ' + formatInt(info.nextMin) + ' 词 · 距' + info.nextName + '还差 ' + formatInt(info.remaining) + ' 词';
      }
    }
    syncPetDenVisibility();
  }

  function handleAdoptPet() {
    if (!Shared) {
      return;
    }
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      showStatus('error', '当前环境不支持本地存储，无法保存领养状态。');
      return;
    }
    var rawName = petNameInputEl ? (petNameInputEl.value || '').trim() : '';
    var defaultName = '墨丸';
    if (Array.isArray(Shared.PET_SPECIES)) {
      for (var i = 0; i < Shared.PET_SPECIES.length; i++) {
        if (Shared.PET_SPECIES[i].id === selectedAdoptSpecies) {
          defaultName = Shared.PET_SPECIES[i].defaultName;
          break;
        }
      }
    }
    var chosenName = rawName ? rawName.slice(0, 12) : defaultName;
    var todayKey = Shared.getTodayKey();
    var nextStats = {
      adopted: true,
      species: selectedAdoptSpecies,
      name: chosenName,
      adoptedDate: todayKey,
      totalFed: 0,
      todayFed: 0,
      todayDate: todayKey
    };

    var updates = { petStats: nextStats };
    if (getSelectedPetMode() === 'off') {
      setSelectedPetMode('peek');
      updates.petMode = 'peek';
    }

    chrome.storage.local.set(updates, function () {
      if (chrome.runtime && chrome.runtime.lastError) {
        showStatus('error', '领养失败：' + chrome.runtime.lastError.message);
        return;
      }
      currentPetStats = nextStats;
      isPetHappy = true;
      renderPetDen();
      if (petMetaTextEl) {
        petMetaTextEl.textContent = '已领养 · 开始成长';
      }
      if (petHappyTimer) {
        clearTimeout(petHappyTimer);
      }
      petHappyTimer = setTimeout(function () {
        isPetHappy = false;
        renderPetDen();
      }, 1400);
      showStatus('success', '已领养「' + chosenName + '」，划词即可陪伴成长。');
    });
  }

  function collectFormSettings() {
    var rawPrompt = systemPromptEl.value || '';
    var defaultPrompt = Shared ? Shared.DEFAULT_SYSTEM_PROMPT : '';
    var timeoutVal = Shared
      ? Shared.clampTimeoutSec(timeoutSecEl.value)
      : (Number(timeoutSecEl.value) || 30);

    return {
      baseUrl: (baseUrlEl.value || '').trim(),
      apiKey: (apiKeyEl.value || '').trim(),
      model: (modelEl.value || '').trim(),
      systemPrompt: rawPrompt.trim() ? rawPrompt : defaultPrompt,
      timeoutSec: timeoutVal,
      triggerMode: getSelectedTriggerMode(),
      petMode: getSelectedPetMode(),
      petPersonality: selectedPetPersonality
    };
  }

  function setModelsHint(type, message) {
    if (!modelsHintEl) {
      return;
    }
    modelsHintEl.className = type ? 'hint ' + type : 'hint';
    modelsHintEl.textContent = message;
  }

  function clearChildren(el) {
    if (!el) {
      return;
    }
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function syncSelectWithInput() {
    if (!modelSelectEl || !fetchedModels.length) {
      return;
    }
    var val = (modelEl.value || '').trim();
    var matched = false;
    for (var i = 0; i < fetchedModels.length; i++) {
      if (fetchedModels[i] === val) {
        matched = true;
        break;
      }
    }
    modelSelectEl.value = matched ? val : '';
  }

  function renderModelOptions(models) {
    fetchedModels = Array.isArray(models) ? models.slice() : [];
    clearChildren(modelSelectEl);
    clearChildren(modelDatalistEl);

    if (!fetchedModels.length) {
      if (modelSelectEl) {
        modelSelectEl.style.display = 'none';
      }
      return;
    }

    var i;
    if (modelDatalistEl) {
      for (i = 0; i < fetchedModels.length; i++) {
        var dlOpt = document.createElement('option');
        dlOpt.value = fetchedModels[i];
        modelDatalistEl.appendChild(dlOpt);
      }
    }

    if (modelSelectEl) {
      var currentVal = (modelEl.value || '').trim();
      var inList = false;
      for (i = 0; i < fetchedModels.length; i++) {
        if (fetchedModels[i] === currentVal) {
          inList = true;
          break;
        }
      }

      if (!currentVal) {
        modelEl.value = fetchedModels[0];
        currentVal = fetchedModels[0];
        inList = true;
      } else if (!inList) {
        var placeholderOpt = document.createElement('option');
        placeholderOpt.value = '';
        placeholderOpt.textContent = '-- 从接口返回的 ' + fetchedModels.length + ' 个模型中选择 --';
        modelSelectEl.appendChild(placeholderOpt);
      }

      for (i = 0; i < fetchedModels.length; i++) {
        var selOpt = document.createElement('option');
        selOpt.value = fetchedModels[i];
        selOpt.textContent = fetchedModels[i];
        modelSelectEl.appendChild(selOpt);
      }

      modelSelectEl.value = inList ? currentVal : '';
      modelSelectEl.style.display = 'block';
    }
  }

  function requestFetchModels(force) {
    if (!Shared) {
      return;
    }

    var baseUrl = (baseUrlEl.value || '').trim();
    var apiKey = (apiKeyEl.value || '').trim();
    var modelsUrl = Shared.buildModelsUrl(baseUrl);

    if (!modelsUrl) {
      lastFetchKey = '';
      renderModelOptions([]);
      setModelsHint('', '请输入有效的 Base URL 以自动获取模型列表');
      return;
    }

    if (!Shared.isLocalUrl(modelsUrl) && !apiKey) {
      lastFetchKey = '';
      renderModelOptions([]);
      setModelsHint('', '填写 API Key 后将自动拉取可用模型（也可手动输入）');
      return;
    }

    var key = modelsUrl + '\n' + apiKey;
    if (!force && key === lastFetchKey) {
      return;
    }
    lastFetchKey = key;

    if (typeof chrome === 'undefined' || !chrome.runtime || typeof chrome.runtime.sendMessage !== 'function') {
      return;
    }

    var seq = ++fetchSeq;
    if (refreshModelsBtn) {
      refreshModelsBtn.disabled = true;
      refreshModelsBtn.textContent = '拉取中...';
    }
    setModelsHint('', '正在从接口自动拉取模型列表...');

    chrome.runtime.sendMessage(
      {
        action: 'fetchModels',
        settings: {
          baseUrl: baseUrl,
          apiKey: apiKey
        }
      },
      function (response) {
        if (seq !== fetchSeq) {
          return;
        }
        if (refreshModelsBtn) {
          refreshModelsBtn.disabled = false;
          refreshModelsBtn.textContent = '刷新模型';
        }
        if (chrome.runtime && chrome.runtime.lastError) {
          renderModelOptions([]);
          setModelsHint('is-error', '自动拉取模型失败：' + chrome.runtime.lastError.message + '（可手动输入）');
          return;
        }
        if (!response || !response.ok) {
          renderModelOptions([]);
          var errMsg = response && response.error ? response.error : '无法获取模型列表';
          setModelsHint('is-error', errMsg.replace(/\n[\s\S]*/, '') + '（可手动输入）');
          return;
        }
        renderModelOptions(response.models);
        setModelsHint('is-success', '已加载 ' + response.models.length + ' 个可用模型，可直接选择或输入筛选');
      }
    );
  }

  function scheduleFetchModels() {
    if (fetchDebounceTimer) {
      clearTimeout(fetchDebounceTimer);
    }
    fetchDebounceTimer = setTimeout(function () {
      fetchDebounceTimer = null;
      requestFetchModels(false);
    }, 500);
  }

  function populateForm(settings) {
    baseUrlEl.value = settings.baseUrl || '';
    apiKeyEl.value = settings.apiKey || '';
    modelEl.value = settings.model || '';
    timeoutSecEl.value = String(settings.timeoutSec);
    systemPromptEl.value = settings.systemPrompt || '';
    setSelectedTriggerMode(settings.triggerMode);
    setSelectedPetMode(settings.petMode);
    setSelectedPetPersonality(settings.petPersonality);
    renderPetDen();
    updatePresetHighlight();
    requestFetchModels(false);
  }

  function loadStoredSettings() {
    if (!Shared) {
      showStatus('error', '初始化失败：未加载 shared.js。');
      return;
    }

    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      populateForm(Shared.mergeSettings({}));
      return;
    }

    var readKeys = STORAGE_KEYS.concat(['petStats']);
    chrome.storage.local.get(readKeys, function (items) {
      if (chrome.runtime && chrome.runtime.lastError) {
        populateForm(Shared.mergeSettings({}));
        showStatus('error', '读取设置失败：' + chrome.runtime.lastError.message);
        return;
      }
      var data = items || {};
      currentPetStats = data.petStats || currentPetStats;
      populateForm(Shared.mergeSettings(data));
    });
  }

  function toggleApiKeyVisibility() {
    var isHidden = apiKeyEl.type === 'password';
    apiKeyEl.type = isHidden ? 'text' : 'password';
    toggleApiKeyBtn.textContent = isHidden ? '隐藏' : '显示';
    toggleApiKeyBtn.setAttribute('aria-pressed', isHidden ? 'true' : 'false');
  }

  function resetSystemPrompt() {
    if (!Shared) {
      return;
    }
    systemPromptEl.value = Shared.DEFAULT_SYSTEM_PROMPT;
    showStatus('info', '已恢复默认系统提示词（点击「保存设置」后生效）。');
  }

  function handleSave(event) {
    if (event) {
      event.preventDefault();
    }
    if (!Shared) {
      showStatus('error', '初始化失败：未加载 shared.js。');
      return;
    }

    var settings = collectFormSettings();
    timeoutSecEl.value = String(settings.timeoutSec);
    if (!systemPromptEl.value.trim()) {
      systemPromptEl.value = settings.systemPrompt;
    }

    var validation = Shared.validateSettings(settings);
    if (!validation.ok) {
      showStatus('error', validation.message);
      return;
    }

    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      showStatus('error', '当前环境不支持 chrome.storage.local，无法保存设置。');
      return;
    }

    saveBtn.disabled = true;
    chrome.storage.local.set(settings, function () {
      saveBtn.disabled = false;
      if (chrome.runtime && chrome.runtime.lastError) {
        showStatus('error', '保存失败：' + chrome.runtime.lastError.message);
        return;
      }
      updatePresetHighlight();
      showStatus('success', '设置已保存！现在可以在网页上划词体验解释功能。');
    });
  }

  function handleTestConnection() {
    if (!Shared) {
      showStatus('error', '初始化失败：未加载 shared.js。');
      return;
    }

    var settings = collectFormSettings();
    timeoutSecEl.value = String(settings.timeoutSec);

    var validation = Shared.validateSettings(settings);
    if (!validation.ok) {
      showStatus('error', validation.message);
      return;
    }

    if (typeof chrome === 'undefined' || !chrome.runtime || typeof chrome.runtime.sendMessage !== 'function') {
      showStatus('error', '当前环境不支持 chrome.runtime.sendMessage，无法测试连接。');
      return;
    }

    testBtn.disabled = true;
    testBtn.textContent = '测试中...';
    showStatus('info', '正在连接接口并发送测试请求，请稍候...');

    chrome.runtime.sendMessage(
      {
        action: 'testConnection',
        settings: settings
      },
      function (response) {
        testBtn.disabled = false;
        testBtn.textContent = '测试连接';

        if (chrome.runtime && chrome.runtime.lastError) {
          showStatus('error', '连接测试失败：' + chrome.runtime.lastError.message);
          return;
        }
        if (!response) {
          showStatus('error', '连接测试失败：后台未返回响应，请尝试重新加载扩展。');
          return;
        }
        if (response.ok) {
          var latencyText = typeof response.latencyMs === 'number'
            ? '（耗时 ' + response.latencyMs + ' ms）'
            : '';
          var replyText = response.reply ? '\n模型响应：' + response.reply : '';
          showStatus('success', '连接成功' + latencyText + replyText);
          return;
        }
        showStatus('error', response.error || '连接测试失败，请检查配置。');
      }
    );
  }

  function init() {
    formEl = document.getElementById('settings-form');
    presetListEl = document.getElementById('preset-list');
    baseUrlEl = document.getElementById('base-url');
    apiKeyEl = document.getElementById('api-key');
    toggleApiKeyBtn = document.getElementById('toggle-api-key');
    modelEl = document.getElementById('model');
    modelSelectEl = document.getElementById('model-select');
    modelDatalistEl = document.getElementById('model-datalist');
    refreshModelsBtn = document.getElementById('refresh-models-btn');
    modelsHintEl = document.getElementById('models-hint');
    timeoutSecEl = document.getElementById('timeout-sec');
    systemPromptEl = document.getElementById('system-prompt');
    resetPromptBtn = document.getElementById('reset-prompt-btn');
    saveBtn = document.getElementById('save-btn');
    testBtn = document.getElementById('test-btn');
    statusBoxEl = document.getElementById('status-box');
    openTabBtn = document.getElementById('open-tab-btn');
    petDenCardEl = document.getElementById('pet-den-card');
    petAvatarBtn = document.getElementById('pet-avatar-btn');
    petAvatarWrapEl = document.getElementById('pet-avatar-wrap');
    petAdoptViewEl = document.getElementById('pet-adopt-view');
    petGrownViewEl = document.getElementById('pet-grown-view');
    petSpeciesListEl = document.getElementById('pet-species-list');
    petNameInputEl = document.getElementById('pet-name-input');
    adoptPetBtn = document.getElementById('adopt-pet-btn');
    petNameLabelEl = document.getElementById('pet-name-label');
    petStageBadgeEl = document.getElementById('pet-stage-badge');
    petMetaTextEl = document.getElementById('pet-meta-text');
    petProgressFillEl = document.getElementById('pet-progress-fill');
    petProgressLabelEl = document.getElementById('pet-progress-label');
    petPersonalityListEl = document.getElementById('pet-personality-list');

    renderPresets();
    renderPetSpeciesSelector();
    renderPetPersonalities();
    loadStoredSettings();
    syncTriggerModeCardStyle();
    syncRadioGroupStyle('pet-mode');

    var triggerRadios = document.querySelectorAll('input[name="trigger-mode"]');
    for (var i = 0; i < triggerRadios.length; i++) {
      triggerRadios[i].addEventListener('change', syncTriggerModeCardStyle);
    }

    var petRadios = document.querySelectorAll('input[name="pet-mode"]');
    for (var j = 0; j < petRadios.length; j++) {
      petRadios[j].addEventListener('change', function () {
        syncRadioGroupStyle('pet-mode');
        syncPetDenVisibility();
      });
    }

    if (adoptPetBtn) {
      adoptPetBtn.addEventListener('click', handleAdoptPet);
    }
    if (petNameInputEl) {
      petNameInputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAdoptPet();
        }
      });
    }

    if (petAvatarBtn) {
      petAvatarBtn.addEventListener('click', function () {
        isPetHappy = true;
        var stats = Shared
          ? Shared.normalizePetStats(currentPetStats, Shared.getTodayKey())
          : { adopted: false, totalFed: 0 };
        renderPetDen();
        if (stats.adopted && petMetaTextEl) {
          petMetaTextEl.textContent = '已记录 ' + formatInt(stats.totalFed) + ' 词';
        }
        if (petHappyTimer) {
          clearTimeout(petHappyTimer);
        }
        petHappyTimer = setTimeout(function () {
          isPetHappy = false;
          renderPetDen();
        }, 1400);
      });
    }

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes, areaName) {
        if (areaName === 'local' && changes && changes.petStats) {
          currentPetStats = changes.petStats.newValue || currentPetStats;
          renderPetDen();
        }
      });
    }

    if (openTabBtn) {
      openTabBtn.addEventListener('click', function () {
        try {
          if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
            chrome.runtime.sendMessage({ action: 'openSettings' });
            window.close();
          }
        } catch (e) {
          // Ignore errors when opening standalone settings tab
        }
      });
    }

    baseUrlEl.addEventListener('input', function () {
      updatePresetHighlight();
      clearStatus();
      scheduleFetchModels();
    });
    baseUrlEl.addEventListener('change', function () {
      requestFetchModels(false);
    });
    apiKeyEl.addEventListener('input', function () {
      clearStatus();
      scheduleFetchModels();
    });
    apiKeyEl.addEventListener('change', function () {
      requestFetchModels(false);
    });
    if (modelSelectEl) {
      modelSelectEl.addEventListener('change', function () {
        if (modelSelectEl.value) {
          modelEl.value = modelSelectEl.value;
          clearStatus();
        }
      });
    }
    modelEl.addEventListener('input', function () {
      syncSelectWithInput();
    });
    if (refreshModelsBtn) {
      refreshModelsBtn.addEventListener('click', function () {
        requestFetchModels(true);
      });
    }
    toggleApiKeyBtn.addEventListener('click', toggleApiKeyVisibility);
    resetPromptBtn.addEventListener('click', resetSystemPrompt);
    formEl.addEventListener('submit', handleSave);
    testBtn.addEventListener('click', handleTestConnection);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
