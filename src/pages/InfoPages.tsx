type Info = { title: string; kicker: string; lead: string; sections: { heading: string; body: string[]; list?: string[]; callout?: string }[] };

const PAGES: Record<string, Info> = {
  ueber: {
    title: 'Über Politix',
    kicker: 'Über',
    lead: 'Politix ist ein unabhängiges, quelloffenes Informationsprojekt: politische Themen nachvollziehbar machen, mit Quellen und ohne Wahlempfehlung.',
    sections: [
      { heading: 'Was Politix ist', body: ['Politix ist eine kostenlose Web-App für politische Informationen in Deutschland. Sie bündelt einen täglichen Brief, den Parteien-Atlas, Pro-/Contra-Argumente, einen Wahlkompass und Wahldaten – nach denselben Regeln für alle.'] },
      { heading: 'Wer dahintersteht', body: ['Politix wird als offenes Projekt im Repository github.com/syphon161/politix entwickelt. Der aktuelle Stand ist ein Prototyp. Verantwortliche und Anbieterkennzeichnung sind vor einem produktiven Betrieb zu ergänzen (siehe Impressum).'] },
      { heading: 'Wie Inhalte entstehen', body: ['Inhalte werden an Primärquellen ausgerichtet und mit Datum und Quelle dargestellt. Der Wahlkompass vergleicht Positionen, empfiehlt aber nichts. Details stehen in der Methodik – und im Neutralitäts-Report.'] },
      { heading: 'Finanzierung & Unabhängigkeit', body: ['Keine Werbung, kein Tracking, keine bezahlten Platzierungen. Damit bleibt die Darstellung unabhängig von Werbekunden.'] },
      { heading: 'Grenzen', body: ['Der aktuelle Datensatz dient der Demonstration und ist im Produkt sichtbar als Prototyp gekennzeichnet. Vor einer öffentlichen Nutzung müssen Inhalte, Quellen, Barrierefreiheit und rechtliche Pflichtangaben geprüft werden.'] },
      { heading: 'Mitmachen & Kontakt', body: ['Fehler, Quellenhinweise und Ideen sind willkommen – am besten als Issue im GitHub-Repository. Inhaltliche Hinweise bitte mit Primärquelle und Datum.'] }
    ]
  },
  charta: {
    title: 'Unsere Charta',
    kicker: 'Charta',
    lead: 'Diese Charta beschreibt die Grundsätze, nach denen Politix Inhalte auswählt, darstellt und korrigiert. Sie ist der Maßstab für unsere Arbeit.',
    sections: [
      { heading: '1. Gleiche Regeln für alle', body: ['Parteien, Positionen und Argumente werden nach denselben Kriterien dargestellt. Wir verwenden einheitliche Themenraster, gleiche Formate und vergleichbare Längen, wo immer das möglich ist.'] },
      { heading: '2. Quellenpflicht', body: ['Politische Aussagen werden mit Quellen belegt. Zu einer Quelle gehören mindestens: Herkunft, Datum und ein direkter Link oder eine nachvollziehbare Fundstelle.'], list: ['Primärquellen haben Vorrang (Gesetze, amtliche Daten, Programme).', 'Sekundärquellen werden als solche kenntlich gemacht.', 'Fehlende Belege werden offen markiert.'] },
      { heading: '3. Keine Wahlempfehlung', body: ['Politix ordnet ein und vergleicht – wir empfehlen nicht. Der Wahlkompass zeigt Übereinstimmungen, aber keine „richtige" Wahl.'] },
      { heading: '4. Trennung von Fakt und Einordnung', body: ['Meldung, Kontext und Einordnung werden klar getrennt. Meinungen werden nicht als Nachricht formuliert.'] },
      { heading: '5. Transparenz über KI', body: ['Wenn KI bei Entwürfen oder Zusammenfassungen hilft, wird das kenntlich gemacht. KI-Ausgaben werden nicht ungeprüft veröffentlicht.'] },
      { heading: '6. Korrekturen sind Teil des Prozesses', body: ['Fehler können passieren. Wichtig ist, dass sie auffindbar korrigiert werden. Korrekturen werden dokumentiert.'], callout: 'Du hast einen Fehler gefunden? Nutze die Seite „Korrekturen" und nenne möglichst eine Primärquelle.' },
      { heading: '7. Datensparsamkeit', body: ['Politix kommt ohne Konten, ohne Tracking und ohne Werbeprofile aus. Antworten im Wahlkompass oder Politik-Check bleiben lokal im Browser.'] },
    ]
  },
  methodik: {
    title: 'Methodik',
    kicker: 'Methodik',
    lead: 'So arbeitet Politix: von der Auswahl eines Themas bis zur Darstellung im Produkt. Das Ziel ist Nachvollziehbarkeit, nicht Meinungsmacht.',
    sections: [
      { heading: 'Themenauswahl', body: ['Wir priorisieren Themen mit hoher gesellschaftlicher Relevanz, klarer Quellenlage und konkreter Auswirkung auf Bürgerinnen und Bürger.'], list: ['Relevanz: Betrifft das Thema viele Menschen oder grundlegende Rechte?', 'Belegbarkeit: Gibt es belastbare Primärquellen?', 'Zeitlichkeit: Gibt es eine neue, prüfbare Entwicklung?'] },
      { heading: 'Quellenhierarchie', body: ['Nicht jede Quelle ist gleich. Wir nutzen eine klare Rangfolge:'], list: ['Stufe 1: Amtliche Quellen (Gesetze, Parlamente, Wahlleitungen, Behörden).', 'Stufe 2: Primärdokumente der Akteure (Parteiprogramme, Beschlüsse, Reden im Wortlaut).', 'Stufe 3: Seriöser Journalismus und Forschung als Kontext (nicht als alleiniger Beleg).'] },
      { heading: 'Darstellung', body: ['Jeder Inhalt folgt einem festen Format, damit Vergleiche fair bleiben. Bei Parteien bedeutet das: gleiche Themen, gleiche Felder, gleiche Länge. Bei Argumenten: gleiche Struktur für Pro und Contra.'] },
      { heading: 'Aktualisierung', body: ['Inhalte werden mit Datum versehen. Wenn sich eine Lage ändert, wird der Stand aktualisiert und die Änderung nachvollziehbar gehalten.'] },
      { heading: 'Grenzen', body: ['Auch mit sauberer Methode bleiben Grenzen: Themenauswahl ist nie neutral, Zusammenfassungen verlieren Nuancen, und Daten können veraltet sein. Diese Grenzen benennen wir offen.'], callout: 'Politix ist ein Informationsangebot, keine Rechts- oder Wahlberatung.' }
    ]
  },
  quellen: {
    title: 'Quellen',
    kicker: 'Quellen',
    lead: 'Welche Quellen wir nutzen, wie wir sie einordnen und woran du gute Quellen erkennst.',
    sections: [
      { heading: 'Bevorzugte Quellen', body: ['Wir bevorzugen Primärquellen, weil sie am wenigsten Interpretationsschichten enthalten.'], list: ['Bundeswahlleiterin / Landeswahlleitungen (Wahlen, Ergebnisse).', 'Deutscher Bundestag / Landtage (Plenarprotokolle, Gesetze, Drucksachen).', 'Bundes- und Landesministerien (offizielle Mitteilungen, Berichte).', 'Parteien (Grundsatz- und Wahlprogramme im Original).', 'Gesetze im Wortlaut (z. B. gesetze-im-internet.de).', 'Statistisches Bundesamt / Landesämter (Daten).'] },
      { heading: 'Umgang mit Sekundärquellen', body: ['Medienberichte und Analysen können Kontext liefern, ersetzen aber keine Primärquelle. Wenn wir sie nutzen, kennzeichnen wir sie als Kontext.'] },
      { heading: 'Quellenangaben im Produkt', body: ['Jede Quellenangabe soll mindestens enthalten:'], list: ['Titel / Name der Quelle', 'Institution / Herausgeber', 'Datum', 'Direkter Link'] },
      { heading: 'Für Referate zitieren', body: ['Politix kann als Ausgangspunkt für Referate dienen. Zitiere aber möglichst die Primärquelle, auf die wir verlinken – nicht nur die Zusammenfassung.', 'Beispiel für einen Eintrag im Quellenverzeichnis:'], list: ['Politix: „Titel des Beitrags“. Online: https://… (abgerufen am TT.MM.JJJJ).', 'Primärquelle: Herausgeber (Jahr): Titel. URL, Stand: Datum.'], callout: 'Im Daily Brief und unter Argumente findest du einen „Zitieren“-Button, der einen fertigen Quellennachweis in die Zwischenablage kopiert.' },
      { heading: 'Hinweis zum Prototyp', body: ['Der aktuelle Stand des Projekts nutzt teilweise Demo- und Beispieldaten, um das Produkt zu zeigen. Diese sind als Prototyp gekennzeichnet und müssen vor einer öffentlichen Nutzung vollständig gegen Primärquellen geprüft werden.'], callout: 'Demo-Daten sind keine redaktionell geprüften Aussagen.' }
    ]
  },
  korrekturen: {
    title: 'Korrekturen',
    kicker: 'Korrekturen',
    lead: 'Fehler passieren. Entscheidend ist, dass sie korrigierbar sind. Hier erfährst du, wie du eine Korrektur melden kannst.',
    sections: [
      { heading: 'So meldest du einen Fehler', body: ['Wenn dir ein Fehler, eine fehlende Quelle oder eine mögliche Schieflage auffällt, melde ihn bitte mit möglichst konkreten Angaben.'], list: ['Betroffene Seite oder Aussage (URL / Modul).', 'Was ist falsch oder unklar?', 'Was wäre korrekt?', 'Primärquelle oder Beleg (Link + Datum).'] },
      { heading: 'Was nach einer Meldung passiert', body: ['Meldungen werden geprüft. Wenn ein Fehler bestätigt wird, wird der Inhalt korrigiert und die Korrektur dokumentiert. Wenn eine Meldung nicht übernommen wird, sollte der Grund nachvollziehbar sein.'] },
      { heading: 'Kontakt (Prototyp)', body: ['Im Prototyp-Status gibt es noch keinen öffentlichen Redaktionsprozess. Für dieses Repository ist der passende Weg: ein Issue im GitHub-Repository mit Beleg und Beschreibung.'], callout: 'Tipp: Eine gute Meldung enthält eine Primärquelle. Das beschleunigt die Prüfung enorm.' }
    ]
  },
  datenschutz: {
    title: 'Datenschutz',
    kicker: 'Datenschutz',
    lead: 'Politix ist datensparsam gebaut: keine Konten, keine Werbung, kein Tracking. Hier erklären wir, was das konkret bedeutet.',
    sections: [
      { heading: 'Grundsatz', body: ['Wir erheben nur so wenige Daten wie möglich. Das Produkt funktioniert ohne Benutzerkonto und ohne Tracking-Profil.'] },
      { heading: 'Was wir nicht tun', body: [''], list: ['Keine Werbe-Cookies.', 'Keine Tracking-Pixel von Drittanbietern.', 'Keine Verhaltensprofile.', 'Kein Verkauf von Daten.'] },
      { heading: 'Lokale Speicherung', body: ['Einige Einstellungen (z. B. das gewählte Farbschema) können lokal in deinem Browser gespeichert werden (localStorage). Diese Daten verlassen deinen Browser nicht. Auch Antworten im Wahlkompass/Politik-Check werden nur lokal verarbeitet.'] },
      { heading: 'Server-Logs', body: ['Wenn die Seite über einen Hosting-Anbieter ausgeliefert wird, können technisch notwendige Server-Logs (z. B. IP-Adresse, Zeitpunkt, angefragte Datei) anfallen. Das liegt in der Verantwortung des jeweiligen Hosters.'] },
      { heading: 'Externe Links', body: ['Politix verlinkt auf externe Quellen. Für deren Datenschutzpraktiken sind die jeweiligen Betreiber verantwortlich.'] },
      { heading: 'Kontakt', body: ['Datenschutzbezogene Anfragen sollten im öffentlichen Projektkontext über das Repository erfolgen, bis ein verantwortlicher Betreiber benannt ist.'], callout: 'Hinweis: Diese Seite ist eine allgemeine Projektinformation und ersetzt keine rechtsverbindliche Datenschutzerklärung für einen produktiven Betrieb.' }
    ]
  },
  impressum: {
    title: 'Impressum',
    kicker: 'Impressum',
    lead: 'Angaben zum Projektstand. Vor einer öffentlichen Veröffentlichung in Deutschland muss ein vollständiges Impressum ergänzt werden.',
    sections: [
      { heading: 'Projekt', body: ['Politix – Politik verstehen. Selbst entscheiden.', 'Ein unabhängiges, quelloffenes Informationsprojekt (Prototyp).'] },
      { heading: 'Repository', body: ['Quellcode und Projektverlauf: https://github.com/syphon161/politix'] },
      { heading: 'Hinweis', body: ['Dieser Prototyp ist kein veröffentliches Medienangebot mit vollständiger Anbieterkennzeichnung. Vor dem produktiven Betrieb sind Impressum, Verantwortliche und ggf. weitere rechtliche Angaben zu ergänzen.'], callout: 'Rechtlicher Hinweis: Für ein öffentliches Angebot in Deutschland ist in der Regel ein vollständiges Impressum nach § 5 DDG erforderlich.' }
    ]
  },
  barrierefreiheit: {
    title: 'Barrierefreiheit',
    kicker: 'Barrierefreiheit',
    lead: 'Politische Informationen sollen für möglichst viele Menschen nutzbar sein. Barrierefreiheit ist daher ein Grundanforderung, kein Extra.',
    sections: [
      { heading: 'Unser Anspruch', body: ['Wir orientieren uns an den WCAG-Richtlinien (Web Content Accessibility Guidelines) und prüfen zentrale Punkte bereits im Prototyp.'], list: ['Tastaturbedienbarkeit für Navigation und interaktive Elemente.', 'Sichtbare Fokuszustände.', 'Ausreichende Farbkontraste in Hell- und Dunkelmodus.', 'Semantische Struktur (Überschriften, Landmarken, Labels).', 'Verzicht auf rein farbliche Bedeutungen.'] },
      { heading: 'Bekannte Einschränkungen', body: ['Der Prototyp ist noch nicht vollständig barrierefrei auditiert. Insbesondere komplexe interaktive Ansichten (Vergleichstabellen, Wahlkompass) müssen vor einer Veröffentlichung vertieft geprüft werden.'] },
      { heading: 'Feedback', body: ['Wenn dir Barrieren auffallen, melde sie bitte über den Korrekturen-Weg im Repository. Beschreibe gern, welches Gerät, welcher Browser und welche assistive Technik genutzt wurde.'], callout: 'Barrierefreiheit ist ein fortlaufender Prozess. Wir dokumentieren bekannte Probleme offen.' }
    ]
  },
  'ki-transparenz': {
    title: 'KI-Transparenz',
    kicker: 'KI-Transparenz',
    lead: 'KI kann beim Zusammenfassen und Strukturieren helfen – aber sie ersetzt keine Quellenprüfung. Hier ist unser Umgang damit.',
    sections: [
      { heading: 'Grundregel', body: ['KI-generierte oder KI-unterstützte Inhalte werden nicht ungeprüft veröffentlicht. Jede inhaltliche Aussage braucht eine nachvollziehbare Quelle.'] },
      { heading: 'Wofür KI eingesetzt werden kann', body: [''], list: ['Entwürfe für Zusammenfassungen (mit anschließender Prüfung).', 'Strukturierung langer Dokumente.', 'Sprachliche Vereinfachung komplexer Texte.'] },
      { heading: 'Wofür KI nicht eingesetzt wird', body: [''], list: ['Keine automatischen Wahlempfehlungen.', 'Keine verdeckte Meinungsbildung.', 'Keine Veröffentlichung ohne Quellencheck.'] },
      { heading: 'Kennzeichnung', body: ['Wenn ein Inhalt maßgeblich mit KI erstellt wurde, wird das im Kontext kenntlich gemacht. Der Prototyp selbst ist als Demo gekennzeichnet.'], callout: 'KI ist ein Werkzeug. Verantwortung für Inhalte bleibt immer menschlich.' }
    ]
  }
};

export function InfoPage({ slug }: { slug: string }) {
  const page = PAGES[slug];
  if (!page) return <div className="container page-body"><p>Seite nicht gefunden.</p></div>;
  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <div>
            <p className="eyebrow eyebrow-line">{page.kicker}</p>
            <h1 className="section-title">{page.title}</h1>
            <p className="section-lead">{page.lead}</p>
          </div>
        </div>
      </section>
      <section className="page-body">
        <div className="container">
          <div className="prose">
            {page.sections.map((s, i) => (
              <div key={i} className="prose-section">
                <h2>{s.heading}</h2>
                {s.body.filter(Boolean).map((p, j) => <p key={j}>{p}</p>)}
                {s.list && <ul>{s.list.map((li, j) => <li key={j}>{li}</li>)}</ul>}
                {s.callout && <div className="callout"><p>{s.callout}</p></div>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
