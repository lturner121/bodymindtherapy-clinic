// Use ordinary directory URLs on the web and the corresponding files in a downloaded preview.
if (location.protocol === 'file:') {
  for (const link of document.links) {
    if (link.protocol === 'file:' && link.pathname.endsWith('/')) link.pathname += 'index.html';
  }
}

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const compact = matchMedia('(max-width: 960px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
  navigation.hidden = compact.matches && !open;
  menu.hidden = !compact.matches;
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
compact.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (menu.getAttribute('aria-expanded') === 'true' && !menu.contains(event.target)) setMenu(false);
});
window.addEventListener('pageshow', () => setMenu(false));
setMenu(false);

const controls = document.querySelector('.slider-controls');
if (controls) {
  const quotes = [...document.querySelectorAll('.quotes figure')];
  let selected = 0;
  function step(direction) {
    quotes[selected].setAttribute('aria-hidden', 'true');
    selected = (selected + direction + quotes.length) % quotes.length;
    quotes[selected].setAttribute('aria-hidden', 'false');
  }
  controls.firstElementChild.addEventListener('click', () => step(-1));
  controls.lastElementChild.addEventListener('click', () => step(1));
  controls.hidden = false;
}

const topics = document.querySelector('.directory');
if (topics) {
  const links = [...topics.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  function showTopic() {
    const current = sections.filter(el => el.getBoundingClientRect().top <= 120).pop() || sections[0];
    links.forEach((link, i) => {
      if (sections[i] === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', showTopic, {passive:true});
  window.addEventListener('resize', showTopic);
  showTopic();
}

const form = document.querySelector('#enquiry-form');
if (form) {
  const status = document.querySelector('#enquiry-status');
  const manual = document.querySelector('#manual-copy');
  const recipient = document.querySelector('.direct a[href^="mailto:"]').textContent.trim();
  const {name:sender, email, message} = form.elements;
  function prepare() {
    sender.setCustomValidity(sender.value.trim() ? '' : 'Please enter your name.');
    message.setCustomValidity(message.value.trim() ? '' : 'Please enter a message.');
    if (!form.reportValidity()) return null;
    return message.value.trim() + '\r\n\r\n' + sender.value.trim() + '\r\n' + email.value.trim();
  }
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    manual.hidden = true;
    status.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const body = prepare();
    if (!body) return;
    manual.hidden = true;
    status.textContent = 'Review and send the draft in your email app. If the app didn’t open, choose “Copy message” and paste the text into a new email.';
    location.href = 'mailto:' + recipient + '?subject=Therapy%20enquiry&body=' + encodeURIComponent(body);
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    const body = prepare();
    if (!body) return;
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = 'Message copied. Paste it into a new email to ' + recipient + '.';
    } catch {
      status.textContent = 'Your message couldn’t be copied automatically. Copy the draft below and email it to ' + recipient + '.';
      const draft = document.querySelector('#draft');
      manual.hidden = false;
      draft.value = body;
      draft.focus();
      draft.select();
    }
  });
  form.closest('.composer').hidden = false;
}
