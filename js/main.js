document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const isExpanded = navLinks.classList.contains('open');
      menuBtn.setAttribute('aria-expanded', isExpanded);
    });
  }

  // Quick Inquiry Form -> Opens WhatsApp with pre-filled message
  const inquiryForm = document.getElementById('quick-inquiry-form');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('customer-name').value.trim();
      const service = document.getElementById('service-type').value;
      const message = document.getElementById('customer-message').value.trim();

      const text = `Hello Ahmed Decoration & Fancy Ceiling,%0A*Name:* ${encodeURIComponent(name)}%0A*Service:* ${encodeURIComponent(service)}%0A*Details:* ${encodeURIComponent(message)}`;
      window.open(`https://wa.me/923148483281?text=${text}`, '_blank', 'noopener,noreferrer');
    });
  }
});
