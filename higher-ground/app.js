// Use ordinary directory URLs on the web and the corresponding files in a downloaded preview.
if (location.protocol === 'file:') {
  for (const link of document.links) {
    if (link.protocol === 'file:' && link.pathname.endsWith('/')) link.pathname += 'index.html';
  }
}

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const compact = matchMedia('(max-width: 1199px)');
const therapies = navigation.querySelector('.nav-section');
const label = therapies.querySelector('summary');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
  navigation.hidden = compact.matches && !open;
  menu.hidden = !compact.matches;
  if (!open) therapies.open = false;
}
menu.addEventListener('click', () => setMenu(navigation.hidden));
compact.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (therapies.open) {
    therapies.open = false;
    label.focus();
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
function closeOutside(event) {
  if (!therapies.contains(event.target)) therapies.open = false;
  if (!menu.contains(event.target) && !navigation.contains(event.target)) setMenu(false);
}
document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
window.addEventListener('pageshow', () => setMenu(false));
setMenu(false);

for (const marker of document.querySelectorAll('.marker')) {
  const item = document.getElementById(marker.hash.slice(1));
  const note = item.querySelector('details');
  marker.addEventListener('click', () => { note.open = true; });
  function showMarker(active) {
    marker.classList.toggle('active', active);
  }
  item.addEventListener('pointerenter', () => showMarker(true));
  item.addEventListener('pointerleave', () => showMarker(false));
  item.addEventListener('focusin', () => showMarker(true));
  item.addEventListener('focusout', () => showMarker(false));
}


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
  const links = [...topics.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  function showTopic() {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let current = sections.filter(el => el.getBoundingClientRect().top <= 120).pop() || sections[0];
    // A tall screen can fit the last two headings even at the very end of the page.
    if (atEnd) {
      const target = sections.find(el => '#' + el.id === location.hash);
      current = target && target.getBoundingClientRect().top >= 0 ? target : sections[sections.length - 1];
    }
    links.forEach((link, i) => {
      if (sections[i] === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', showTopic, {passive:true});
  window.addEventListener('resize', showTopic);
  window.addEventListener('hashchange', showTopic);
  window.addEventListener('pageshow', showTopic);
  showTopic();
}

const form = document.querySelector('#enquiry-form');
if (form) {
  const requestCall = new URLSearchParams(location.search).has('call');
  const subject = requestCall ? 'Clarity call request' : 'Therapy enquiry';
  if (requestCall) {
    const greeting = 'Hello Jacqueline,\n\nI’d like to arrange a free clarity call. When would be a good time to speak?';
    document.querySelector('.enquiry h1').textContent = 'Request a free call';
    document.querySelector('.enquiry h1 + p').textContent = 'A clarity call lasts up to 15 minutes. You can tell me a little about what’s on your mind and ask me questions. We’ll agree a time by phone or email.';
    const contact = document.querySelector('.direct a[href^="mailto:"]');
    contact.href += '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(greeting);
    if (!form.elements.message.value) form.elements.message.value = greeting;
  }

  const status = document.querySelector('#enquiry-status');
  const manual = document.querySelector('#manual-copy');
  const recipient = document.querySelector('.direct a[href^="mailto:"]').textContent.trim();
  const {name:sender, email, message} = form.elements;
  function showStatus(text) {
    status.textContent = text;
    status.scrollIntoView({block:'nearest', behavior:'instant'});
  }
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
    showStatus('Review and send the draft in your email app. If it didn’t open, choose “Copy message” and paste the text into a new email.');
    location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    const body = prepare();
    if (!body) return;
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(body);
      showStatus('Message copied. Paste it into a new email to ' + recipient);
    } catch {
      showStatus('Automatic copy didn’t work. Copy the draft below and email it to ' + recipient);
      const draft = document.querySelector('#draft');
      manual.hidden = false;
      draft.value = body;
      draft.focus({preventScroll:true});
      draft.select();
      draft.scrollIntoView({block:'nearest', behavior:'instant'});
    }
  });
  form.closest('.composer').hidden = false;
}
