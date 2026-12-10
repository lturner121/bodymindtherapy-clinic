const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
}

menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

const enquiryForm = document.querySelector('#enquiry-form');
if (enquiryForm) {
  enquiryForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    const data = new FormData(enquiryForm);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const message = String(data.get('message')).trim();
    if (!name || !message) {
      const field = enquiryForm.querySelector(!name ? '#name' : '#message');
      field.setCustomValidity(!name ? 'Please enter your name.' : 'Please enter a message.');
      field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), {once:true});
      return;
    }
    const body = `${message}\n\nName: ${name}\nEmail: ${email}`;
    const destination = `mailto:info@bodymindtherapyclinic.co.uk?subject=${encodeURIComponent('Therapy enquiry')}&body=${encodeURIComponent(body)}`;
    window.location.href = destination;
    const status = document.querySelector('#enquiry-status');
    status.textContent = 'If your email app did not open, you can email Jacqueline using the address on this page. Your message remains here.';
    status.hidden = false;
  });
  enquiryForm.querySelector('button[type="submit"]').disabled = false;
}
