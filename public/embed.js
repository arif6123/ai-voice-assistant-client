(function () {
  if (typeof window === 'undefined' || window.__velotexaVoiceLoaded) return;
  window.__velotexaVoiceLoaded = true;

  var script =
    document.currentScript ||
    document.querySelector('script[src*="embed.js"][data-key]');
  if (!script) return;

  var publicKey = (script.getAttribute('data-key') || '').trim();
  if (!publicKey) {
    console.warn('[Velotexa Voice] Missing data-key attribute on embed.js');
    return;
  }

  var origin;
  try {
    origin = new URL(script.src, window.location.href).origin;
  } catch {
    origin = 'https://voice.velotexa.com';
  }

  var position =
    (script.getAttribute('data-position') || 'right').toLowerCase() === 'left'
      ? 'left'
      : 'right';
  var accent = script.getAttribute('data-color') || '#EA580C';
  var widgetUrl = origin + '/widget/' + encodeURIComponent(publicKey);

  var MIC_SVG =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>';
  var CLOSE_SVG =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  var open = false;
  var iframeMounted = false;

  var container = document.createElement('div');
  container.id = 'velotexa-voice-widget';
  container.style.cssText =
    'position:fixed;bottom:20px;' +
    position +
    ':20px;z-index:2147483000;font-family:system-ui,-apple-system,sans-serif;';

  var panel = document.createElement('div');

  var iframe = document.createElement('iframe');
  iframe.title = 'AI Voice Receptionist';
  iframe.allow = 'microphone; autoplay; clipboard-write';
  iframe.style.cssText = 'width:100%;height:100%;border:0;display:block;';

  var button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Open AI Voice Receptionist');
  button.style.cssText =
    'width:56px;height:56px;border-radius:9999px;border:none;background:' +
    accent +
    ';color:#ffffff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 12px 30px rgba(0,0,0,0.28);transition:transform 150ms ease;';
  button.innerHTML = MIC_SVG;

  function applyLayout() {
    var isMobile = window.innerWidth < 500;
    if (!open) {
      panel.style.display = 'none';
      button.style.display = 'flex';
      return;
    }

    if (isMobile) {
      panel.style.cssText =
        'display:block;position:fixed;top:0;left:0;right:0;bottom:0;width:100vw;height:100dvh;border-radius:0;border:none;overflow:hidden;background:#0c0907;z-index:2147483001;';
      button.style.display = 'none';
    } else {
      panel.style.cssText =
        'display:block;position:fixed;bottom:88px;' +
        position +
        ':20px;width:390px;height:min(620px,calc(100vh - 110px));border-radius:20px;overflow:hidden;border:1px solid rgba(255,240,225,0.14);background:#0c0907;box-shadow:0 24px 60px rgba(0,0,0,0.42);z-index:2147483001;';
      button.style.display = 'flex';
    }
  }

  function setOpen(next) {
    open = next;
    if (open && !iframeMounted) {
      iframe.src = widgetUrl;
      panel.appendChild(iframe);
      iframeMounted = true;
    }
    button.innerHTML = open ? CLOSE_SVG : MIC_SVG;
    button.setAttribute(
      'aria-label',
      open ? 'Close AI Voice Receptionist' : 'Open AI Voice Receptionist',
    );
    applyLayout();
  }

  button.addEventListener('click', function () {
    setOpen(!open);
  });

  window.addEventListener('resize', applyLayout);

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && open) setOpen(false);
  });

  window.addEventListener('message', function (e) {
    if (e.origin === origin && e.data && e.data.type === 'velotexa:close') {
      setOpen(false);
    }
  });

  applyLayout();
  container.appendChild(panel);
  container.appendChild(button);

  if (document.body) {
    document.body.appendChild(container);
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.appendChild(container);
    });
  }
})();
