document.addEventListener('DOMContentLoaded', async () => {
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

  // Dynamic Media Loading on Services Page (if Supabase is configured)
  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    const categories = ['pvc-ceiling', 'wallpaper', 'wall-panel', 'panaflex-decoration'];
    const sectionIds = {
      'pvc-ceiling': 'pvc-ceiling',
      'wallpaper': 'wallpaper',
      'wall-panel': 'wall-panel',
      'panaflex-decoration': 'panaflex'
    };

    const { data: mediaItems } = await supabaseClient
      .from('media_items')
      .select('*')
      .order('created_at', { ascending: false });

    // Load latest 3 items into Home Page "Project Highlights"
    const homeHighlightsGrid = document.getElementById('home-highlights-grid');
    if (homeHighlightsGrid && mediaItems && mediaItems.length > 0) {
      const latestThree = mediaItems.slice(0, 3);
      homeHighlightsGrid.innerHTML = latestThree.map(item => `
        <div class="media-card" style="background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--radius-md); overflow:hidden;">
          ${item.media_type === 'video'
            ? `<video src="${item.url}" controls style="width:100%; height:220px; object-fit:cover; background:#111;"></video>`
            : `<img src="${item.url}" alt="${item.title || 'Project Highlight'}" style="width:100%; height:220px; object-fit:cover;">`}
          ${item.title ? `<div style="padding:12px; font-weight:600; font-size:0.92rem;">${item.title}</div>` : ''}
        </div>
      `).join('');
    }

    if (mediaItems && mediaItems.length > 0) {
      categories.forEach(cat => {
        const section = document.getElementById(sectionIds[cat]);
        if (!section) return;
        const grid = section.querySelector('.grid-3');
        const items = mediaItems.filter(m => m.service_category === cat);
        if (grid && items.length > 0) {
          grid.innerHTML = items.map(item => `
            <div class="media-card" style="background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--radius-md); overflow:hidden;">
              ${item.media_type === 'video'
                ? `<video src="${item.url}" controls style="width:100%; height:220px; object-fit:cover; background:#111;"></video>`
                : `<img src="${item.url}" alt="${item.title || cat}" style="width:100%; height:220px; object-fit:cover;">`}
              ${item.title ? `<div style="padding:12px; font-weight:600; font-size:0.92rem;">${item.title}</div>` : ''}
            </div>
          `).join('');
        }
      });
    }
  }

  // Quick Inquiry Form -> Saves to Supabase (if configured) & Opens WhatsApp
  const inquiryForm = document.getElementById('quick-inquiry-form');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('customer-name').value.trim();
      const service = document.getElementById('service-type').value;
      const message = document.getElementById('customer-message').value.trim();

      if (typeof supabaseClient !== 'undefined' && supabaseClient) {
        await supabaseClient.from('inquiries').insert([{
          customer_name: name,
          service_type: service,
          message: message
        }]);
      }

      const text = `Hello Ahmed Decoration & Fancy Ceiling,%0A*Name:* ${encodeURIComponent(name)}%0A*Service:* ${encodeURIComponent(service)}%0A*Details:* ${encodeURIComponent(message)}`;
      window.open(`https://wa.me/923148483281?text=${text}`, '_blank', 'noopener,noreferrer');
    });
  }
});
