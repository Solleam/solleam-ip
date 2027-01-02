function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildInfo(request) {
  const cf = request.cf || {};
  const headers = request.headers;
  const ip =
    headers.get("cf-connecting-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "Unknown";

  return {
    ip,
    asn: cf.asn ? `AS${cf.asn}` : "-",
    asOrganization: cf.asOrganization || "-",
    country: cf.country || "-",
    region: cf.region || "-",
    city: cf.city || "-",
    postalCode: cf.postalCode || "-",
    timezone: cf.timezone || "-",
    colo: cf.colo || "-",
    httpProtocol: cf.httpProtocol || "-",
    tlsVersion: cf.tlsVersion || "-",
    tlsCipher: cf.tlsCipher || "-",
    latitude: cf.latitude || "-",
    longitude: cf.longitude || "-",
    userAgent: headers.get("user-agent") || "-",
  };
}

function renderHtml(info) {
  const location = [info.country, info.region, info.city]
    .filter((v) => v && v !== "-")
    .join(" · ");

  const rows = [
    ["asn", info.asn],
    ["isp", info.asOrganization],
    ["country", info.country],
    ["region", info.region],
    ["city", info.city],
    ["timezone", info.timezone],
    ["colo", info.colo],
    ["http", info.httpProtocol],
    ["tls", info.tlsVersion],
    ["coords", info.latitude !== "-" ? `${info.latitude}, ${info.longitude}` : "-"],
  ];

  const cardsHtml = rows
    .map(
      ([key, value]) => `
      <div class="item">
        <span class="label" data-i18n="${key}"></span>
        <span class="value">${escapeHtml(value)}</span>
      </div>`
    )
    .join("");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>IP · Solleam — IP 地址与边缘网络自测 | Exit IP, ASN &amp; Edge Checker</title>
  <meta name="description" content="零广告秒开查询出口 IP、ASN、运营商、地理位置、时区、Cloudflare 边缘节点、HTTP/TLS 协议，支持 curl 与 JSON API。Fast minimalist exit IP &amp; ASN lookup on Cloudflare Edge." />
  <meta name="keywords" content="IP查询, 出口IP, ASN查询, 节点检测, Cloudflare节点, what is my ip, ip lookup, asn checker, curl ip, edge diagnostics" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://ip.solleam.com/" />
  <link rel="alternate" hreflang="zh-CN" href="https://ip.solleam.com/" />
  <link rel="alternate" hreflang="en" href="https://ip.solleam.com/" />
  <link rel="alternate" hreflang="x-default" href="https://ip.solleam.com/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Solleam IP" />
  <meta property="og:title" content="IP 与网络自测 | Edge IP &amp; ASN Checker — Solleam" />
  <meta property="og:description" content="Zero-ad exit IP, ASN, ISP, geolocation, Cloudflare Colo, HTTP/TLS checker with curl &amp; JSON endpoints." />
  <meta property="og:url" content="https://ip.solleam.com/" />
  <meta property="og:image" content="https://solleam.com/og/ip-og.png" />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:locale:alternate" content="en_US" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="IP 与网络自测 | Edge IP &amp; ASN Checker" />
  <meta name="twitter:description" content="Instant IP, ASN, geolocation, and Cloudflare edge lookup — web, curl &amp; JSON." />
  <meta name="twitter:image" content="https://solleam.com/og/ip-og.png" />
  <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebApplication","name":"Solleam IP — IP 与边缘网络自测","url":"https://ip.solleam.com/","description":"Instant zero-ad exit IP, ASN, ISP, geolocation, Cloudflare edge colo, and HTTP/TLS inspector with CLI and JSON endpoints.","inLanguage":["zh-CN","en"],"isAccessibleForFree":true,"applicationCategory":"UtilitiesApplication","operatingSystem":"Web Browser","author":{"@type":"Person","name":"Solleam","url":"https://solleam.com"}},{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"如何用命令行查询 IP 或 JSON？","acceptedAnswer":{"@type":"Answer","text":"在终端运行 curl ip.solleam.com 获取纯文本 IP，运行 curl ip.solleam.com/json 获取完整 ASN、地区、时区与节点信息。"}},{"@type":"Question","name":"Does ip.solleam.com support CLI and JSON API?", "acceptedAnswer":{"@type":"Answer","text":"Yes. Use curl ip.solleam.com for plain text IP or curl ip.solleam.com/json for full JSON metadata."}}]}]}</script>
  <meta name="color-scheme" content="light dark" />
  <style>
    :root {
      --bg: #fdfdfd; --surface: #ffffff; --surface-2: #f4f5f7;
      --fg: #1f2328; --muted: #656d76; --border: #e5e7eb;
      --accent: #006cac; --accent-soft: rgba(0, 108, 172, 0.10);
    }
    [data-theme="dark"] {
      --bg: #161b26; --surface: #1e2536; --surface-2: #252e44;
      --fg: #eaedf3; --muted: #9aa5b8; --border: #2e3852;
      --accent: #ff7b1c; --accent-soft: rgba(255, 123, 28, 0.14);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      background: var(--bg); color: var(--fg); line-height: 1.6; min-height: 100vh;
      display: flex; flex-direction: column;
    }
    .wrap { width: 100%; max-width: 780px; margin: 0 auto; padding: 20px 16px 48px; flex: 1; }
    header {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding-bottom: 16px; margin-bottom: 24px; border-bottom: 1px solid var(--border);
    }
    .hdr-left, .hdr-right { display: flex; align-items: center; gap: 8px; }
    .back {
      display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500;
      color: var(--muted); text-decoration: none; padding: 6px 12px; border-radius: 999px;
      border: 1px solid var(--border); transition: border-color .15s, color .15s;
    }
    .back:hover { color: var(--accent); border-color: var(--accent); }
    .brand { font-size: 15px; font-weight: 600; }
    .pill-btn {
      border: 1px solid var(--border); background: var(--surface); color: var(--fg);
      border-radius: 999px; padding: 5px 11px; font-size: 12px; font-weight: 500; cursor: pointer;
    }
    .pill-btn:hover { border-color: var(--accent); color: var(--accent); }
    .hero {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 16px; padding: 26px 24px; margin-bottom: 18px;
    }
    .hero-label {
      font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--muted); margin-bottom: 8px;
    }
    .ip-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .ip {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: clamp(1.6rem, 4vw, 2.3rem); font-weight: 700;
      letter-spacing: -0.02em; word-break: break-all;
    }
    .copy-btn {
      appearance: none; border: 1px solid var(--border); background: var(--accent-soft);
      color: var(--accent); font-size: 13px; font-weight: 600;
      padding: 8px 14px; border-radius: 10px; cursor: pointer; transition: opacity .15s;
    }
    .copy-btn:hover { opacity: 0.85; }
    .meta-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .pill {
      font-size: 12px; padding: 4px 10px; border-radius: 999px;
      background: var(--accent-soft); color: var(--accent); font-weight: 500;
    }
    .grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px; margin-bottom: 18px;
    }
    .item {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px;
    }
    .label { font-size: 12px; color: var(--muted); }
    .value {
      font-size: 14px; font-weight: 600;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      word-break: break-word;
    }
    .cli {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 14px 16px; font-size: 13px; color: var(--muted);
    }
    .cli code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: var(--fg); background: var(--accent-soft); padding: 2px 6px; border-radius: 6px;
    }
    footer { text-align: center; font-size: 12px; color: var(--muted); padding: 16px; }
    footer a { color: var(--accent); text-decoration: none; }
  
    #lang-btn { display: inline-flex; align-items: center; justify-content: center; height: 32px; line-height: 1; font-weight: 600; }
    #theme-btn { display: inline-flex; align-items: center; justify-content: center; position: relative; width: 32px; height: 32px; padding: 0; line-height: 1; }
    #theme-btn svg { position: absolute; width: 16px; height: 16px; transition: transform .2s ease, opacity .2s ease; }
    #theme-btn .icon-moon { opacity: 1; transform: scale(1) rotate(0deg); }
    #theme-btn .icon-sun { opacity: 0; transform: scale(0) rotate(90deg); }
    #theme-btn[data-resolved="dark"] .icon-moon { opacity: 0; transform: scale(0) rotate(-90deg); }
    #theme-btn[data-resolved="dark"] .icon-sun { opacity: 1; transform: scale(1) rotate(0deg); }
    @media (prefers-reduced-motion: no-preference) {
      html[data-theme-transition] *,
      html[data-theme-transition] *::before,
      html[data-theme-transition] *::after {
        view-transition-name: none !important;
      }
      html[data-theme-transition]::view-transition-old(root),
      html[data-theme-transition]::view-transition-new(root) {
        animation: none;
        mix-blend-mode: normal;
      }
      html[data-theme-transition="to-light"]::view-transition-old(root) { z-index: 1; }
      html[data-theme-transition="to-light"]::view-transition-new(root) { z-index: 9999; }
      html[data-theme-transition="to-dark"]::view-transition-old(root) { z-index: 9999; }
      html[data-theme-transition="to-dark"]::view-transition-new(root) { z-index: 1; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="hdr-left">
        <a class="back" href="https://solleam.com/tools">← Solleam</a>
        <span class="brand">ip.solleam.com</span>
      </div>
      <div class="hdr-right">
        <button class="pill-btn" id="lang-btn" type="button">EN</button>
        <button class="pill-btn" id="theme-btn" type="button" aria-label="Toggle theme"><svg class="icon-moon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z"/></svg><svg class="icon-sun" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M14.828 14.828a4 4 0 1 0 -5.656 -5.656a4 4 0 0 0 5.656 5.656z"/><path d="M6.343 17.657l-1.414 1.414"/><path d="M6.343 6.343l-1.414 -1.414"/><path d="M17.657 6.343l1.414 -1.414"/><path d="M17.657 17.657l1.414 1.414"/><path d="M4 12h-2"/><path d="M12 4v-2"/><path d="M20 12h2"/><path d="M12 20v2"/></svg></button>
      </div>
    </header>

    <section class="hero">
      <div class="hero-label" data-i18n="exitIp">当前出口 IP</div>
      <div class="ip-row">
        <div class="ip" id="ip-text">${escapeHtml(info.ip)}</div>
        <button class="copy-btn" id="copy-btn" type="button" data-i18n="copy">复制 IP</button>
      </div>
      <div class="meta-pills">
        ${location ? `<span class="pill">${escapeHtml(location)}</span>` : ""}
        ${info.asn !== "-" ? `<span class="pill">${escapeHtml(info.asn)} · ${escapeHtml(info.asOrganization)}</span>` : ""}
        ${info.colo !== "-" ? `<span class="pill">CF ${escapeHtml(info.colo)}</span>` : ""}
      </div>
    </section>

    <section class="grid" aria-label="Network details">
      ${cardsHtml}
    </section>

    <section class="cli">
      <span data-i18n="cli">终端快捷查询：</span><code>curl ip.solleam.com</code> / <code>curl ip.solleam.com/json</code>
    </section>
  </div>

  <footer>
    <span data-i18n="footerPrefix">由 </span><a href="https://solleam.com">Solleam</a><span data-i18n="footerSuffix"> 制作</span>
    <p style="max-width:740px;margin:8px auto 0;font-size:12px;line-height:1.6;">Solleam IP 提供零广告、免登录的出口 IP、ASN、运营商、地理位置、时区与 Cloudflare 节点查询，支持浏览器与终端 curl/JSON 接口。Fast exit IP &amp; network diagnostics.</p>
  </footer>

  <script>
    const I18N = {
      zh: { exitIp: "当前出口 IP", copy: "复制 IP", copied: "已复制", asn: "ASN 编号", isp: "网络运营商", country: "国家 / 地区", region: "省 / 州", city: "城市", timezone: "时区", colo: "Cloudflare 节点", http: "HTTP 协议", tls: "TLS 版本", coords: "经纬度", cli: "终端快捷查询：", footerPrefix: "由 ", footerSuffix: " 制作" },
      en: { exitIp: "Current Exit IP", copy: "Copy IP", copied: "Copied", asn: "ASN", isp: "ISP / Organization", country: "Country", region: "Region", city: "City", timezone: "Timezone", colo: "Cloudflare Edge", http: "HTTP Protocol", tls: "TLS Version", coords: "Coordinates", cli: "CLI quick check: ", footerPrefix: "Made by ", footerSuffix: "" }
    };
    let lang = localStorage.getItem("solleam-lang") || (navigator.language.startsWith("zh") ? "zh" : "en");
    let theme = localStorage.getItem("solleam-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const $ = id => document.getElementById(id);

    const applyTheme = () => { document.documentElement.dataset.theme = theme; $("theme-btn").setAttribute("data-resolved", theme === "dark" ? "dark" : "light"); $("theme-btn").setAttribute("aria-label", theme === "dark" ? "light" : "dark"); };
    const applyLang = () => {
      $("lang-btn").textContent = lang === "zh" ? "EN" : "中";
      document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = I18N[lang][el.dataset.i18n]; });
    };
    
    let __vtId = 0, __vtAnim = null;
    const __cancelVt = () => { if (__vtAnim) { __vtAnim.cancel(); __vtAnim = null; } };
    const toggleThemeVT = (btn, goingLight, updateFn) => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const startVT = document.startViewTransition;
      if (reduced || typeof startVT !== "function") { __cancelVt(); updateFn(); return; }
      const root = document.documentElement;
      const id = ++__vtId;
      __cancelVt();
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const endR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.dataset.themeTransition = goingLight ? "to-light" : "to-dark";
      const vt = startVT.call(document, updateFn);
      vt.ready.then(() => {
        if (id !== __vtId) return;
        const cp = ["circle(0px at " + x + "px " + y + "px)", "circle(" + endR + "px at " + x + "px " + y + "px)"];
        __vtAnim = root.animate(
          { clipPath: goingLight ? cp : cp.slice().reverse() },
          { duration: 460, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards", pseudoElement: goingLight ? "::view-transition-new(root)" : "::view-transition-old(root)" }
        );
      }).catch(() => {});
      vt.finished.finally(() => {
        if (id === __vtId) { __cancelVt(); delete root.dataset.themeTransition; }
      });
    };
    $("theme-btn").onclick = () => { const next = theme === "dark" ? "light" : "dark"; toggleThemeVT($("theme-btn"), next === "light", () => { theme = next; localStorage.setItem("solleam-theme", theme); applyTheme(); }); };
    $("lang-btn").onclick = () => { lang = lang === "zh" ? "en" : "zh"; localStorage.setItem("solleam-lang", lang); applyLang(); };

    const ipText = $("ip-text")?.textContent?.trim() || "";
    $("copy-btn").onclick = async () => {
      try {
        await navigator.clipboard.writeText(ipText);
        $("copy-btn").textContent = I18N[lang].copied;
        setTimeout(() => { $("copy-btn").textContent = I18N[lang].copy; }, 1600);
      } catch {}
    };
    applyTheme(); applyLang();
  </script>
</body>
</html>`;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // SEO & GEO endpoints
    if (url.pathname === "/robots.txt") {
      return new Response(
        "User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: https://ip.solleam.com/sitemap.xml\n",
        { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } }
      );
    }
    if (url.pathname === "/sitemap.xml") {
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://ip.solleam.com/</loc><lastmod>2026-12-26</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`,
        { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } }
      );
    }
    if (url.pathname === "/llms.txt") {
      return new Response(
        `# Solleam IP (ip.solleam.com)\n\n> Zero-ad exit IP, ASN, ISP, geolocation, Cloudflare edge node, and HTTP/TLS diagnostic tool with CLI and JSON endpoints. 零广告出口 IP、ASN 与边缘网络自测工具。\n\n## Endpoints / 接口\n- Web UI: https://ip.solleam.com/\n- Plain text IP: https://ip.solleam.com/ip (or curl ip.solleam.com)\n- JSON metadata: https://ip.solleam.com/json (or curl ip.solleam.com/json)\n\n## Key Facts / 核心特性\n- Free, zero ads, zero tracking, bilingual ZH/EN UI, Light/Dark adaptive.\n- Powered by Cloudflare Workers edge request metadata.\n- Parent site: https://solleam.com/tools/\n`,
        { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } }
      );
    }

    const info = buildInfo(request);
    const ua = (request.headers.get("user-agent") || "").toLowerCase();
    const format = url.searchParams.get("format");

    if (
      url.pathname === "/json" ||
      format === "json" ||
      request.headers.get("accept")?.includes("application/json")
    ) {
      return new Response(JSON.stringify(info, null, 2) + "\n", {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });
    }

    if (
      url.pathname === "/ip" ||
      format === "text" ||
      ua.startsWith("curl/") ||
      ua.startsWith("wget/") ||
      ua.startsWith("httpie/")
    ) {
      return new Response(info.ip + "\n", {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }

    return new Response(renderHtml(info), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  },
};
