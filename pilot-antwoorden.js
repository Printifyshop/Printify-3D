(() => {
  'use strict';
  const normalize = value => String(value).toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  // Lokale antwoorden op vragen over de webshop. Elke regel bevat meerdere formuleringen.
  const topics = [
    [/\b(retour|retourneren|terugsturen|herroep\w*|bedenktijd|terugbetaling|terugsturen)\b/, 'Via Retour & herroeping onderaan de site kun je je bestelling herroepen. Vul het bestelnummer uit je bestelbericht in. Voor vragen kun je mailen naar printify3dbedrijf@gmail.com.'],
    [/\b(bestelnummer|bestel nummer|ordernummer|order nummer|referentie|nummer kwijt)\b/, 'Je bestelnummer begint met P3D- en staat in het bestelbericht. Gebruik hetzelfde nummer op de retourpagina. Nummer kwijt? Mail ons met de naam en het e-mailadres van je bestelling.'],
    [/\b(annuler\w*|afzeg\w*|stopzetten)\b/, 'Wil je een bestelling annuleren? Mail ons zo snel mogelijk met je bestelnummer. We bekijken samen wat mogelijk is.'],
    [/\b(privacy|persoonsgegevens|gegevens bewaren|avg|gegevens verwijderen)\b/, 'Op de pagina Privacy & bestelvoorwaarden lees je welke gegevens we gebruiken. Voor vragen of een verzoek over je gegevens mail je naar printify3dbedrijf@gmail.com.'],
    [/\b(betaal|betalen|betaal ik|betaling|betaalverzoek|tikkie|betaalwijze|rekening)\b/, 'Na controle spreken we de bestelling af en sturen we een betaalverzoek. We beginnen na ontvangst van de betaling met printen. Je betaalt niet op de website.'],
    [/\b(bezorg\w*|verzend\w*|ophalen|afhalen|verzendkosten|buitenland|nederland|velsen)\b/, 'We bezorgen in Nederland. In gemeente Velsen is bezorging gratis, daarbuiten kost het € 4,00. Voor andere mogelijkheden kun je ons mailen.'],
    [/\b(levertijd|hoe lang|hoelang|werkdagen|klaar|duurt|wanneer)\b/, 'De productietijd is meestal 1–3 werkdagen na bevestiging en betaling. Bezorging kan extra tijd kosten. Bij maatwerk spreken we de planning af.'],
    [/\b(eigen ontwerp|maatwerk|zelf ontwerpen|stl|makerworld|printables|bestand aanleveren)\b/, 'Gebruik de kaart Eigen ontwerp om een openbare link te delen, of mail je bestand en wensen naar printify3dbedrijf@gmail.com. We bevestigen eerst de prijs.'],
    [/\b(personalis\w*|naam erop|naam toevoegen|graveren|sleutelhanger met naam)\b/, 'Open de productdetails en kies personalisatie als die optie beschikbaar is. Een naam toevoegen kost meestal € 1,00 extra. Bij de sleutelhanger met eigen naam staat de prijs op de kaart.'],
    [/\b(kleur\w*|rood|blauw|zwart|wit|kleuren)\b/, 'Open een product en bekijk de kleurkeuze. Kies eventueel Anders of Maakt niet uit als die optie beschikbaar is. We bevestigen je keuzes per bericht.'],
    [/\b(vaatwasser|schoonmak\w*|wassen|afwassen|onderhoud|hitte|warmte)\b/, 'PLA kan vervormen door warmte. Zet de prints niet in de vaatwasser. Reinig voorzichtig met een zachte, vochtige doek.'],
    [/\b(voedsel\w*|eetstok\w*|eten|eten aanraken|veilig om te eten)\b/, 'PLA-printwerk is niet vanzelf geschikt voor voedselcontact. Vingerstokjes zijn voorlopig niet verkrijgbaar. Gebruik andere prints ook niet voor direct voedselcontact zonder bevestigde geschiktheid.'],
    [/\b(veilig\w*|kind\w*|speelgoed|kleine onderdelen|ce markering)\b/, 'Bekijk de productdetails voor waarschuwingen. Houd kleine onderdelen buiten bereik van jonge kinderen en controleer prints op breuk. Vraag ons naar de geschiktheid van een specifiek product.'],
    [/\b(dier\w*|katten|hond\w*|kat|poes|vogel\w*)\b/, 'Bekijk de categorie Overig voor dierenproducten. Gebruik ze onder toezicht, controleer op losse delen en stop bij slijtage. Vraag ons naar geschiktheid voor voercontact.'],
    [/\b(pla|biologisch|afbreekbaar|compost\w*|materiaal|filament|recycl\w*)\b/, 'We printen met PLA. Afbraak vraagt geschikte omstandigheden, meestal industriële compostering. Gooi prints bij het restafval tenzij een lokale verwerker ze accepteert.'],
    [/\b(review\w*|beoordeling\w*|recensie\w*)\b/, 'Je vindt reviews bij Contact & Reviews. We controleren ingezonden reviews voordat ze openbaar verschijnen.'],
    [/\b(contact|mail\w*|whatsapp|bereiken|vragen stellen)\b/, 'Mail naar printify3dbedrijf@gmail.com. Vermeld bij een vraag over je bestelling ook je bestelnummer.'],
    [/\b(kvk|bedrijf|team|over ons|onderneming)\b/, 'We zijn een jong team dat 3D-geprinte producten maakt en verkoopt. We zijn momenteel niet ingeschreven bij de KVK en hebben geen KVK-nummer.'],
    [/\b(bestellen|winkelwagen|winkelmand|afrekenen|bestelproces|checkout)\b/, 'Kies een product, voeg het toe aan de winkelwagen en vul je gegevens in. Na verzending van je aanvraag controleren we deze en spreken we betaling en levering af.'],
    [/\b(prijs\w*|kost\w*|goedkoop\w*|euro|kosten)\b/, 'De basisprijs staat op iedere productkaart. Noem een productnaam als je de prijs wilt weten. Personalisatie en bezorging kunnen extra kosten.']
  ];
  const aliases = { fidget: 'fidget', telefoon: 'telefoonhouder', mobiel: 'telefoonhouder', kubus: 'infinity cube', sleutels: 'sleutelhanger', katten: 'kat', poes: 'kat' };
  window.printifyPilotAnswer = question => {
    const q = normalize(question);
    if (!q) return 'Waar kan ik je mee helpen op deze webshop?';
    const cards = [...document.querySelectorAll('.product-card[data-name]')];
    const matched = cards.filter(c => q.includes(normalize(c.dataset.name))).sort((a,b) => b.dataset.name.length-a.dataset.name.length)[0];
    const asksSafety = /veilig|kind|voedsel|dier|retour|materiaal|vaatwasser/.test(q);
    if (matched && !asksSafety && !matched.classList.contains('custom-design-card')) {
      if (matched.dataset.unavailable === 'true') return matched.dataset.name + ' is voorlopig niet verkrijgbaar vanwege voedselcontact.';
      return matched.dataset.name + ' kost € ' + Number(matched.dataset.price).toFixed(2).replace('.', ',') + '. ' + matched.dataset.desc + ' Open de productkaart voor opties en waarschuwingen.';
    }
    if (/kies|kiezen|aanraad|raad je aan|raad jij aan|cadeau|suggestie|zoek iets|idee voor/.test(q)) {
      if (/kat|poes|hond|dier/.test(q)) return 'Kijk bij Overig voor dierenproducten, zoals de kattenbal. Controleer de gebruikswaarschuwingen. Voor welk dier zoek je iets?';
      if (/telefoon|mobiel|bureau|kabel/.test(q)) return 'Voor je bureau kun je kijken naar een telefoonhouder of kabel organizer. Open de kaarten om de opties te vergelijken.';
      return 'Voor een klein cadeau zijn een sleutelhanger met naam of een fidget leuke opties. Voor wie zoek je iets?';
    }
    for (const [pattern, answer] of topics) if (pattern.test(q)) return answer;
    if (/^(hoi|hallo|hey|goedemorgen|goedenavond)\b/.test(q)) return 'Hoi! Ik help je kiezen en beantwoord vragen over deze webshop, bestellen en retouren.';
    if (/product|zoek|fidget|houder/.test(q)) return 'Welke productnaam of soort zoek je? Probeer ook de zoekbalk boven de producten.';
    return 'Ik kan alleen helpen met deze webshop, producten, bestellen en retouren. Stel je vraag daarover of mail printify3dbedrijf@gmail.com voor persoonlijk contact.';
  };
})();
