document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.getElementById('nav-list');
  if (toggle && navList) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      navList.style.display = open ? '' : 'flex';
    });
  }

  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    if (link.href === location.href || link.href === location.pathname || link.getAttribute('href') === location.pathname.split('/').pop()) {
      link.classList.add('active');
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 700 && navList) navList.style.display = 'flex';
  });
});
