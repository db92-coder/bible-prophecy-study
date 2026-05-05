(function () {
  const NAV_LINKS = [
    { href: 'index.html',              label: 'Home' },
    { href: 'scripture-explorer.html', label: 'Scripture Explorer' },
    { href: 'genealogy.html',          label: 'Genealogy Tree' },
    { href: 'connections.html',        label: 'Connections' },
    { href: 'timeline.html',           label: 'Timeline' },
    { href: 'ai-guide.html',           label: 'AI Guide' },
  ];

  function currentPage() {
    const p = window.location.pathname.split('/').pop() || 'index.html';
    return p === '' ? 'index.html' : p;
  }

  function buildNav() {
    const page = currentPage();
    const linksHtml = NAV_LINKS.map(l => {
      const active = (page === l.href || (page === '' && l.href === 'index.html')) ? ' active' : '';
      return `<a href="${l.href}" class="${active.trim()}">${l.label}</a>`;
    }).join('');

    const nav = document.createElement('nav');
    nav.id = 'site-nav';
    nav.innerHTML = `
      <a class="nav-brand" href="index.html">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M9 1 L9 17 M1 9 L17 9" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="9" cy="9" r="3" fill="#c0392b"/>
        </svg>
        <span>Scarlet</span> Thread
      </a>
      <div class="nav-links" id="nav-links-inner">${linksHtml}</div>
      <button id="nav-hamburger" aria-label="Toggle menu" aria-expanded="false">&#9776;</button>
    `;
    document.body.insertBefore(nav, document.body.firstChild);

    document.getElementById('nav-hamburger').addEventListener('click', function () {
      const inner = document.getElementById('nav-links-inner');
      const open = inner.classList.toggle('open');
      this.setAttribute('aria-expanded', String(open));
    });

    document.querySelectorAll('#nav-links-inner a').forEach(a => {
      a.addEventListener('click', () => {
        document.getElementById('nav-links-inner').classList.remove('open');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildNav);
  } else {
    buildNav();
  }

  /* ── API Key Banner ─────────────────────────────────────────── */
  function checkApiKey() {
    if (typeof window.CLAUDE_API_KEY !== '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' && window.CLAUDE_API_KEY) return;
    const banner = document.createElement('div');
    banner.id = 'api-key-banner';
    banner.innerHTML = `
      <span>&#9888;&#65039; Add your Anthropic API key to enable AI features — get one free at
        <a href="https://console.anthropic.com" target="_blank" rel="noopener">console.anthropic.com</a>.
        Set <code>window.CLAUDE_API_KEY = "sk-ant-..."</code> in the browser console.
      </span>
      <button onclick="this.parentElement.remove()" title="Dismiss">&times;</button>
    `;
    const nav = document.getElementById('site-nav');
    if (nav && nav.nextSibling) {
      nav.parentNode.insertBefore(banner, nav.nextSibling);
    } else {
      document.body.appendChild(banner);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkApiKey);
  } else {
    checkApiKey();
  }

  /* ── Claude API Helper ──────────────────────────────────────── */
  window.callClaude = async function (messages, systemPrompt, maxTokens = 1000) {
    const key = window.CLAUDE_API_KEY;
    if (!key) throw new Error('No API key. Set window.CLAUDE_API_KEY first.');
    const body = {
      model: 'claude-sonnet-4-6',
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    };
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `API error ${res.status}`);
    }
    const data = await res.json();
    return data.content[0].text;
  };
})();
