const locales = {
  es: {
    brand: 'Pasajes Bíblicos',
    title: 'Lecturas de hoy',
    selectedTitle: 'Lecturas de la misa',
    inputLabel: 'Fecha de lectura',
    label: 'Idioma de lectura',
    readingTitle: 'Lecturas de la misa',
    dateLabel: 'Consultar el calendario de 2027',
    today: 'Volver a hoy',
    calendarNote: 'Calendario litúrgico de Estados Unidos.',
    edition: 'Torres Amat (1883–1884)',
    editionUrl: 'https://emendatio.reverdin.eu/en/bibles/es-torres-amat-1884/',
    editionDetail: 'Edición de dominio público. Las citas parciales se muestran con el versículo completo.',
    loading: 'Cargando los pasajes…',
    loadError: 'No se pudieron cargar los pasajes. Puedes leerlos en la USCCB.',
    alternate: 'Lectura alternativa',
    variation: ' Las lecturas pueden variar según el calendario local o la celebración.',
    labels: { first: 'Primera lectura', psalm: 'Salmo responsorial', second: 'Segunda lectura', gospel: 'Evangelio', epistle: 'Epístola' },
    description: 'Consulta las lecturas de la misa en el leccionario de la USCCB. Para el Evangelio y la reflexión del día, visita Vatican News.',
    vaticanLabel: 'Reflexión en Vatican News',
    vaticanPath: 'es/evangelio-de-hoy',
    usccbLabel: 'Ver el leccionario de la USCCB',
    usccbPath: 'es/bible/lecturas',
  },
  en: {
    brand: 'Bible Passages',
    title: 'Today’s readings',
    selectedTitle: 'Mass readings',
    inputLabel: 'Reading date',
    label: 'Reading language',
    readingTitle: 'Mass readings',
    dateLabel: 'Browse the 2027 calendar',
    today: 'Back to today',
    calendarNote: 'United States liturgical calendar.',
    edition: 'World English Bible (Catholic)',
    editionUrl: 'https://ebible.org/details.php?id=eng-web-c',
    editionDetail: 'Public-domain edition. Partial-verse citations display the whole verse.',
    loading: 'Loading the passages…',
    loadError: 'The passages could not load. You can read them on the USCCB site.',
    alternate: 'Alternative reading',
    variation: ' Readings may vary by local calendar or celebration.',
    labels: { first: 'First reading', psalm: 'Responsorial psalm', second: 'Second reading', gospel: 'Gospel', epistle: 'Epistle' },
    description: 'Find the full Mass readings in the USCCB lectionary. For the daily Gospel and reflection, visit Vatican News.',
    vaticanLabel: 'Reflection on Vatican News',
    vaticanPath: 'en/word-of-the-day',
    usccbLabel: 'View the USCCB lectionary',
    usccbPath: 'bible/readings',
  },
};

const buttons = document.querySelectorAll('[data-language]');
const date = document.querySelector('#date');
const vatican = document.querySelector('#vatican');
const usccb = document.querySelector('#usccb');
const calendarDate = document.querySelector('#calendar-date');
const today = document.querySelector('#today');
const citations = document.querySelector('#citations');
const note = document.querySelector('#calendar-note');
const textStatus = document.querySelector('#text-status');
const editionNote = document.querySelector('#edition-note');
const edition = document.querySelector('#edition');
const passageMonths = new Map();
let renderVersion = 0;
let language = 'es';
try {
  if (localStorage.getItem('readingLanguage') === 'en') language = 'en';
} catch {}

function localDate(now) {
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return { year, month, day, iso: [year, month, day].join('-') };
}

function getPassageMonth(month) {
  if (!passageMonths.has(month)) {
    const request = fetch(`passages/${month}.json?v=1`)
      .then(response => {
        if (!response.ok) throw new Error('Could not load passages');
        return response.json();
      })
      .catch(error => {
        passageMonths.delete(month);
        throw error;
      });
    passageMonths.set(month, request);
  }
  return passageMonths.get(month);
}

