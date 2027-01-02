import fs from 'fs';

const content = `---
import Base from "../layouts/Base.astro";
import profiles from "../data/source-profiles.json";

const sorted = [...profiles].sort((a,b) => b.score - a.score || b.uses - a.uses || a.domain.localeCompare(b.domain));
const below = sorted.filter((p) => p.score < 3.5);
const frequent = sorted.filter((p) => p.uses >= 5);
const fmt = (n) => Number(n).toFixed(1).replace('.', ',');
const PAGE_SIZE = 30;
---
<Base title="Quellenprofile & Check - Abwägen" description="Quellen-Check: Häufigkeit, Seriosität, Bewertung und Hinweise." active="" altDe="/quellen-profile/" altEn="/en/source-profiles/">
  <section class="page-hero">
    <p class="kicker">Quellen</p>
    <h1>Quellenprofile &amp; Check.</h1>
    <p class="dek">Welche Quellen wir wie oft nutzen, wie wir sie einordnen und welche Konsequenzen das hat.</p>
  </section>

  <section class="content">
    <div class="notice" style="max-width:920px;">
      <strong>Regel:</strong> Quellen mit Score unter <strong>3,5</strong> werden nicht als normaler Beleg verwendet. Ausnahme nur, wenn die konkrete Aussage durch andere belastbare Quellen gestützt ist - dann bleibt ein sichtbarer Warnhinweis an der Quelle.
    </div>

    <div class="grid-2" style="margin-top:22px;">
      <div class="card">
        <h2>Audit-Stand</h2>
        <ul class="list-clean">
          <li><strong>Geprüfte Quell-Domains (5+ Vorkommen):</strong> {frequent.length}</li>
          <li><strong>Quellen unter 3,5:</strong> {below.length}</li>
          <li><strong>Konsequenz:</strong> {below.length ? "Quellen unter 3,5 nur als Eigenpositions-Nachweis mit Warnhinweis; keine Faktenbelege." : "Keine Quelle unter 3,5 im normalen Belegbestand."}</li>
          <li><strong>Keine Boulevardquellen als Beleg:</strong> ja (z. B. Bild ausgeschlossen).</li>
        </ul>
      </div>
      <div class="card">
        <h2>Bewertung (1-5)</h2>
        <ul class="list-clean">
          <li><strong>5,0-4,5:</strong> amtlich/primär, sehr belastbar.</li>
          <li><strong>4,4-3,8:</strong> seriös, aber mit Einordnungsrahmen (Regierung/Partei/Institut).</li>
          <li><strong>3,5-3,8:</strong> nutzbar mit Vorsicht/Kontext.</li>
          <li><strong>&lt; 3,5:</strong> nicht als normaler Beleg; nur Ausnahme mit Stützung + Warnhinweis.</li>
        </ul>
        <p class="small muted" style="margin-top:10px;">Score bewertet die Eignung als Beleg im Abwägen-Kontext (Nachprüfbarkeit, Primärcharakter, Einordnungstransparenz). Eine Partei-Website kann für <em>Eigenpositionen</em> seriös sein, aber kein neutraler Faktenbeleg.</p>
      </div>
    </div>

    <div class="source-table-wrap" tabindex="0" role="region" aria-label="Quellenprofile" style="margin-top:22px;">
      <table class="source-table" id="profile-table">
        <thead>
          <tr>
            <th scope="col" style="width: 28%;">Name / Domain</th>
            <th scope="col" style="width: 18%;">Typ / Betreiber</th>
            <th scope="col" style="width: 10%;">Score</th>
            <th scope="col" style="width: 8%;">Verwend.</th>
            <th scope="col" style="width: 10%;">Status</th>
            <th scope="col" style="width: 26%;">Bewertung / Hinweis</th>
          </tr>
        </thead>
        <tbody id="profile-tbody">
          {sorted.map((p, idx) => (
            <tr class="profile-row" data-type={p.type || ""} data-search={(p.name+' '+p.domain+' '+(p.type||'')+' '+(p.operator||'')+' '+(p.reason||'')+' '+(p.limits||'')).toLowerCase()} data-index={idx}>
              <td>
                <div class="profile-name">
                  <strong>{p.name}</strong>
                  <span class="profile-domain">{p.domain}</span>
                </div>
              </td>
              <td>
                <span class="profile-type">{p.type}</span>
                <span class="profile-operator">{p.operator}</span>
              </td>
              <td><span class="{\`badge \${p.score < 3.5 ? 'warn' : 'ok'}\`}">Score {fmt(p.score)} / 5</span></td>
              <td><span class="profile-uses">{p.uses}×</span></td>
              <td><span class="badge">{p.status}</span></td>
              <td>
                <div class="profile-reason">{p.reason}</div>
                <div class="profile-limits">{p.limits}</div>
                {p.evidence && p.evidence.length > 0 && (
                  <div class="profile-evidence">
                    {p.evidence.map((u, i) => (
                      <a class="inline" href={u} target="_blank" rel="noopener noreferrer" style="font-size: 0.72rem;">{u.replace(/^https?:\\/\\//,'')}</a>
                    ))}
                  </div>
                )}
                {p.score < 3.5 && <span class="note-warn" style="font-size: 0.72rem;">Unter 3,5: keine normale Faktenbeleg-Nutzung.</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div class="source-more-wrap">
      <button type="button" id="profile-show-more" class="btn" hidden>Mehr Profile anzeigen</button>
    </div>
    <p id="profile-search-empty" class="empty-state" hidden>Kein Profil passt zur Suche.</p>
  </section>

  <section class="content" style="margin-top:18px;">
    <div class="notice" style="max-width:920px;">
      <strong>Quellenhinweis:</strong> Abwägen verlinkt und zitiert externe Quellen zur Information. Trotz sorgfältiger Auswahl und stichprobenweiser Prüfung können wir nicht jede externe Quelle jederzeit vollständig, unabhängig oder in jeder Einzelheit bestätigen. Verlinkte Inhalte können sich ändern; maßgeblich ist die jeweilige Originalquelle. Eine Verlinkung bedeutet keine Zustimmung zu allen Inhalten oder Darstellungen der verlinkten Seite.
      <p class="small muted" style="margin-top:10px;"><span class="badge ok">✓ geprüft</span> = im Abwägen-Prozess gesichtet und der Aussage zugeordnet. <span class="badge warn">Quellenbasiert</span> = auf Primärquelle gestützt, aber noch nicht abschließend redaktionell geprüft. Hinweise auf Fehler bitte über <a class="inline" href="/korrekturen/">Korrekturen</a>.</p>
    </div>
    <p class="footer-note">Profile für Quellen mit 5+ Vorkommen im aktuellen Datenbestand. Vollständige Linkliste: <a href="/quellen/">Quellen</a>. Ausgeschlossene Quellen: <a href="/quellen-blacklist/">Quellen-Blacklist</a>.</p>
  </section>

  <script>
    //<![CDATA[
    const search = document.createElement('input');
    search.type = 'search';
    search.id = 'profile-search';
    search.className = 'source-search';
    search.placeholder = 'Name, Domain, Typ, Betreiber, Bewertung…';
    search.autocomplete = 'off';
    search.style.cssText = 'min-height: 48px; padding: 10px 14px; border: 1px solid var(--color-border-strong); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-text); font: inherit; width: 100%; max-width: 480px; margin-bottom: 12px;';

    const toolbar = document.querySelector('.source-toolbar') || document.querySelector('.card');
    if (toolbar && toolbar.parentNode) {
      const firstCard = document.querySelector('.card');
      if (firstCard) {
        firstCard.parentNode.insertBefore(search, firstCard.nextSibling);
      }
    }

    const tbody = document.getElementById('profile-tbody');
    const rows = tbody ? Array.from(tbody.querySelectorAll('.profile-row')) : [];
    const count = document.getElementById('source-count');
    const showMoreBtn = document.getElementById('profile-show-more');
    let active = 'all';
    let visibleLimit = PAGE_SIZE;
    const PAGE_SIZE = 30;

    function apply() {
      const q = (search?.value || '').toLowerCase().trim();
      const filtering = active !== 'all' || q.length > 0;
      let matched = 0;
      let shown = 0;
      for (const row of rows) {
        const hay = row.getAttribute('data-search') || '';
        const matches = (!q || hay.includes(q));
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
          ? shown + ' von ' + rows.length + ' Profile angezeigt'
          : shown + ' von ' + matched + ' Profile angezeigt';
      }
      const emptyState = document.getElementById('profile-search-empty');
      if (emptyState) emptyState.hidden = matched !== 0;
      if (showMoreBtn) {
        const remaining = filtering ? 0 : (matched - shown);
        showMoreBtn.hidden = remaining <= 0;
        showMoreBtn.textContent = 'Mehr Profile anzeigen (' + remaining + ')';
      }
    }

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
    .profile-name { display: flex; flex-direction: column; gap: 2px; }
    .profile-name strong { color: var(--color-text); }
    .profile-domain { font-size: 0.78rem; color: var(--color-primary); font-family: monospace; }
    .profile-type { display: block; font-weight: 500; color: var(--color-text); margin-bottom: 2px; }
    .profile-operator { font-size: 0.78rem; color: var(--color-text-soft); }
    .profile-uses { font-variant-numeric: tabular-nums; color: var(--color-text-soft); font-size: 0.85rem; }
    .profile-reason { font-size: 0.82rem; color: var(--color-text); margin-bottom: 4px; }
    .profile-limits { font-size: 0.75rem; color: var(--color-text-soft); margin-bottom: 4px; }
    .profile-evidence { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
    .note-warn { color: var(--color-warning); font-weight: 600; display: inline-block; margin-top: 4px; }
    .source-more-wrap { display: flex; justify-content: center; margin-top: 20px; }
    @media (max-width: 1100px) {
      .source-table thead th:nth-child(6), .source-table tbody td:nth-child(6) { display: none; }
    }
    @media (max-width: 900px) {
      .source-table thead th:nth-child(2), .source-table tbody td:nth-child(2) { display: none; }
    }
    @media (max-width: 700px) {
      .source-table thead th:nth-child(4), .source-table tbody td:nth-child(4) { display: none; }
    }
  </style>
</Base>`;

fs.writeFileSync('C:/Users/Syphon/Documents/Codex/2026-12-18/new-chat/politix/src/pages/quellen-profile.astro', content, 'utf8');
console.log('File written');