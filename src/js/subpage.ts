import { createIcons, icons } from 'lucide';

function initSubpage(): void {
  createIcons({ icons });

  const leftPill = document.getElementById('header-left-pill');
  const moreBtn = document.getElementById('header-more-btn');
  const moreMenu = document.getElementById('header-more-menu');

  if (leftPill) {
    const updateCompact = () => {
      const isCompact = window.scrollY > 40;
      leftPill.classList.toggle('is-compact', isCompact);
      if (isCompact && moreMenu) {
        moreMenu.classList.remove('is-open');
        moreBtn?.setAttribute('aria-expanded', 'false');
      }
    };
    window.addEventListener('scroll', updateCompact, { passive: true });
    updateCompact();
  }

  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = moreMenu.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!moreMenu.contains(e.target as Node) && e.target !== moreBtn) {
        moreMenu.classList.remove('is-open');
        moreBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSubpage);
} else {
  initSubpage();
}
