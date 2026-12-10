if (typeof importScripts === 'function') {
  importScripts('shared.js');
}

(function () {
  'use strict';

  var Shared = typeof ExplainAllShared !== 'undefined'
    ? ExplainAllShared
    : (typeof require === 'function' ? require('./shared.js') : null);

  var MAX_INPUT_CHARS = 6000;
  var TEST_TIMEOUT_MS = 15000;
  var MODELS_TIMEOUT_MS = 12000;
  var happyResetTimer = null;

  function loadSettings() {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
        resolve(Shared.mergeSettings({}));
        return;
      }
      var keys = [
        'baseUrl',
        'apiKey',
        'model',
        'systemPrompt',
        'timeoutSec',
        'petMode',
        'petPersonality'
      ];
      chrome.storage.local.get(keys, function (items) {
        resolve(Shared.mergeSettings(items || {}));
      });
    });
  }

  function recordPetFeed() {
    return new Promise(function (resolve) {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
        resolve({ adopted: false, stageInfo: Shared.getPetStageInfo(0) });
        return;
      }
      chrome.storage.local.get(['petStats'], function (items) {
        var todayKey = Shared.getTodayKey();
        var stats = Shared.normalizePetStats(items && items.petStats, todayKey);
        if (!stats.adopted) {
          resolve({ adopted: false, stageInfo: Shared.getPetStageInfo(0) });
          return;
        }
        var nextStats = {
          adopted: true,
          species: stats.species,
          name: stats.name,
          adoptedDate: stats.adoptedDate,
          totalFed: stats.totalFed + 1,
          todayFed: stats.todayFed + 1,
          todayDate: todayKey
        };
        if (typeof chrome.storage.local.set !== 'function') {
          resolve({ adopted: true, stageInfo: Shared.getPetStageInfo(nextStats.totalFed) });
          return;
        }
        chrome.storage.local.set({ petStats: nextStats }, function () {
          resolve({ adopted: true, stageInfo: Shared.getPetStageInfo(nextStats.totalFed) });
        });
      });
    });
  }

  function drawRoundedRectCtx(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderPetIconImageData(size, mood, stageId, speciesId) {
    var canvas = new OffscreenCanvas(size, size);
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    var s = size / 16;

    // Clean handheld-screen tile background so dark pixel pet stands out on light & dark toolbars
    drawRoundedRectCtx(ctx, 0.5 * s, 0.5 * s, 15 * s, 15 * s, 3 * s);
    ctx.fillStyle = '#F4F4F5';
    ctx.fill();
    ctx.strokeStyle = '#D4D4D8';
    ctx.lineWidth = Math.max(1, 0.8 * s);
    ctx.stroke();

    var grid = Shared.getPetPixelGrid(mood, stageId, false, speciesId);
    var palette = Shared.PET_PALETTE || {};
    var offsetY = Math.floor((size - grid.length * s) / 2);

    for (var r = 0; r < grid.length; r++) {
      var row = grid[r];
      for (var c = 0; c < row.length; c++) {
        var ch = row.charAt(c);
        if (ch === '.') {
          continue;
        }
        var color = palette[ch];
        if (!color) {
          continue;
        }
        ctx.fillStyle = color;
        ctx.fillRect(c * s, offsetY + r * s, s, s);
      }
    }

    return ctx.getImageData(0, 0, size, size);
  }

  function updateToolbarPetIcon(mood) {
    if (happyResetTimer !== null) {
      clearTimeout(happyResetTimer);
      happyResetTimer = null;
    }
    if (
      typeof chrome === 'undefined' ||
      !chrome.action ||
      typeof chrome.action.setIcon !== 'function' ||
      !chrome.storage ||
      !chrome.storage.local
    ) {
      return;
    }

    chrome.storage.local.get(['petMode', 'petStats'], function (items) {
      var data = items || {};
      var petMode = (data.petMode === 'corner' || data.petMode === 'off') ? data.petMode : 'peek';
      var stats = Shared.normalizePetStats(data.petStats, Shared.getTodayKey());
      if (petMode === 'off' || !stats.adopted) {
        try {
          chrome.action.setIcon({
            path: {
              16: 'icons/icon16.png',
              32: 'icons/icon32.png',
              48: 'icons/icon48.png',
              128: 'icons/icon128.png'
            }
          });
        } catch (e) {
          // Ignore icon reset error
        }
        return;
      }

      if (typeof OffscreenCanvas !== 'function') {
        return;
      }

      try {
        var stageInfo = Shared.getPetStageInfo(stats.totalFed);
        var activeMood = mood || 'idle';
        var img16 = renderPetIconImageData(16, activeMood, stageInfo.id, stats.species);
        var img32 = renderPetIconImageData(32, activeMood, stageInfo.id, stats.species);
        chrome.action.setIcon({
          imageData: {
            16: img16,
            32: img32
          }
        });
        if (activeMood === 'happy') {
          happyResetTimer = setTimeout(function () {
            happyResetTimer = null;
            updateToolbarPetIcon('idle');
          }, 3000);
        }
      } catch (e) {
        // Ignore OffscreenCanvas / setIcon errors
      }
    });
  }

  function buildHeaders(apiKey) {
    var headers = {
      'Content-Type': 'application/json'
    };
    if (apiKey) {
      headers['Authorization'] = 'Bearer ' + apiKey;
    }
    return headers;
  }

  function extractJsonReply(data) {
    if (!data || typeof data !== 'object') {
      return '';
    }
    var choice = data.choices && data.choices[0] ? data.choices[0] : null;
    if (!choice) {
      return '';
    }
    if (choice.message && typeof choice.message.content === 'string') {
      return choice.message.content;
    }
    if (choice.delta && typeof choice.delta.content === 'string') {
      return choice.delta.content;
    }
    if (typeof choice.text === 'string') {
      return choice.text;
    }
    return '';
  }

  function handleOpenSettings() {
    try {
      if (chrome.runtime && typeof chrome.runtime.openOptionsPage === 'function') {
        chrome.runtime.openOptionsPage(function () {
          if (chrome.runtime.lastError && chrome.tabs && chrome.tabs.create) {
            chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
          }
        });
        return;
      }
    } catch (e) {
      // Fallback below
    }
    if (chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
    }
  }

  function handleTestConnection(rawSettings, sendResponse) {
    var form = rawSettings && typeof rawSettings === 'object' ? rawSettings : {};
    var validation = Shared.validateSettings(form);
    if (!validation.ok) {
      sendResponse({ ok: false, error: validation.message });
      return;
    }

    var apiKey = typeof form.apiKey === 'string' ? form.apiKey.trim() : '';
    var model = typeof form.model === 'string' ? form.model.trim() : '';
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timedOut = false;
    var startTime = Date.now();
    var timerId = setTimeout(function () {
      timedOut = true;
      if (controller) {
        controller.abort();
      }
    }, TEST_TIMEOUT_MS);

    var fetchOptions = {
      method: 'POST',
      headers: buildHeaders(apiKey),
      body: JSON.stringify({
        model: model,
        stream: false,
        max_tokens: 16,
        messages: [
          { role: 'user', content: '请回复OK' }
        ]
      })
    };
    if (controller) {
      fetchOptions.signal = controller.signal;
    }

    fetch(validation.endpoint, fetchOptions)
      .then(function (response) {
        if (!response.ok) {
          return response.text().then(function (bodyText) {
            throw {
              isHandled: true,
              message: Shared.formatHttpError(response.status, bodyText)
            };
          });
        }
        return response.text().then(function (text) {
          var latencyMs = Date.now() - startTime;
          var reply = '';
          try {
            var json = JSON.parse(text);
            if (json && json.error) {
              var errMsg = typeof json.error.message === 'string'
                ? json.error.message
                : JSON.stringify(json.error);
              throw { isHandled: true, message: '接口返回错误：' + errMsg };
            }
            reply = extractJsonReply(json).trim();
          } catch (parseErr) {
            if (parseErr && parseErr.isHandled) {
              throw parseErr;
            }
            // If endpoint returned SSE even when stream:false was sent, try SSE parsing
            var sse = Shared.parseSseLines(text + '\n');
            for (var i = 0; i < sse.events.length; i++) {
              if (sse.events[i].error) {
                throw { isHandled: true, message: '接口返回错误：' + sse.events[i].error };
              }
              if (sse.events[i].content) {
                reply += sse.events[i].content;
              }
            }
            reply = reply.trim();
          }
          sendResponse({
            ok: true,
            latencyMs: latencyMs,
            reply: reply || '连接成功'
          });
        });
      })
      .catch(function (err) {
        if (err && err.isHandled) {
          sendResponse({ ok: false, error: err.message });
          return;
        }
        if (timedOut) {
          sendResponse({ ok: false, error: '连接测试超时（超过 15 秒未响应），请检查地址或网络。' });
          return;
        }
        var detail = err && err.message ? err.message : '请检查 Base URL 与网络连接';
        sendResponse({ ok: false, error: '连接失败：' + detail });
      })
      .then(function () {
        clearTimeout(timerId);
      });
  }

  function handleFetchModels(rawSettings, sendResponse) {
    var form = rawSettings && typeof rawSettings === 'object' ? rawSettings : {};
    var baseUrl = typeof form.baseUrl === 'string' ? form.baseUrl.trim() : '';
    var apiKey = typeof form.apiKey === 'string' ? form.apiKey.trim() : '';

    var modelsUrl = Shared.buildModelsUrl(baseUrl);
    if (!baseUrl || !modelsUrl) {
      sendResponse({
        ok: false,
        code: 'INVALID_URL',
        error: 'Base URL 格式无效，无法获取模型列表。'
      });
      return;
    }

    if (!Shared.isLocalUrl(modelsUrl) && !apiKey) {
      sendResponse({
        ok: false,
        code: 'UNCONFIGURED',
        error: '请先填写 API Key，再自动获取模型列表。'
      });
      return;
    }

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timedOut = false;
    var timerId = setTimeout(function () {
      timedOut = true;
      if (controller) {
        controller.abort();
      }
    }, MODELS_TIMEOUT_MS);

    var headers = {
      'Accept': 'application/json'
    };
    if (apiKey) {
      headers['Authorization'] = 'Bearer ' + apiKey;
    }

    var fetchOptions = {
      method: 'GET',
      headers: headers
    };
    if (controller) {
      fetchOptions.signal = controller.signal;
    }

    fetch(modelsUrl, fetchOptions)
      .then(function (response) {
        if (!response.ok) {
          return response.text().then(function (bodyText) {
            throw {
              isHandled: true,
              code: 'HTTP_ERROR',
              message: Shared.formatHttpError(response.status, bodyText)
            };
          });
        }
        return response.text().then(function (text) {
          var json;
          try {
            json = JSON.parse(text);
          } catch (parseErr) {
            throw {
              isHandled: true,
              code: 'PARSE_ERROR',
              message: '模型列表接口未返回有效 JSON，请手动输入模型名称。'
            };
          }
          if (json && json.error) {
            var errMsg = typeof json.error.message === 'string'
              ? json.error.message
              : JSON.stringify(json.error);
            throw {
              isHandled: true,
              code: 'API_ERROR',
              message: '获取模型列表失败：' + errMsg
            };
          }
          var models = Shared.parseModelsResponse(json);
          if (!models.length) {
            sendResponse({
              ok: false,
              code: 'EMPTY_MODELS',
              error: '接口未返回可用模型列表，请手动输入模型名称。'
            });
            return;
          }
          sendResponse({
            ok: true,
            models: models,
            endpoint: modelsUrl
          });
        });
      })
      .catch(function (err) {
        if (err && err.isHandled) {
          sendResponse({ ok: false, code: err.code || 'ERROR', error: err.message });
          return;
        }
        if (timedOut) {
          sendResponse({
            ok: false,
            code: 'TIMEOUT',
            error: '获取模型列表超时（超过 12 秒未响应），请稍后重试或手动输入。'
          });
          return;
        }
        var detail = err && err.message ? err.message : '请检查 Base URL 与网络连接';
        sendResponse({
          ok: false,
          code: 'NETWORK_ERROR',
          error: '获取模型列表失败：' + detail
        });
      })
      .then(function () {
        clearTimeout(timerId);
      });
  }

  function runExplainStream(textInput, safePost, registerController, isCancelled) {
    var rawText = typeof textInput === 'string' ? textInput.trim() : '';
    if (!rawText) {
      safePost({
        type: 'error',
        code: 'EMPTY_INPUT',
        message: '未检测到有效的选中文本，请重新划选后再试。'
      });
      return Promise.resolve();
    }

    var truncated = false;
    if (rawText.length > MAX_INPUT_CHARS) {
      rawText = rawText.slice(0, MAX_INPUT_CHARS) + '\n\n[注：原文过长，已截取前 ' + MAX_INPUT_CHARS + ' 字]';
      truncated = true;
    }

    return loadSettings().then(function (settings) {
      if (isCancelled && isCancelled()) {
        return;
      }

      var validation = Shared.validateSettings(settings);
      if (!validation.ok) {
        safePost({
          type: 'error',
          code: validation.code,
          message: validation.message
        });
        return;
      }

      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      registerController(controller);

      var timedOut = false;
      var timeoutMs = settings.timeoutSec * 1000;
      var timerId = null;

      function clearTimer() {
        if (timerId !== null) {
          clearTimeout(timerId);
          timerId = null;
        }
      }

      function resetTimer() {
        clearTimer();
        timerId = setTimeout(function () {
          timedOut = true;
          if (controller) {
            controller.abort();
          }
        }, timeoutMs);
      }

      resetTimer();

      var userContent = truncated
        ? rawText
        : rawText;

      var effectiveSystemPrompt = Shared.buildEffectiveSystemPrompt(
        settings.systemPrompt,
        settings.petPersonality
      );

      var fetchOptions = {
        method: 'POST',
        headers: buildHeaders(settings.apiKey),
        body: JSON.stringify({
          model: settings.model,
          stream: true,
          messages: [
            { role: 'system', content: effectiveSystemPrompt },
            { role: 'user', content: userContent }
          ]
        })
      };
      if (controller) {
        fetchOptions.signal = controller.signal;
      }

      updateToolbarPetIcon('thinking');

      function finishSuccess() {
        safePost({ type: 'done' });
        recordPetFeed().then(function (res) {
          if (res && res.adopted) {
            updateToolbarPetIcon('happy');
          }
        });
      }

      return fetch(validation.endpoint, fetchOptions)
        .then(function (response) {
          resetTimer();
          if (!response.ok) {
            updateToolbarPetIcon('idle');
            return response.text().then(function (bodyText) {
              safePost({
                type: 'error',
                code: 'HTTP_ERROR',
                status: response.status,
                message: Shared.formatHttpError(response.status, bodyText)
              });
            });
          }

          var contentType = '';
          if (response.headers && typeof response.headers.get === 'function') {
            contentType = response.headers.get('content-type') || '';
          }

          if (
            contentType.toLowerCase().indexOf('application/json') !== -1 ||
            !response.body ||
            typeof response.body.getReader !== 'function'
          ) {
            return response.json().then(function (data) {
              if (data && data.error) {
                updateToolbarPetIcon('idle');
                var errMsg = typeof data.error.message === 'string'
                  ? data.error.message
                  : JSON.stringify(data.error);
                safePost({
                  type: 'error',
                  code: 'API_ERROR',
                  message: '接口返回错误：' + errMsg
                });
                return;
              }
              var content = extractJsonReply(data);
              if (!content) {
                updateToolbarPetIcon('idle');
                safePost({
                  type: 'error',
                  code: 'EMPTY_RESPONSE',
                  message: '接口返回了空内容，请检查模型配置或重试。'
                });
                return;
              }
              safePost({ type: 'chunk', content: content });
              finishSuccess();
            });
          }

          var reader = response.body.getReader();
          var decoder = new TextDecoder('utf-8');
          var buffer = '';
          var hasContent = false;
          var doneSent = false;
          var errorSent = false;

          function processEvents(events) {
            for (var i = 0; i < events.length; i++) {
              var ev = events[i];
              if (ev.error) {
                errorSent = true;
                updateToolbarPetIcon('idle');
                safePost({
                  type: 'error',
                  code: 'API_ERROR',
                  message: '流式返回错误：' + ev.error
                });
                return true;
              }
              if (ev.done) {
                if (!doneSent && !errorSent) {
                  if (hasContent) {
                    doneSent = true;
                    finishSuccess();
                  } else {
                    errorSent = true;
                    updateToolbarPetIcon('idle');
                    safePost({
                      type: 'error',
                      code: 'EMPTY_RESPONSE',
                      message: '接口返回了空内容，请检查模型配置或重试。'
                    });
                  }
                }
                return true;
              }
              if (ev.content) {
                hasContent = true;
                safePost({ type: 'chunk', content: ev.content });
              }
            }
            return false;
          }

          function pump() {
            return reader.read().then(function (result) {
              resetTimer();
              if (result.done) {
                buffer += decoder.decode();
                if (buffer) {
                  var tail = Shared.parseSseLines(buffer + '\n');
                  processEvents(tail.events);
                }
                if (!doneSent && !errorSent) {
                  if (hasContent) {
                    doneSent = true;
                    finishSuccess();
                  } else {
                    errorSent = true;
                    updateToolbarPetIcon('idle');
                    safePost({
                      type: 'error',
                      code: 'EMPTY_RESPONSE',
                      message: '接口返回了空内容，请检查模型配置或重试。'
                    });
                  }
                }
                return;
              }

              buffer += decoder.decode(result.value, { stream: true });
              var parsed = Shared.parseSseLines(buffer);
              buffer = parsed.remainder;
              var finished = processEvents(parsed.events);
              if (finished) {
                try {
                  reader.cancel();
                } catch (e) {
                  // Ignore cancel errors
                }
                return;
              }
              return pump();
            });
          }

          return pump();
        })
        .catch(function (err) {
          updateToolbarPetIcon('idle');
          if (err && err.name === 'AbortError' && !timedOut) {
            return;
          }
          if (timedOut) {
            safePost({
              type: 'error',
              code: 'TIMEOUT',
              message: '请求超时（超过 ' + settings.timeoutSec + ' 秒未收到响应），请稍后重试或调大超时时间。'
            });
            return;
          }
          var detail = err && err.message ? err.message : '请检查 Base URL、网络连接或接口权限配置。';
          safePost({
            type: 'error',
            code: 'NETWORK_ERROR',
            message: '网络请求失败：' + detail
          });
        })
        .then(function () {
          clearTimer();
          registerController(null);
        });
    });
  }

  if (typeof chrome !== 'undefined' && chrome.runtime) {
    if (chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
        if (!request || typeof request !== 'object') {
          return false;
        }
        if (request.action === 'openSettings') {
          handleOpenSettings();
          return false;
        }
        if (request.action === 'testConnection') {
          handleTestConnection(request.settings, sendResponse);
          return true;
        }
        if (request.action === 'fetchModels') {
          handleFetchModels(request.settings, sendResponse);
          return true;
        }
        return false;
      });
    }

    if (chrome.runtime.onInstalled) {
      chrome.runtime.onInstalled.addListener(function () {
        updateToolbarPetIcon('idle');
      });
    }

    if (chrome.runtime.onStartup) {
      chrome.runtime.onStartup.addListener(function () {
        updateToolbarPetIcon('idle');
      });
    }

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(function (changes, areaName) {
        if (areaName === 'local' && changes && (changes.petMode || changes.petStats)) {
          updateToolbarPetIcon('idle');
        }
      });
    }

    if (chrome.runtime.onConnect) {
      chrome.runtime.onConnect.addListener(function (port) {
        if (!port || port.name !== 'explain-stream') {
          return;
        }

        var activeController = null;
        var disconnected = false;
        var requestSeq = 0;

        function safePostFor(seq) {
          return function (payload) {
            if (disconnected || seq !== requestSeq) {
              return;
            }
            try {
              port.postMessage(payload);
            } catch (e) {
              disconnected = true;
            }
          };
        }

        port.onDisconnect.addListener(function () {
          disconnected = true;
          requestSeq += 1;
          if (activeController) {
            try {
              activeController.abort();
            } catch (e) {
              // Ignore abort errors
            }
            activeController = null;
          }
        });

        port.onMessage.addListener(function (msg) {
          if (!msg || msg.action !== 'explain') {
            return;
          }
          requestSeq += 1;
          var currentSeq = requestSeq;
          if (activeController) {
            try {
              activeController.abort();
            } catch (e) {
              // Ignore abort errors
            }
            activeController = null;
          }
          runExplainStream(
            msg.text,
            safePostFor(currentSeq),
            function (ctrl) {
              if ((disconnected || currentSeq !== requestSeq) && ctrl) {
                try {
                  ctrl.abort();
                } catch (e) {
                  // Ignore
                }
                return;
              }
              if (currentSeq === requestSeq) {
                activeController = ctrl;
              }
            },
            function () {
              return disconnected || currentSeq !== requestSeq;
            }
          );
        });
      });
    }
  }
})();
