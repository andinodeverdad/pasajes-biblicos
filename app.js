const locales = {
  es: {
    brand: 'Pasajes Bíblicos',
    title: 'Lecturas de la misa',
    label: 'Idioma de lectura',
    readingTitle: 'Evangelio y lecturas',
    dateLabel: 'Consultar otra fecha de 2027',
    today: 'Hoy',
    calendarNote: 'Calendario litúrgico de Estados Unidos.',
    variation: ' Las lecturas pueden variar según el calendario local o la celebración.',
    labels: { first: 'Primera lectura', psalm: 'Salmo responsorial', second: 'Segunda lectura', gospel: 'Evangelio', epistle: 'Epístola' },
    description: 'Consulta las lecturas de la misa en el leccionario de la USCCB. Para el Evangelio y la reflexión del día, visita Vatican News.',
    vaticanLabel: 'Evangelio y reflexión en Vatican News',
    vaticanPath: 'es/evangelio-de-hoy',
    usccbLabel: 'Leer en la USCCB',
    usccbPath: 'es/bible/lecturas',
  },
  en: {
    brand: 'Bible Passages',
    title: 'Daily Mass Readings',
    label: 'Reading language',
    readingTitle: 'Gospel and readings',
    dateLabel: 'Browse another date in 2027',
    today: 'Today',
    calendarNote: 'United States liturgical calendar.',
    variation: ' Readings may vary by local calendar or celebration.',
    labels: { first: 'First reading', psalm: 'Responsorial psalm', second: 'Second reading', gospel: 'Gospel', epistle: 'Epistle' },
    description: 'Find the full Mass readings in the USCCB lectionary. For the daily Gospel and reflection, visit Vatican News.',
    vaticanLabel: 'Gospel and reflection on Vatican News',
    vaticanPath: 'en/word-of-the-day',
    usccbLabel: 'Read on the USCCB site',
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

function render(now = new Date()) {
  const selected = calendarDate.value && calendarDate.validity.valid;
  const readingDate = selected ? new Date(`${calendarDate.value}T12:00:00`) : now;
  const { year, month, day, iso } = localDate(readingDate);
  const locale = locales[language];
  document.documentElement.lang = language;
  document.title = locale.brand;
  document.querySelector('#brand').textContent = locale.brand;
  document.querySelector('#title').textContent = locale.title;
  document.querySelector('#reading-title').textContent = locale.readingTitle;
  document.querySelector('#description').textContent = locale.description;
  document.querySelector('.toggle').setAttribute('aria-label', locale.label);
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  date.dateTime = iso;
  date.textContent = new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(readingDate);
  document.querySelector('#date-label').textContent = locale.dateLabel;
  today.textContent = locale.today;
  today.hidden = !selected;
  const entry = massReadings2027[iso];
  citations.hidden = !entry;
  note.hidden = !entry;
  note.textContent = entry ? locale.calendarNote + (entry.varies ? locale.variation : '') : '';
  citations.replaceChildren(...(entry?.[language] ?? []).map(([kind, reference]) => {
    const row = document.createElement('div');
    const label = document.createElement('dt');
    const value = document.createElement('dd');
    label.textContent = typeof kind === 'number'
      ? (language === 'es' ? `Lectura ${kind}` : `Reading ${kind}`)
      : locale.labels[kind];
    value.textContent = reference;
    row.append(label, value);
    return row;
  }));
  vatican.textContent = locale.vaticanLabel;
  vatican.href = `https://www.vaticannews.va/${locale.vaticanPath}/${year}/${month}/${day}.html`;
  usccb.textContent = locale.usccbLabel;
  usccb.href = `https://bible.usccb.org/${locale.usccbPath}/${month}${day}${year.slice(-2)}.cfm`;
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
