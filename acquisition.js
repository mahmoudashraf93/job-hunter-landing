// Public pages only. Use the page at the time of the action, including client-side navigation.
// The referrer is classified in memory. Never forward it, form values, or URL parameters.
(() => {
  const appId = '6645735955';
  const campaigns = new Map(Object.entries({
    "/": "lanlanding",
    "/tools/resume-keyword-checker": "seo-resume-keyword-checker",
    "/tools": "seo-tools",
    "/tools/free-resume-maker": "seo-free-resume-maker",
    "/tools/free-cover-letter-generator": "seo-free-cover-letter-generator",
    "/guides": "seo-guides",
    "/guides/autofill-job-applications-iphone": "seo-autofill-job-applications-iphone",
    "/guides/job-application-autofill-vs-auto-apply": "seo-job-application-autofill-vs-auto-ap",
    "/guides/attach-resume-from-iphone-safari": "seo-attach-resume-from-iphone-safari",
    "/guides/ten-minute-job-application-workflow": "seo-ten-minute-job-application-workflow",
    "/guides/ats-friendly-resume-checklist": "seo-ats-friendly-resume-checklist",
    "/guides/tailor-resume-to-job-description-iphone": "seo-tailor-resume-to-job-description-ip",
    "/guides/ai-cover-letter-generator-review-checklist": "seo-ai-cover-letter-generator-review-ch",
    "/guides/career-change-cover-letter-structure": "seo-career-change-cover-letter-structur",
    "/guides/find-top-remote-jobs-iphone": "seo-find-top-remote-jobs-iphone",
    "/guides/highest-hiring-companies-job-search": "seo-highest-hiring-companies-job-search"
  }));
  function channel() {
    if (!document.referrer) return 'direct';
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname) return 'internal';
    if (/^(?:www\.)?google\.(?:[a-z]{2,3}\.)?[a-z]{2,3}$/.test(host)) return 'google';
    if (/(^|\.)(chatgpt\.com|chat\.openai\.com)$/.test(host)) return 'chatgpt';
    if (/(^|\.)(perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host)) return 'otherai';
    if (/(^|\.)reddit\.com$/.test(host)) return 'reddit';
    return 'other';
  }
  function handle(event) {
    const link = event.target.closest?.('a[href]');
    const token = campaigns.get(location.pathname.replace(/\/$/, '') || '/');
    if (!link || !token || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    const dest = new URL(link.href);
    let kind;
    if (dest.origin === 'https://apps.apple.com' && dest.pathname.endsWith('/id' + appId)) {
      const existing = dest.searchParams.get('ct');
      if (existing && existing !== 'lanlanding' && !existing.startsWith('seo-')) return;
      dest.searchParams.set('pt', '120006398');
      dest.searchParams.set('ct', token);
      dest.searchParams.set('mt', '8');
      if (link.href !== dest.href) link.href = dest.href;
      kind = 'store';
    } else if (dest.origin === location.origin && link.hasAttribute('download') && /\.(pdf|xlsx|docx|csv)$/i.test(dest.pathname)) {
      kind = 'file';
    } else return;
    if (event.type !== 'click' && !(event.type === 'auxclick' && event.button === 1)) return;
    if (event.defaultPrevented || !event.isTrusted) return;
    // A failed count must never interfere with navigation.
    void fetch('/api/visit/' + kind + '/' + token + '/' + channel(), {
      method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'origin'
    }).catch(() => {});
  }
  for (const name of ['pointerdown','contextmenu','click','auxclick']) {
    document.addEventListener(name, handle, { capture: true, passive: true });
  }
})();
