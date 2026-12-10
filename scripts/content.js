(function () {
  'use strict';

  if (window.__explainAllInjected) {
    return;
  }
  window.__explainAllInjected = true;

  var ROOT_ID = 'explain-all-extension-root';
  var Shared = typeof ExplainAllShared !== 'undefined' ? ExplainAllShared : null;

  var hostEl = null;
  var shadow = null;
  var triggerBtn = null;
  var cardShellEl = null;
  var cardEl = null;
  var peekPetEl = null;
  var peekCatWrapEl = null;
  var peekBubbleEl = null;
  var cornerPetEl = null;
  var cornerCatWrapEl = null;
  var headerEl = null;
  var spinnerEl = null;
  var statusTextEl = null;
  var copyBtn = null;
  var retryBtn = null;
  var settingsBtn = null;
  var closeBtn = null;
  var bodyEl = null;
  var resultTextEl = null;
  var errorBoxEl = null;
  var errorMsgEl = null;
  var errorSettingsBtn = null;

  var activePort = null;
  var currentText = '';
  var currentResult = '';
  var isStreaming = false;
  var hasTerminalState = false;
  var lastClickCoords = { x: 24, y: 24 };
  var copyTimer = null;
  var mouseUpTimer = null;
  var renderTimer = null;
  var renderUseRaf = false;
  var bubbleTimer = null;
  var triggerMode = 'direct';
  var petMode = 'peek';
  var petAdopted = false;
  var petSpecies = 'cat';
  var petName = '墨丸';
  var petTotalFed = 0;
  var currentPetMood = 'idle';

  var mouseDownState = {
    x: 0,
    y: 0,
    closedCard: false
  };

  var dragState = {
    dragging: false,
    startX: 0,
    startY: 0,
    origLeft: 0,
    origTop: 0
  };

  function getPetModeValue(val) {
    return (val === 'corner' || val === 'off') ? val : 'peek';
  }

  function applyPetStats(raw) {
    if (Shared && typeof Shared.normalizePetStats === 'function') {
      var stats = Shared.normalizePetStats(raw, Shared.getTodayKey());
      petAdopted = stats.adopted;
      petSpecies = stats.species;
      petName = stats.name;
      petTotalFed = stats.totalFed;
      return;
    }
    var src = raw && typeof raw === 'object' ? raw : {};
    petAdopted = Boolean(src.adopted);
    petSpecies = (src.species === 'shiba' || src.species === 'bunny' || src.species === 'penguin')
      ? src.species
      : 'cat';
    petName = typeof src.name === 'string' && src.name.trim() ? src.name.trim() : '墨丸';
    petTotalFed = Number(src.totalFed) ? Math.max(0, Math.floor(Number(src.totalFed))) : 0;
  }

  function isPetActive() {
    return petAdopted && petMode !== 'off';
  }

  function initSettingsFromStorage() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['triggerMode', 'petMode', 'petStats'], function (items) {
          if (chrome.runtime && chrome.runtime.lastError) {
            return;
          }
          var data = items || {};
          triggerMode = data.triggerMode === 'button' ? 'button' : 'direct';
          petMode = getPetModeValue(data.petMode);
          applyPetStats(data.petStats);
          if (isPetActive() && petMode === 'corner') {
            ensureUI();
            syncPetAppearance();
            syncCornerVisibility();
          }
        });
      }
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
        chrome.storage.onChanged.addListener(function (changes, areaName) {
          if (areaName !== 'local' || !changes) {
            return;
          }
          if (changes.triggerMode) {
            triggerMode = changes.triggerMode.newValue === 'button' ? 'button' : 'direct';
            if (triggerMode === 'direct') {
              hideTrigger();
            }
          }
          if (changes.petMode) {
            petMode = getPetModeValue(changes.petMode.newValue);
            if (isPetActive() && petMode === 'corner') {
              ensureUI();
            }
            syncPetAppearance();
            syncCornerVisibility();
          }
          if (changes.petStats) {
            applyPetStats(changes.petStats.newValue);
            if (isPetActive() && petMode === 'corner') {
              ensureUI();
            }
            syncPetAppearance();
            syncCornerVisibility();
          }
        });
      }
    } catch (e) {
      // Ignore storage access errors in restricted contexts
    }
  }

  initSettingsFromStorage();

  function getStylesText() {
    return [
      ':host {',
      '  all: initial;',
      '  position: fixed;',
      '  top: 0;',
      '  left: 0;',
      '  width: 0;',
      '  height: 0;',
      '  z-index: 2147483647;',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;',
      '}',
      '* {',
      '  box-sizing: border-box;',
      '}',
      '.ea-trigger {',
      '  position: fixed;',
      '  display: none;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 6px 12px;',
      '  border: 1px solid rgba(15, 23, 42, 0.12);',
      '  border-radius: 999px;',
      '  background: #111827;',
      '  color: #ffffff;',
      '  font-size: 13px;',
      '  font-weight: 500;',
      '  line-height: 1.2;',
      '  cursor: pointer;',
      '  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.22);',
      '  user-select: none;',
      '  transition: transform 0.12s ease, background-color 0.15s ease;',
      '}',
      '.ea-trigger:hover {',
      '  background: #2563eb;',
      '  transform: translateY(-1px);',
      '}',
      '.ea-trigger-dot {',
      '  width: 7px;',
      '  height: 7px;',
      '  border-radius: 50%;',
      '  background: #60a5fa;',
      '  flex-shrink: 0;',
      '}',
      '.ea-card-shell {',
      '  position: fixed;',
      '  display: none;',
      '  width: 420px;',
      '  max-width: calc(100vw - 24px);',
      '  overflow: visible;',
      '}',
      '.ea-pet-peek {',
      '  position: absolute;',
      '  top: -42px;',
      '  left: 20px;',
      '  z-index: 3;',
      '  display: flex;',
      '  align-items: flex-end;',
      '  gap: 8px;',
      '  cursor: pointer;',
      '  user-select: none;',
      '}',
      '.ea-pet-svg-wrap {',
      '  width: 64px;',
      '  height: 52px;',
      '  line-height: 0;',
      '  transform-origin: center bottom;',
      '  transition: transform 0.16s ease;',
      '  filter: drop-shadow(0 3px 6px rgba(15, 23, 42, 0.16));',
      '}',
      '.ea-pet-peek:hover .ea-pet-svg-wrap {',
      '  transform: translateY(-2px);',
      '}',
      '.ea-pet-peek.is-thinking .ea-pet-svg-wrap {',
      '  animation: ea-pet-tilt 1.4s ease-in-out infinite;',
      '}',
      '.ea-pet-peek.is-streaming .ea-pet-svg-wrap {',
      '  animation: ea-pet-nod 0.9s ease-in-out infinite;',
      '}',
      '.ea-pet-peek.is-happy .ea-pet-svg-wrap {',
      '  animation: ea-pet-bounce 0.55s ease;',
      '}',
      '.ea-pet-peek.is-error .ea-pet-svg-wrap {',
      '  transform: rotate(-4deg) translateY(2px);',
      '}',
      '@keyframes ea-pet-tilt {',
      '  0%, 100% { transform: rotate(0deg) translateY(0); }',
      '  50% { transform: rotate(-3deg) translateY(-1px); }',
      '}',
      '@keyframes ea-pet-nod {',
      '  0%, 100% { transform: translateY(0); }',
      '  50% { transform: translateY(-2px); }',
      '}',
      '@keyframes ea-pet-bounce {',
      '  0% { transform: translateY(0) scale(1); }',
      '  40% { transform: translateY(-5px) scale(1.04); }',
      '  100% { transform: translateY(0) scale(1); }',
      '}',
      '.ea-pet-bubble {',
      '  display: none;',
      '  margin-bottom: 12px;',
      '  padding: 4px 9px;',
      '  border-radius: 999px;',
      '  background: #111827;',
      '  color: #f8fafc;',
      '  border: 1px solid rgba(255, 255, 255, 0.14);',
      '  font-size: 11px;',
      '  line-height: 1.3;',
      '  white-space: nowrap;',
      '  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.24);',
      '}',
      '.ea-pet-bubble.visible {',
      '  display: inline-block;',
      '}',
      '.ea-pet-corner {',
      '  position: fixed;',
      '  right: 18px;',
      '  bottom: 18px;',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '  width: 44px;',
      '  height: 44px;',
      '  padding: 0;',
      '  border: 1px solid #d4d4d8;',
      '  border-radius: 12px;',
      '  background: #f4f4f5;',
      '  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.12);',
      '  cursor: pointer;',
      '  opacity: 0.9;',
      '  transition: opacity 0.18s ease, transform 0.18s ease;',
      '  user-select: none;',
      '}',
      '.ea-pet-corner:hover {',
      '  opacity: 1;',
      '  transform: translateY(-2px);',
      '}',
      '.ea-card {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: flex;',
      '  flex-direction: column;',
      '  width: 100%;',
      '  background: #ffffff;',
      '  color: #1e293b;',
      '  border: 1px solid #e2e8f0;',
      '  border-radius: 12px;',
      '  box-shadow: 0 14px 40px rgba(15, 23, 42, 0.18), 0 2px 8px rgba(15, 23, 42, 0.08);',
      '  overflow: hidden;',
      '  font-size: 14px;',
      '}',
      '.ea-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 10px 12px;',
      '  background: #f8fafc;',
      '  border-bottom: 1px solid #e2e8f0;',
      '  cursor: move;',
      '  user-select: none;',
      '}',
      '.ea-title-wrap {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  min-width: 0;',
      '}',
      '.ea-title {',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  color: #0f172a;',
      '  white-space: nowrap;',
      '}',
      '.ea-status {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '  background: #eff6ff;',
      '  color: #2563eb;',
      '  font-size: 11px;',
      '  font-weight: 500;',
      '  white-space: nowrap;',
      '}',
      '.ea-status.is-done {',
      '  background: #ecfdf5;',
      '  color: #059669;',
      '}',
      '.ea-status.is-error {',
      '  background: #fef2f2;',
      '  color: #dc2626;',
      '}',
      '.ea-spinner {',
      '  width: 11px;',
      '  height: 11px;',
      '  border: 2px solid rgba(37, 99, 235, 0.25);',
      '  border-top-color: #2563eb;',
      '  border-radius: 50%;',
      '  animation: ea-spin 0.75s linear infinite;',
      '}',
      '@keyframes ea-spin {',
      '  to { transform: rotate(360deg); }',
      '}',
      '.ea-actions {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  flex-shrink: 0;',
      '}',
      '.ea-btn {',
      '  border: 1px solid transparent;',
      '  background: transparent;',
      '  color: #475569;',
      '  font-size: 12px;',
      '  line-height: 1;',
      '  padding: 5px 8px;',
      '  border-radius: 6px;',
      '  cursor: pointer;',
      '  font-family: inherit;',
      '  transition: background-color 0.15s ease, color 0.15s ease;',
      '}',
      '.ea-btn:hover:not(:disabled) {',
      '  background: #e2e8f0;',
      '  color: #0f172a;',
      '}',
      '.ea-btn:disabled {',
      '  opacity: 0.45;',
      '  cursor: not-allowed;',
      '}',
      '.ea-btn-close {',
      '  font-size: 16px;',
      '  padding: 3px 7px;',
      '}',
      '.ea-body {',
      '  padding: 12px 14px;',
      '  max-height: 400px;',
      '  overflow-y: auto;',
      '  background: #ffffff;',
      '}',
      '.ea-result {',
      '  margin: 0;',
      '  color: #1e293b;',
      '  font-size: 14px;',
      '  line-height: 1.65;',
      '  word-break: break-word;',
      '  user-select: text;',
      '}',
      '.ea-md-p {',
      '  margin: 0 0 8px;',
      '}',
      '.ea-md-p:last-child {',
      '  margin-bottom: 0;',
      '}',
      '.ea-md-h1, .ea-md-h2, .ea-md-h3, .ea-md-h4 {',
      '  margin: 10px 0 6px;',
      '  font-weight: 600;',
      '  color: #0f172a;',
      '  line-height: 1.4;',
      '}',
      '.ea-md-h1:first-child, .ea-md-h2:first-child, .ea-md-h3:first-child, .ea-md-h4:first-child {',
      '  margin-top: 0;',
      '}',
      '.ea-md-h1 { font-size: 16px; }',
      '.ea-md-h2 { font-size: 15px; }',
      '.ea-md-h3 { font-size: 14px; }',
      '.ea-md-h4 { font-size: 13.5px; }',
      '.ea-md-strong {',
      '  font-weight: 600;',
      '  color: #0f172a;',
      '}',
      '.ea-md-em {',
      '  font-style: italic;',
      '}',
      '.ea-md-del {',
      '  text-decoration: line-through;',
      '  color: #64748b;',
      '}',
      '.ea-md-ul, .ea-md-ol {',
      '  margin: 4px 0 8px;',
      '  padding-left: 20px;',
      '}',
      '.ea-md-ul:last-child, .ea-md-ol:last-child {',
      '  margin-bottom: 0;',
      '}',
      '.ea-md-li {',
      '  margin: 3px 0;',
      '}',
      '.ea-md-quote {',
      '  margin: 6px 0 8px;',
      '  padding: 4px 10px;',
      '  border-left: 3px solid #cbd5e1;',
      '  background: #f8fafc;',
      '  color: #475569;',
      '  border-radius: 0 6px 6px 0;',
      '}',
      '.ea-md-quote:last-child {',
      '  margin-bottom: 0;',
      '}',
      '.ea-md-hr {',
      '  border: none;',
      '  border-top: 1px solid #e2e8f0;',
      '  margin: 10px 0;',
      '}',
      '.ea-md-code {',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;',
      '  font-size: 12.5px;',
      '  background: #f1f5f9;',
      '  color: #0f172a;',
      '  border: 1px solid #e2e8f0;',
      '  border-radius: 4px;',
      '  padding: 1px 5px;',
      '}',
      '.ea-md-pre {',
      '  margin: 6px 0 8px;',
      '  border-radius: 8px;',
      '  background: #1e293b;',
      '  color: #f8fafc;',
      '  overflow: hidden;',
      '}',
      '.ea-md-pre:last-child {',
      '  margin-bottom: 0;',
      '}',
      '.ea-md-code-lang {',
      '  padding: 4px 10px;',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;',
      '  font-size: 11px;',
      '  color: #94a3b8;',
      '  background: #0f172a;',
      '  border-bottom: 1px solid #334155;',
      '}',
      '.ea-md-codeblock {',
      '  margin: 0;',
      '  padding: 10px 12px;',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;',
      '  font-size: 12.5px;',
      '  line-height: 1.55;',
      '  overflow-x: auto;',
      '  white-space: pre;',
      '}',
      '.ea-md-link {',
      '  color: #2563eb;',
      '  text-decoration: none;',
      '}',
      '.ea-md-link:hover {',
      '  text-decoration: underline;',
      '}',
      '.ea-error-box {',
      '  display: none;',
      '  margin-top: 8px;',
      '  padding: 10px 12px;',
      '  border-radius: 8px;',
      '  background: #fef2f2;',
      '  border: 1px solid #fecaca;',
      '  color: #b91c1c;',
      '  font-size: 13px;',
      '  line-height: 1.5;',
      '  white-space: pre-wrap;',
      '  word-break: break-word;',
      '  user-select: text;',
      '}',
      '.ea-error-actions {',
      '  margin-top: 10px;',
      '}',
      '.ea-primary-btn {',
      '  border: none;',
      '  border-radius: 6px;',
      '  padding: 6px 12px;',
      '  background: #2563eb;',
      '  color: #ffffff;',
      '  font-size: 12px;',
      '  font-weight: 500;',
      '  cursor: pointer;',
      '  font-family: inherit;',
      '}',
      '.ea-primary-btn:hover {',
      '  background: #1d4ed8;',
      '}'
    ].join('\n');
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

  function getStageInfoForTotal(total) {
    if (Shared && typeof Shared.getPetStageInfo === 'function') {
      return Shared.getPetStageInfo(total);
    }
    if (total >= 10000) return { stage: 4, id: 'veteran', name: '资深伙伴', nextMin: 10000, isMax: true };
    if (total >= 3000) return { stage: 3, id: 'adult', name: '成年期', nextMin: 10000, isMax: false };
    if (total >= 1000) return { stage: 2, id: 'young', name: '成长期', nextMin: 3000, isMax: false };
    return { stage: 1, id: 'baby', name: '幼年期', nextMin: 1000, isMax: false };
  }

  function buildPixelSvg(grid, pixelSize) {
    var rows = grid ? grid.length : 0;
    var cols = rows && grid[0] ? grid[0].length : 16;
    var palette = Shared && Shared.PET_PALETTE ? Shared.PET_PALETTE : {};
    var svg = createSvgEl('svg', {
      viewBox: '0 0 ' + cols + ' ' + rows,
      width: String(cols * pixelSize),
      height: String(rows * pixelSize),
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
    return svg;
  }

  function buildPeekCatSvg(mood, stageId, speciesId) {
    if (Shared && typeof Shared.getPetPixelGrid === 'function') {
      return buildPixelSvg(Shared.getPetPixelGrid(mood, stageId, true, speciesId), 4);
    }
    return createSvgEl('svg', { width: '64', height: '52', 'aria-hidden': 'true' });
  }

  function buildCornerCatSvg(stageId, speciesId) {
    if (Shared && typeof Shared.getPetPixelGrid === 'function') {
      return buildPixelSvg(Shared.getPetPixelGrid('sleeping', stageId, false, speciesId), 2);
    }
    return createSvgEl('svg', { width: '32', height: '22', 'aria-hidden': 'true' });
  }

  function showPetBubble(text) {
    if (!peekBubbleEl) {
      return;
    }
    peekBubbleEl.textContent = text;
    peekBubbleEl.classList.add('visible');
    if (bubbleTimer) {
      clearTimeout(bubbleTimer);
    }
    bubbleTimer = setTimeout(function () {
      if (peekBubbleEl) {
        peekBubbleEl.classList.remove('visible');
      }
    }, 1600);
  }

  function syncPetAppearance() {
    var stageInfo = getStageInfoForTotal(petTotalFed);
    if (peekPetEl && peekCatWrapEl) {
      if (!isPetActive()) {
        peekPetEl.style.display = 'none';
      } else {
        peekPetEl.style.display = 'flex';
        peekPetEl.classList.remove('is-idle', 'is-thinking', 'is-streaming', 'is-happy', 'is-error');
        peekPetEl.classList.add('is-' + currentPetMood);
        clearElement(peekCatWrapEl);
        peekCatWrapEl.appendChild(buildPeekCatSvg(currentPetMood, stageInfo.id, petSpecies));
      }
    }
    if (cornerCatWrapEl) {
      clearElement(cornerCatWrapEl);
      cornerCatWrapEl.appendChild(buildCornerCatSvg(stageInfo.id, petSpecies));
    }
  }

  function setPetMood(mood) {
    currentPetMood = mood || 'idle';
    syncPetAppearance();
  }

  function isCardOpen() {
    return Boolean(cardShellEl && cardShellEl.style.display === 'flex');
  }

  function syncCornerVisibility() {
    if (!cornerPetEl) {
      return;
    }
    if (isPetActive() && petMode === 'corner' && !isCardOpen()) {
      cornerPetEl.style.display = 'flex';
    } else {
      cornerPetEl.style.display = 'none';
    }
  }

  function ensureUI() {
    if (shadow) {
      return;
    }

    var existing = document.getElementById(ROOT_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    hostEl = document.createElement('div');
    hostEl.id = ROOT_ID;
    shadow = hostEl.attachShadow({ mode: 'open' });

    var styleEl = document.createElement('style');
    styleEl.textContent = getStylesText();
    shadow.appendChild(styleEl);

    // Trigger button
    triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.className = 'ea-trigger';
    var dotEl = document.createElement('span');
    dotEl.className = 'ea-trigger-dot';
    var labelEl = document.createElement('span');
    labelEl.textContent = '搞懂它';
    triggerBtn.appendChild(dotEl);
    triggerBtn.appendChild(labelEl);
    triggerBtn.addEventListener('mousedown', function (e) {
      e.stopPropagation();
    });
    triggerBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var text = currentText;
      var x = lastClickCoords.x;
      var y = lastClickCoords.y;
      hideTrigger();
      if (text) {
        openCardAndExplain(text, x, y);
      }
    });
    shadow.appendChild(triggerBtn);

    // Floating result card shell + peeking cat + card
    cardShellEl = document.createElement('div');
    cardShellEl.className = 'ea-card-shell';

    peekPetEl = document.createElement('div');
    peekPetEl.className = 'ea-pet-peek is-idle';
    peekPetEl.title = '点击摸摸黑猫（可在设置中切换显示方式）';
    peekCatWrapEl = document.createElement('div');
    peekCatWrapEl.className = 'ea-pet-svg-wrap';
    peekBubbleEl = document.createElement('div');
    peekBubbleEl.className = 'ea-pet-bubble';
    peekPetEl.appendChild(peekCatWrapEl);
    peekPetEl.appendChild(peekBubbleEl);
    peekPetEl.addEventListener('click', function (e) {
      e.stopPropagation();
      var info = getStageInfoForTotal(petTotalFed);
      if (currentPetMood === 'thinking' || currentPetMood === 'streaming') {
        showPetBubble(petName + ' · 思考中...');
      } else if (currentPetMood === 'error') {
        showPetBubble(petName + ' · 连接异常');
      } else if (info.isMax) {
        showPetBubble(petName + ' · ' + info.name + ' · ' + petTotalFed + ' 词');
      } else {
        showPetBubble(petName + ' · ' + info.name + ' · ' + petTotalFed + ' / ' + info.nextMin + ' 词');
      }
    });

    cardEl = document.createElement('div');
    cardEl.className = 'ea-card';
    cardEl.setAttribute('role', 'dialog');
    cardEl.setAttribute('aria-label', '搞懂一切结果卡片');

    // Header
    headerEl = document.createElement('div');
    headerEl.className = 'ea-header';

    var titleWrap = document.createElement('div');
    titleWrap.className = 'ea-title-wrap';
    var titleEl = document.createElement('span');
    titleEl.className = 'ea-title';
    titleEl.textContent = '搞懂一切';

    var statusBadge = document.createElement('span');
    statusBadge.className = 'ea-status';
    spinnerEl = document.createElement('span');
    spinnerEl.className = 'ea-spinner';
    statusTextEl = document.createElement('span');
    statusTextEl.textContent = '思考中...';
    statusBadge.appendChild(spinnerEl);
    statusBadge.appendChild(statusTextEl);

    titleWrap.appendChild(titleEl);
    titleWrap.appendChild(statusBadge);

    var actionsEl = document.createElement('div');
    actionsEl.className = 'ea-actions';

    copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'ea-btn';
    copyBtn.textContent = '复制';
    copyBtn.title = '复制当前结果';
    copyBtn.disabled = true;
    copyBtn.addEventListener('click', handleCopy);

    retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'ea-btn';
    retryBtn.textContent = '重试';
    retryBtn.title = '重新请求解释';
    retryBtn.addEventListener('click', function () {
      if (currentText) {
        startExplainRequest(currentText);
      }
    });

    settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'ea-btn';
    settingsBtn.textContent = '设置';
    settingsBtn.title = '打开 API 设置';
    settingsBtn.addEventListener('click', openSettingsPage);

    closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ea-btn ea-btn-close';
    closeBtn.textContent = '×';
    closeBtn.title = '关闭 (Esc)';
    closeBtn.addEventListener('click', closeCard);

    actionsEl.appendChild(copyBtn);
    actionsEl.appendChild(retryBtn);
    actionsEl.appendChild(settingsBtn);
    actionsEl.appendChild(closeBtn);

    headerEl.appendChild(titleWrap);
    headerEl.appendChild(actionsEl);

    // Dragging support on header (excluding action buttons)
    headerEl.addEventListener('mousedown', function (e) {
      if (e.button !== 0) {
        return;
      }
      if (actionsEl.contains(e.target)) {
        return;
      }
      var rect = cardShellEl.getBoundingClientRect();
      dragState.dragging = true;
      dragState.startX = e.clientX;
      dragState.startY = e.clientY;
      dragState.origLeft = rect.left;
      dragState.origTop = rect.top;
      e.preventDefault();
    });

    // Body
    bodyEl = document.createElement('div');
    bodyEl.className = 'ea-body';

    resultTextEl = document.createElement('div');
    resultTextEl.className = 'ea-result';

    errorBoxEl = document.createElement('div');
    errorBoxEl.className = 'ea-error-box';

    errorMsgEl = document.createElement('div');
    errorBoxEl.appendChild(errorMsgEl);

    var errorActionsEl = document.createElement('div');
    errorActionsEl.className = 'ea-error-actions';
    errorSettingsBtn = document.createElement('button');
    errorSettingsBtn.type = 'button';
    errorSettingsBtn.className = 'ea-primary-btn';
    errorSettingsBtn.textContent = '打开 API 设置';
    errorSettingsBtn.style.display = 'none';
    errorSettingsBtn.addEventListener('click', openSettingsPage);
    errorActionsEl.appendChild(errorSettingsBtn);
    errorBoxEl.appendChild(errorActionsEl);

    bodyEl.appendChild(resultTextEl);
    bodyEl.appendChild(errorBoxEl);

    cardEl.appendChild(headerEl);
    cardEl.appendChild(bodyEl);
    cardShellEl.appendChild(peekPetEl);
    cardShellEl.appendChild(cardEl);
    shadow.appendChild(cardShellEl);

    // Optional quiet corner cat button
    cornerPetEl = document.createElement('button');
    cornerPetEl.type = 'button';
    cornerPetEl.className = 'ea-pet-corner';
    cornerPetEl.title = '搞懂一切陪读小猫 · 点击打开设置与小窝';
    cornerCatWrapEl = document.createElement('div');
    cornerPetEl.appendChild(cornerCatWrapEl);
    cornerPetEl.addEventListener('mousedown', function (e) {
      e.stopPropagation();
    });
    cornerPetEl.addEventListener('click', function (e) {
      e.stopPropagation();
      openSettingsPage();
    });
    shadow.appendChild(cornerPetEl);

    syncPetAppearance();
    syncCornerVisibility();

    (document.documentElement || document.body).appendChild(hostEl);
  }

  function clamp(val, min, max) {
    if (max < min) {
      return min;
    }
    if (val < min) {
      return min;
    }
    if (val > max) {
      return max;
    }
    return val;
  }

  function showTrigger(x, y, text) {
    ensureUI();
    currentText = text;
    lastClickCoords = { x: x, y: y };
    triggerBtn.style.display = 'inline-flex';

    var rect = triggerBtn.getBoundingClientRect();
    var btnW = rect.width || 80;
    var btnH = rect.height || 32;
    var left = clamp(x + 8, 8, window.innerWidth - btnW - 8);
    var top = clamp(y + 12, 8, window.innerHeight - btnH - 8);

    triggerBtn.style.left = left + 'px';
    triggerBtn.style.top = top + 'px';
  }

  function hideTrigger() {
    if (triggerBtn) {
      triggerBtn.style.display = 'none';
    }
  }

  function setStatus(mode, text) {
    var badge = statusTextEl ? statusTextEl.parentNode : null;
    if (!badge) {
      return;
    }
    badge.classList.remove('is-done', 'is-error');
    if (mode === 'loading') {
      spinnerEl.style.display = 'inline-block';
    } else if (mode === 'done') {
      spinnerEl.style.display = 'none';
      badge.classList.add('is-done');
    } else if (mode === 'error') {
      spinnerEl.style.display = 'none';
      badge.classList.add('is-error');
    }
    statusTextEl.textContent = text;
  }

  function positionCard(x, y) {
    cardShellEl.style.display = 'flex';
    var rect = cardShellEl.getBoundingClientRect();
    var cardW = rect.width || 420;
    var cardH = rect.height || 220;
    var minTop = isPetActive() ? 52 : 12;
    var left = clamp(x, 12, window.innerWidth - cardW - 12);
    var top = clamp(y + 14, minTop, window.innerHeight - cardH - 12);
    cardShellEl.style.left = left + 'px';
    cardShellEl.style.top = top + 'px';
    syncCornerVisibility();
  }

  function openCardAndExplain(text, x, y) {
    ensureUI();
    currentText = text;
    positionCard(x, y);
    startExplainRequest(text);
  }

  function disconnectPort() {
    if (activePort) {
      try {
        activePort.disconnect();
      } catch (e) {
        // Ignore disconnect error
      }
      activePort = null;
    }
  }

  function clearElement(el) {
    if (!el) {
      return;
    }
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function buildInlineFromNodes(nodes) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!node) {
        continue;
      }
      if (node.type === 'text') {
        frag.appendChild(document.createTextNode(node.text));
      } else if (node.type === 'code') {
        var codeEl = document.createElement('code');
        codeEl.className = 'ea-md-code';
        codeEl.textContent = node.text;
        frag.appendChild(codeEl);
      } else if (node.type === 'strong') {
        var strongEl = document.createElement('strong');
        strongEl.className = 'ea-md-strong';
        if (Array.isArray(node.children)) {
          strongEl.appendChild(buildInlineFromNodes(node.children));
        } else {
          strongEl.textContent = node.text || '';
        }
        frag.appendChild(strongEl);
      } else if (node.type === 'em') {
        var emEl = document.createElement('em');
        emEl.className = 'ea-md-em';
        emEl.textContent = node.text;
        frag.appendChild(emEl);
      } else if (node.type === 'del') {
        var delEl = document.createElement('del');
        delEl.className = 'ea-md-del';
        delEl.textContent = node.text;
        frag.appendChild(delEl);
      } else if (node.type === 'link') {
        var aEl = document.createElement('a');
        aEl.className = 'ea-md-link';
        aEl.href = node.href;
        aEl.target = '_blank';
        aEl.rel = 'noopener noreferrer';
        aEl.textContent = node.text;
        frag.appendChild(aEl);
      }
    }
    return frag;
  }

  function buildInlineFragment(text) {
    if (!Shared || typeof Shared.parseMarkdownInline !== 'function') {
      return document.createTextNode(text || '');
    }
    return buildInlineFromNodes(Shared.parseMarkdownInline(text || '', 0));
  }

  function renderMarkdownToElement(container, markdown) {
    clearElement(container);
    if (!markdown) {
      return;
    }
    if (!Shared || typeof Shared.parseMarkdownBlocks !== 'function') {
      container.textContent = markdown;
      return;
    }
    var blocks = Shared.parseMarkdownBlocks(markdown);
    if (!blocks.length) {
      container.textContent = markdown;
      return;
    }

    var frag = document.createDocumentFragment();
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      if (block.type === 'paragraph') {
        var pEl = document.createElement('p');
        pEl.className = 'ea-md-p';
        for (var j = 0; j < block.lines.length; j++) {
          if (j > 0) {
            pEl.appendChild(document.createElement('br'));
          }
          pEl.appendChild(buildInlineFragment(block.lines[j]));
        }
        frag.appendChild(pEl);
      } else if (block.type === 'heading') {
        var lvl = Math.min(Math.max(block.level || 1, 1), 4);
        var hEl = document.createElement('h' + lvl);
        hEl.className = 'ea-md-h' + lvl;
        hEl.appendChild(buildInlineFragment(block.text));
        frag.appendChild(hEl);
      } else if (block.type === 'ul' || block.type === 'ol') {
        var listEl = document.createElement(block.type);
        listEl.className = block.type === 'ul' ? 'ea-md-ul' : 'ea-md-ol';
        for (var k = 0; k < block.items.length; k++) {
          var liEl = document.createElement('li');
          liEl.className = 'ea-md-li';
          liEl.appendChild(buildInlineFragment(block.items[k]));
          listEl.appendChild(liEl);
        }
        frag.appendChild(listEl);
      } else if (block.type === 'blockquote') {
        var qEl = document.createElement('blockquote');
        qEl.className = 'ea-md-quote';
        for (var q = 0; q < block.lines.length; q++) {
          if (q > 0) {
            qEl.appendChild(document.createElement('br'));
          }
          qEl.appendChild(buildInlineFragment(block.lines[q]));
        }
        frag.appendChild(qEl);
      } else if (block.type === 'hr') {
        var hrEl = document.createElement('hr');
        hrEl.className = 'ea-md-hr';
        frag.appendChild(hrEl);
      } else if (block.type === 'codeblock') {
        var wrapEl = document.createElement('div');
        wrapEl.className = 'ea-md-pre';
        if (block.lang) {
          var langEl = document.createElement('div');
          langEl.className = 'ea-md-code-lang';
          langEl.textContent = block.lang;
          wrapEl.appendChild(langEl);
        }
        var preEl = document.createElement('pre');
        preEl.className = 'ea-md-codeblock';
        var codeBlockEl = document.createElement('code');
        codeBlockEl.textContent = block.code;
        preEl.appendChild(codeBlockEl);
        wrapEl.appendChild(preEl);
        frag.appendChild(wrapEl);
      }
    }
    container.appendChild(frag);
  }

  function cancelScheduledRender() {
    if (renderTimer === null) {
      return;
    }
    if (renderUseRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(renderTimer);
    } else {
      clearTimeout(renderTimer);
    }
    renderTimer = null;
    renderUseRaf = false;
  }

  function renderResultNow() {
    if (!resultTextEl || !bodyEl) {
      return;
    }
    var nearBottom =
      bodyEl.scrollHeight - bodyEl.scrollTop - bodyEl.clientHeight < 40;
    renderMarkdownToElement(resultTextEl, currentResult);
    if (nearBottom) {
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }
  }

  function scheduleRenderResult() {
    if (renderTimer !== null) {
      return;
    }
    if (typeof requestAnimationFrame === 'function') {
      renderUseRaf = true;
      renderTimer = requestAnimationFrame(function () {
        renderTimer = null;
        renderUseRaf = false;
        renderResultNow();
      });
      return;
    }
    renderUseRaf = false;
    renderTimer = setTimeout(function () {
      renderTimer = null;
      renderResultNow();
    }, 16);
  }

  function closeCard() {
    cancelScheduledRender();
    disconnectPort();
    isStreaming = false;
    if (peekBubbleEl) {
      peekBubbleEl.classList.remove('visible');
    }
    if (cardShellEl) {
      cardShellEl.style.display = 'none';
    }
    syncCornerVisibility();
  }

  function showError(message, showSettingsAction) {
    isStreaming = false;
    hasTerminalState = true;
    setStatus('error', '出错');
    setPetMood('error');
    errorMsgEl.textContent = message;
    errorSettingsBtn.style.display = showSettingsAction ? 'inline-block' : 'none';
    errorBoxEl.style.display = 'block';
    retryBtn.disabled = false;
  }

  function shouldGuideToSettings(msg) {
    if (!msg) {
      return false;
    }
    if (
      msg.code === 'UNCONFIGURED' ||
      msg.code === 'INVALID_URL' ||
      msg.code === 'MISSING_MODEL'
    ) {
      return true;
    }
    if (msg.status === 401 || msg.status === 403 || msg.status === 404) {
      return true;
    }
    return false;
  }

  function startExplainRequest(text) {
    cancelScheduledRender();
    disconnectPort();
    currentResult = '';
    hasTerminalState = false;
    isStreaming = true;
    clearElement(resultTextEl);
    errorBoxEl.style.display = 'none';
    errorMsgEl.textContent = '';
    errorSettingsBtn.style.display = 'none';
    copyBtn.disabled = true;
    copyBtn.textContent = '复制';
    setStatus('loading', '思考中...');
    setPetMood('thinking');

    var port;
    try {
      port = chrome.runtime.connect({ name: 'explain-stream' });
    } catch (err) {
      showError('扩展上下文已失效，请刷新当前页面后再试。', false);
      return;
    }

    activePort = port;

    port.onMessage.addListener(function (msg) {
      if (activePort !== port || !msg) {
        return;
      }
      if (msg.type === 'chunk' && typeof msg.content === 'string') {
        if (currentResult === '') {
          setStatus('loading', '生成中...');
          setPetMood('streaming');
        }
        currentResult += msg.content;
        copyBtn.disabled = !currentResult;
        scheduleRenderResult();
        return;
      }
      if (msg.type === 'done') {
        cancelScheduledRender();
        renderResultNow();
        isStreaming = false;
        hasTerminalState = true;
        setStatus('done', '已完成');
        setPetMood('happy');
        copyBtn.disabled = !currentResult;
        disconnectPort();
        return;
      }
      if (msg.type === 'error') {
        cancelScheduledRender();
        if (currentResult) {
          renderResultNow();
        }
        showError(
          msg.message || '请求失败，请检查配置或重试。',
          shouldGuideToSettings(msg)
        );
        disconnectPort();
      }
    });

    port.onDisconnect.addListener(function () {
      if (activePort !== port) {
        return;
      }
      activePort = null;
      if (isStreaming && !hasTerminalState) {
        showError('后台连接已断开，请点击「重试」或刷新页面后再试。', false);
      }
    });

    try {
      port.postMessage({
        action: 'explain',
        text: text
      });
    } catch (err) {
      disconnectPort();
      showError('扩展上下文已失效，请刷新当前页面后再试。', false);
    }
  }

  function openSettingsPage() {
    try {
      chrome.runtime.sendMessage({ action: 'openSettings' });
    } catch (err) {
      showError('无法打开设置页：扩展已更新，请刷新当前页面后再试。', false);
    }
  }

  function handleCopy() {
    if (!currentResult) {
      return;
    }
    var markCopied = function () {
      copyBtn.textContent = '已复制';
      if (copyTimer) {
        clearTimeout(copyTimer);
      }
      copyTimer = setTimeout(function () {
        copyBtn.textContent = '复制';
      }, 1500);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(currentResult).then(markCopied).catch(function () {
        fallbackCopy(currentResult, markCopied);
      });
      return;
    }
    fallbackCopy(currentResult, markCopied);
  }

  function fallbackCopy(text, onSuccess) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      if (document.execCommand('copy')) {
        onSuccess();
      }
    } catch (e) {
      // Ignore copy fallback error
    }
    if (textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }

  function isEditableTarget(target) {
    var node = target && target.nodeType === 3 ? target.parentNode : target;
    while (node && node.nodeType === 1) {
      var tag = (node.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable === true) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function isEventInsideUI(event) {
    if (!hostEl) {
      return false;
    }
    if (typeof event.composedPath === 'function') {
      var path = event.composedPath();
      for (var i = 0; i < path.length; i++) {
        if (path[i] === hostEl) {
          return true;
        }
      }
    }
    return event.target === hostEl;
  }

  window.addEventListener('mousemove', function (e) {
    if (!dragState.dragging || !cardShellEl) {
      return;
    }
    var rect = cardShellEl.getBoundingClientRect();
    var minTop = isPetActive() ? 48 : 8;
    var nextLeft = clamp(
      dragState.origLeft + (e.clientX - dragState.startX),
      8,
      window.innerWidth - rect.width - 8
    );
    var nextTop = clamp(
      dragState.origTop + (e.clientY - dragState.startY),
      minTop,
      window.innerHeight - rect.height - 8
    );
    cardShellEl.style.left = nextLeft + 'px';
    cardShellEl.style.top = nextTop + 'px';
  });

  window.addEventListener('mouseup', function (e) {
    if (dragState.dragging) {
      dragState.dragging = false;
      return;
    }

    if (e.button !== 0 || isEventInsideUI(e)) {
      return;
    }

    var dx = Math.abs(e.clientX - mouseDownState.x);
    var dy = Math.abs(e.clientY - mouseDownState.y);
    if (mouseDownState.closedCard && e.detail === 1 && dx < 5 && dy < 5) {
      mouseDownState.closedCard = false;
      return;
    }
    mouseDownState.closedCard = false;

    var clientX = e.clientX;
    var clientY = e.clientY;
    var target = e.target;
    if (mouseUpTimer) {
      clearTimeout(mouseUpTimer);
    }
    mouseUpTimer = setTimeout(function () {
      var sel = window.getSelection();
      var selectedText = sel ? sel.toString().trim() : '';
      if (!selectedText) {
        hideTrigger();
        return;
      }
      if (triggerMode === 'direct') {
        if (!isEditableTarget(target)) {
          hideTrigger();
          openCardAndExplain(selectedText, clientX, clientY);
        }
        return;
      }
      showTrigger(clientX, clientY, selectedText);
    }, 10);
  });

  window.addEventListener('mousedown', function (e) {
    if (isEventInsideUI(e)) {
      return;
    }
    mouseDownState.x = e.clientX;
    mouseDownState.y = e.clientY;
    mouseDownState.closedCard = isCardOpen();
    hideTrigger();
    if (mouseDownState.closedCard) {
      closeCard();
    }
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      hideTrigger();
      if (isCardOpen()) {
        closeCard();
      }
    }
  });
})();