function addPassage(container, alternatives, kind, locale) {
  for (const [index, verses] of alternatives.entries()) {
    if (index > 0) {
      const heading = document.createElement('strong');
      heading.className = 'alternate';
      heading.textContent = locale.alternate;
      container.append(heading);
    }
    const perParagraph = kind === 'psalm' ? 1 : 4;
    for (let offset = 0; offset < verses.length; offset += perParagraph) {
      const paragraph = document.createElement('p');
      paragraph.textContent = verses.slice(offset, offset + perParagraph).join(' ');
      container.append(paragraph);
    }
  }
}

async function render(now = new Date()) {
  const version = ++renderVersion;
  const activeLanguage = language;
  const selected = calendarDate.value && calendarDate.validity.valid;
  const readingDate = selected ? new Date(`${calendarDate.value}T12:00:00`) : now;
  const { year, month, day, iso } = localDate(readingDate);
  const locale = locales[language];
  document.documentElement.lang = language;
  document.title = locale.brand;
  document.querySelector('#brand').textContent = locale.brand;
  document.querySelector('#title').textContent = selected ? locale.selectedTitle : locale.title;
  document.querySelector('#reading-title').textContent = locale.readingTitle;
  document.querySelector('#description').textContent = locale.description;
  document.querySelector('.toggle').setAttribute('aria-label', locale.label);
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  date.dateTime = iso;
  date.textContent = new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(readingDate);
  document.querySelector('#date-label').textContent = locale.dateLabel;
  document.querySelector('#input-label').textContent = locale.inputLabel;
  today.textContent = locale.today;
  today.hidden = !selected;
  const entry = massReadings2027[iso] ?? adventReadings2026[iso];
  document.querySelector('#description').hidden = Boolean(entry);
  citations.hidden = !entry;
  note.hidden = !entry;
  note.textContent = entry ? locale.calendarNote + (entry.varies ? locale.variation : '') : '';
  const readings = entry?.[language] ?? [];
  const displayOrder = [...readings.filter(([kind]) => kind === 'gospel'), ...readings.filter(([kind]) => kind !== 'gospel')];
  const cards = displayOrder.map(([kind, reference]) => {
    const row = document.createElement('div');
    if (kind === 'gospel') row.className = 'gospel';
    const label = document.createElement('dt');
    const value = document.createElement('dd');
    label.textContent = typeof kind === 'number'
      ? (language === 'es' ? `Lectura ${kind}` : `Reading ${kind}`)
      : locale.labels[kind];
    const citation = document.createElement('span');
    citation.className = 'citation';
    citation.textContent = reference;
    const body = document.createElement('div');
    body.className = 'passage';
    value.append(citation, body);
    row.append(label, value);
    return { row, body, kind, reference };
  });
  citations.replaceChildren(...cards.map(card => card.row));
  vatican.textContent = locale.vaticanLabel;
  vatican.href = `https://www.vaticannews.va/${locale.vaticanPath}/${year}/${month}/${day}.html`;
  usccb.textContent = locale.usccbLabel;
  usccb.href = `https://bible.usccb.org/${locale.usccbPath}/${month}${day}${year.slice(-2)}.cfm`;
  editionNote.hidden = true;
  textStatus.hidden = !entry;
  if (!entry) return;
  textStatus.textContent = locale.loading;
  try {
    const monthData = await getPassageMonth(iso.slice(0, 7));
    if (version !== renderVersion) return;
    const passages = monthData[iso][activeLanguage];
    for (const { body, kind, reference } of cards) {
      addPassage(body, passages[reference], kind, locale);
    }
    edition.href = locale.editionUrl;
    edition.textContent = locale.edition;
    document.querySelector('#edition-detail').textContent = locale.editionDetail;
    editionNote.hidden = false;
    textStatus.hidden = true;
  } catch {
    if (version === renderVersion) textStatus.textContent = locale.loadError;
  }
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    language = button.dataset.language;
    try { localStorage.setItem('readingLanguage', language); } catch {}
    render();
  });
}

function refreshDate() {
  const now = new Date();
  if (!calendarDate.value && localDate(now).iso !== date.dateTime) render(now);
}

calendarDate.addEventListener('change', () => {
  if (calendarDate.value && !calendarDate.validity.valid) {
    calendarDate.reportValidity();
    return;
  }
  render();
});
today.addEventListener('click', () => {
  calendarDate.value = '';
  render();
  calendarDate.focus();
});

render();
setInterval(refreshDate, 10000);
document.addEventListener('visibilitychange', refreshDate);
