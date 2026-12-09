const locales = {
  es: {
    index: 0, brand: 'Pasajes Bíblicos', title: 'Lectura del día',
    label: 'Idioma de lectura', edition: 'Reina-Valera 1909',
    source: 'https://ebible.org/details.php?id=spaRV1909',
  },
  en: {
    index: 1, brand: 'Bible Passages', title: 'Daily Reading',
    label: 'Reading language', edition: 'World English Bible',
    source: 'https://ebible.org/details.php?id=eng-web',
  },
};
const buttons = document.querySelectorAll('[data-language]');
const date = document.querySelector('#date');
const edition = document.querySelector('#edition');
const verses = document.querySelector('#verses');
let language = 'es';
try {
  if (localStorage.getItem('readingLanguage') === 'en') language = 'en';
} catch {}

function localDay(now) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

let displayedDay;
function render(now = new Date()) {
  displayedDay = localDay(now);
  const locale = locales[language];
  const index = (displayedDay % readings.length + readings.length) % readings.length;
  const [references, firstVerse, passage] = readings[index];

  document.documentElement.lang = language;
  document.title = locale.brand;
  document.querySelector('#brand').textContent = locale.brand;
  document.querySelector('#title').textContent = locale.title;
  document.querySelector('.toggle').setAttribute('aria-label', locale.label);
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  date.dateTime = new Date(displayedDay * 86400000).toISOString().slice(0, 10);
  date.textContent = new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(now);
  document.querySelector('#reference').textContent = references[locale.index];
  edition.textContent = locale.edition;
  edition.href = locale.source;

  verses.replaceChildren(...passage.map((translations, offset) => {
    const paragraph = document.createElement('p');
    paragraph.className = 'verse';
    const number = document.createElement('span');
    number.className = 'number';
    number.textContent = firstVerse + offset;
    const text = document.createElement('span');
    text.textContent = translations[locale.index];
    paragraph.append(number, text);
    return paragraph;
  }));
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
  if (localDay(now) !== displayedDay) render(now);
}

render();
setInterval(refreshDate, 10000);
document.addEventListener('visibilitychange', refreshDate);
