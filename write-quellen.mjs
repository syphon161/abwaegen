import fs from 'fs';

const content = `---
import Base from "../layouts/Base.astro";
import data from "../data/sources.json";
import { getDomain } from "../lib/get-domain.mjs";
const getDomainFixed = (url) => {
  try { return new URL(url).hostname.replace(/^www\\./, ''); } catch { return url; }
};
const items = (data.items || []).filter((x) => x && x.url);
const okItems = items.filter((x) => x.ok);
const broken = items.filter((x) => !x.ok);
const types = [...new Set(okItems.map((x) => x.type || "Sonstige"))].sort((a,b)=>a.localeCompare(b,'de'));
const fmtDate = (d) => d || '';
const PAGE_SIZE = 30;
---
<Base title="Quellen - Abwägen" description="Durchsuchbare Quellenbibliothek: amtliche, parlamentarische, wissenschaftliche und Medienquellen mit Abrufdatum und Verwendung.">
  <section class="page-hero">
    <p class="kicker">Grundlage</p>
    <h1>Quellenbibliothek.<br>Durchsuchbar und geprüft.</h1>
    <p class="dek">Alle im Projekt verwendeten URLs werden automatisch gesammelt und mit kuratierten Primär- und Fachquellen ergänzt. Jede URL wird per HTTP geprüft. Nur als erreichbar bestätigte Quellen werden verlinkt.</p>
    <div class="page-meta">
      <span class="badge">Geprüft: {data.meta?.okCount ?? okItems.length}</span>
      <span class="badge warn">Kaputt: {data.meta?.brokenCount ?? broken.length}</span>
      {data.meta?.generatedAt ? <span class="badge">Stand: {data.meta.generatedAt}</span> : null}
    </div>
  </section>

  <section class="content">
    <div class="card source-toolbar">
      <div class="source-toolbar-row">
        <label class="source-search-label" for="source-search">Suche</label>
        <input id="source-search" class="source-search" type="search" placeholder="Name, Domain, Typ, Verwendung…" autocomplete="off" />
      </div>
      <div class="source-filters" aria-label="Filter">
        <button type="button" class="compare-chip is-active" data-source-filter="all" aria-pressed="true">Alle</button>
        {types.map((t) => <button type="button" class="compare-chip" data-source-filter={t} aria-pressed="false">{t}</button>)}
      </div>
      <p class="small muted" id="source-count" style="margin-top:10px;">{okItems.length} Quellen angezeigt</p>
    </div>

    <div class="source-table-wrap" tabindex="0" role="region" aria-label="Quellenliste">
      <table class="source-table" id="source-table">
        <thead>
          <tr>
            <th scope="col" style="width: 35%;">Name</th>
            <th scope="col" style="width: 20%;">Domain</th>
            <th scope="col" style="width: 20%;">Typ</th>
            <th scope="col" style="width: 15%;">Abrufdatum</th>
            <th scope="col" style="width: 10%;"></th>
          </tr>
        </thead>
        <tbody id="source-tbody">
          {okItems.map((s, idx) => (
            <tr class="source-row" data-type={s.type || "Sonstige"} data-search={(s.name+' '+getDomainFixed(s.url)+' '+(s.type||'')+' '+(s.about||'')+' '+(s.usedIn||[]).join(' ')).toLowerCase()} data-index={idx}>
              <td>
                <span class="source-name">{s.name || getDomainFixed(s.url)}</span>
                {s.about && <span class="source-about">{s.about}</span>}
              </td>
              <td><a class="source-domain" href={s.url} target="_blank" rel="noopener noreferrer">{getDomainFixed(s.url)}</a></td>
              <td><span class="badge">{s.type || "Sonstige"}</span></td>
              <td class="source-date">{fmtDate(s.checkedAt)}</td>
              <td><span class="source-used" title={s.usedIn && s.usedIn.length ? s.usedIn.join(", ") : (s.curated ? "Kuratierte Quellenbibliothek (noch nicht im Inhalt verlinkt)" : "keine Angabe") }}>{s.usedIn && s.usedIn.length ? s.usedIn.length + "×" : (s.curated ? "—" : "—")}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div class="source-more-wrap">
      <button type="button" id="source-show-more" class="btn" hidden>Mehr Quellen anzeigen</button>
    </div>
    <p id="source-search-empty" class="empty-state" hidden>Keine Quelle passt zur Suche.</p>
  </section>

    <section class="content">
    <div class="section-index"><span>Hinweis</span><span>Logos</span></div>
    <h2 class="section-heading">Partei-Logos</h2>
    <div class="notice">
      <p style="margin:0;">Partei-Logos sind Eigentum der jeweiligen Parteien/Markeninhaber und dienen auf Abwägen ausschließlich der Identifikation. Die verwendeten Dateien wurden aus rechtlich nachvollziehbaren Quellen (Wikimedia Commons bzw. offiziellen Partei-Quellen) lokal eingebunden; Quell-URL, Lizenz/Hinweis und Abrufdatum sind in <code>data/logos.json</code> dokumentiert. Wo kein sauberes Logo auffindbar war, bleibt ein neutrales Monogramm.</p>
    </div>
  </section>

<section class="content" id="nicht-verlinkt">
    <div class="section-index"><span>Qualität</span><span>Prüfung</span></div>
    <h2 class="section-heading">Kaputte oder nicht verlinkbare URLs</h2>
    <p class="section-lead">Diese URLs wurden beim letzten Prüflauf nicht mit HTTP 200 bestätigt. Sie werden hier nicht als normale Quellen verlinkt.</p>
    {broken.length === 0 ? (
      <div class="card"><p style="margin:0;">Keine kaputten URLs im letzten Prüflauf.</p></div>
    ) : (
      <div class="table-wrap" tabindex="0" role="region" aria-label="Kaputte Links">
        <table>
          <thead><tr><th scope="col" style="width: 40%;">Name</th><th scope="col" style="width: 20%;">Status</th><th scope="col" style="width: 40%;">URL (nicht verlinkt)</th></tr></thead>
          <tbody>
            {broken.map((b) => (
              <tr>
                <td>{b.name || "keine Angabe"}</td>
                <td>{b.httpStatus || b.error || "Fehler"}</td>
                <td><code style="word-break: break-all; font-size: 0.75rem;">{b.url}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    <p class="footer-note">Prüfskript: <code>node scripts/build-sources.mjs</code> (prüft Links, sammelt Daten-URLs, schreibt <code>src/data/sources.json</code> und <code>data/source-check-report.json</code>). Quellen aus der Blacklist werden nicht aufgenommen/verlinkt.</p>
  </section>

  <script>
    //<![CDATA[
    const search = document.getElementById('source-search');
    const tbody = document.getElementById('source-tbody');
    const rows = tbody ? Array.from(tbody.querySelectorAll('.source-row')) : [];
    const buttons = Array.from(document.querySelectorAll('[data-source-filter]'));
    const count = document.getElementById('source-count');
    const showMoreBtn = document.getElementById('source-show-more');
    let active = 'all';
    let visibleLimit = PAGE_SIZE;
    const PAGE_SIZE = 30;

    function apply() {
      const q = (search?.value || '').toLowerCase().trim();
      const filtering = active !== 'all' || q.length > 0;
      let matched = 0;
      let shown = 0;
      for (const row of rows) {
        const type = row.getAttribute('data-type') || '';
        const hay = row.getAttribute('data-search') || '';
        const matches = (active === 'all' || type === active) && (!q || hay.includes(q));
        if (matches) {
          matched++;
          const visible = filtering || matched <= visibleLimit;
          row.hidden = !visible;
          if (visible) shown++;
        } else {
          row.hidden = true;
        }
      }
      if (count) {
        count.textContent = filtering
          ? shown + ' von ' + rows.length + ' Quellen angezeigt'
          : shown + ' von ' + matched + ' Quellen angezeigt';
      }
      const emptyState = document.getElementById('source-search-empty');
      if (emptyState) emptyState.hidden = matched !== 0;
      if (showMoreBtn) {
        const remaining = filtering ? 0 : (matched - shown);
        showMoreBtn.hidden = remaining <= 0;
        showMoreBtn.textContent = 'Mehr Quellen anzeigen (' + remaining + ')';
      }
    }

    buttons.forEach((btn) => btn.addEventListener('click', () => {
      active = btn.getAttribute('data-source-filter') || 'all';
      buttons.forEach((b) => {
        const on = b.getAttribute('data-source-filter') === active;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      visibleLimit = PAGE_SIZE;
      apply();
    }));

    search?.addEventListener('input', () => {
      apply();
    });

    showMoreBtn?.addEventListener('click', () => {
      visibleLimit += PAGE_SIZE;
      apply();
    });

    apply();
    //]]>
  </script>

  <style is:global>
    .source-table-wrap { overflow-x: auto; margin-top: 16px; }
    .source-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
    .source-table thead th { text-align: left; padding: 10px 12px; border-bottom: 2px solid var(--color-border-strong); font-weight: 700; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); white-space: nowrap; }
    .source-table tbody td { padding: 10px 12px; border-bottom: 1px solid var(--color-border); vertical-align: top; }
    .source-table tbody tr { transition: background-color 0.1s ease; }
    .source-table tbody tr:hover { background: var(--color-bg-muted); }
    .source-table tbody tr[hidden] { display: none; }
    .source-name { display: block; font-weight: 600; color: var(--color-text); margin-bottom: 2px; }
    .source-about { display: block; font-size: 0.78rem; color: var(--color-text-soft); line-height: 1.4; max-width: 400px; }
    .source-domain { color: var(--color-primary); text-decoration: none; font-size: 0.85rem; word-break: break-all; }
    .source-domain:hover { text-decoration: underline; }
    .source-date { font-variant-numeric: tabular-nums; color: var(--color-text-soft); white-space: nowrap; }
    .source-used { font-size: 0.78rem; color: var(--color-text-muted); white-space: nowrap; }
    .source-more-wrap { display: flex; justify-content: center; margin-top: 20px; }
    @media (max-width: 900px) {
      .source-table thead th:nth-child(5), .source-table tbody td:nth-child(5) { display: none; }
    }
    @media (max-width: 700px) {
      .source-table thead th:nth-child(2), .source-table tbody td:nth-child(2) { display: none; }
    }
  </style>
</Base>`;

fs.writeFileSync('C:/Users/Syphon/Documents/Codex/2026-12-18/new-chat/politix/src/pages/quellen.astro', content, 'utf8');
console.log('File written');