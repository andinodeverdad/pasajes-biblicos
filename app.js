const locales = {
  es: {
    brand: 'Pasajes Bíblicos',
    title: 'Lecturas de la misa',
    label: 'Idioma de lectura',
    readingTitle: 'Evangelio y lecturas',
    description: 'Consulta las lecturas de la misa de hoy en el leccionario de la USCCB. Para el Evangelio y la reflexión del día, visita Vatican News.',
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
    description: 'Find today’s Mass readings in the USCCB lectionary. For the daily Gospel and reflection, visit Vatican News.',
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
  const { year, month, day, iso } = localDate(now);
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
  date.textContent = new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(now);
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
  if (localDate(now).iso !== date.dateTime) render(now);
}

render();
setInterval(refreshDate, 10000);
document.addEventListener('visibilitychange', refreshDate);
