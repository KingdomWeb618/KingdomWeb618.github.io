(() => {
  const contacts = document.querySelectorAll('.profile-contact');
  let active;
  let pinned = false;
  let hoverTimer;

  function position() {
    if (!active) return;
    const row = active.parentElement.getBoundingClientRect();
    const trigger = active.querySelector('summary').getBoundingClientRect();
    const panel = active.querySelector('.contact-popover');
    active.style.setProperty('--tip', (trigger.left + trigger.width / 2 - row.left - row.width / 2) + 'px');
    active.toggleAttribute('data-below', row.top < panel.offsetHeight + 16 && innerHeight - row.bottom > row.top);
  }

  function close() {
    clearTimeout(hoverTimer);
    if (active) active.open = false;
    active = null;
    pinned = false;
  }

  function show(contact, pin) {
    close();
    active = contact;
    pinned = pin;
    active.open = true;
    position();
  }

  for (const contact of contacts) {
    const trigger = contact.querySelector('summary');
    contact.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || pinned) return;
      clearTimeout(hoverTimer);
      if (active === contact) return;
      // Crossing the neighboring icon on the way to a link should not switch panels.
      if (active) hoverTimer = setTimeout(() => show(contact, false), 150);
      else show(contact, false);
    });
    contact.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse' || pinned) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(close, 200);
    });
    // A click pins the hover preview so the link stays available.
    trigger.addEventListener('click', event => {
      event.preventDefault();
      if (active === contact && pinned) close();
      else show(contact, true);
    });
  }

  function closeOutside(event) {
    if (active && !active.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active) return;
    if (active.contains(document.activeElement)) active.querySelector('summary').focus();
    close();
  });
  window.addEventListener('resize', position);
  window.addEventListener('scroll', position, {passive: true});
})();
