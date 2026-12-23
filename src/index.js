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
  <title>IP · Solleam</title>
  <meta name="description" content="Minimalist exit IP, ASN, geolocation, and Cloudflare edge node checker." />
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
        <button class="pill-btn" id="theme-btn" type="button">◐</button>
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
    Powered by <a href="https://solleam.com">Solleam</a> · Running on Cloudflare Edge
  </footer>

  <script>
    const I18N = {
      zh: { exitIp: "当前出口 IP", copy: "复制 IP", copied: "已复制", asn: "ASN 编号", isp: "网络运营商", country: "国家 / 地区", region: "省 / 州", city: "城市", timezone: "时区", colo: "Cloudflare 节点", http: "HTTP 协议", tls: "TLS 版本", coords: "经纬度", cli: "终端快捷查询：" },
      en: { exitIp: "Current Exit IP", copy: "Copy IP", copied: "Copied", asn: "ASN", isp: "ISP / Organization", country: "Country", region: "Region", city: "City", timezone: "Timezone", colo: "Cloudflare Edge", http: "HTTP Protocol", tls: "TLS Version", coords: "Coordinates", cli: "CLI quick check: " }
    };
    let lang = localStorage.getItem("solleam-lang") || (navigator.language.startsWith("zh") ? "zh" : "en");
    let theme = localStorage.getItem("solleam-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const $ = id => document.getElementById(id);

    const applyTheme = () => { document.documentElement.dataset.theme = theme; $("theme-btn").textContent = theme === "dark" ? "☀" : "☾"; };
    const applyLang = () => {
      $("lang-btn").textContent = lang === "zh" ? "EN" : "中";
      document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = I18N[lang][el.dataset.i18n]; });
    };
    $("theme-btn").onclick = () => { theme = theme === "dark" ? "light" : "dark"; localStorage.setItem("solleam-theme", theme); applyTheme(); };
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
