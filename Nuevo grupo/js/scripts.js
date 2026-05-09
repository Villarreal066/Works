function syncNavbarHeight() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;

  document.documentElement.style.setProperty(
    '--nav-height',
    nav.offsetHeight + 'px'
  );
}

window.addEventListener('load', syncNavbarHeight);
window.addEventListener('resize', syncNavbarHeight);

(function(){
  function adjustNavSpacer(){
    var nav = document.querySelector('.navbar');
    var spacer = document.getElementById('nav-spacer');
    if(!nav || !spacer) return;
    var h = Math.ceil(nav.getBoundingClientRect().height);
    spacer.style.height = h + 'px';
  }

  function setBrandAndFavicon(scrolled){
    var brand = document.getElementById('brand-icon');
    try{
      if(brand){
        var light = brand.getAttribute('data-favicon-light');
        var dark = brand.getAttribute('data-favicon-dark');
        if(scrolled && dark){ brand.src = dark; }
        else if(!scrolled && light){ brand.src = light; }
        else { /* fallback: keep existing src */ }
      }
    }catch(e){ console.warn(e); }

    var favLight = '/media/favicon.ico';
    var favDark = '/media/favicon.ico';
    var link = document.querySelector("link[rel~='icon']");
    if(!link){ link = document.createElement('link'); link.rel='icon'; document.head.appendChild(link); }
    var target = scrolled ? favDark : favLight;
    fetch(target, { method: 'HEAD' }).then(function(r){ if(r.ok){ link.href = target; } }).catch(function(){ /* ignore */ });
  }

  function checkScroll(){
    var nav = document.querySelector('.navbar');
    if(!nav) return;
    var scrolled = window.pageYOffset > 20;
    if(scrolled){
      if(!nav.classList.contains('navbar-scrolled')) nav.classList.add('navbar-scrolled');
    } else {
      nav.classList.remove('navbar-scrolled');
    }
    setBrandAndFavicon(scrolled);
  }

  document.addEventListener('DOMContentLoaded', function(){ adjustNavSpacer(); checkScroll(); });
  window.addEventListener('load', function(){ adjustNavSpacer(); checkScroll(); });
  window.addEventListener('resize', function(){ adjustNavSpacer(); checkScroll(); });
  window.addEventListener('scroll', checkScroll);

  var collapse = document.getElementById('navbar');
  if(collapse){
    collapse.addEventListener('shown.bs.collapse', function(){ adjustNavSpacer(); checkScroll(); });
    collapse.addEventListener('hidden.bs.collapse', function(){ adjustNavSpacer(); checkScroll(); });
  }
  (function(){
    document.addEventListener('click', function(e){
      var toggle = e.target.closest('.navbar-center .navbar-nav > li.dropdown > a.dropdown-toggle');
      if(!toggle) return;
      var dd = toggle.closest('li.dropdown');
      setTimeout(function(){
        if (toggle.getAttribute('aria-expanded') === 'true') { dd.classList.add('open'); } else { dd.classList.remove('open'); }
      }, 20);
    });
  })();
})();

(function(){
  document.addEventListener('click', function(e){
    var a = e.target.closest('.dropdown-menu > li > a, .btn, .navbar-center .navbar-nav > li > a');
    if(!a) return;
    var rect = a.getBoundingClientRect();
    var ripple = document.createElement('span');
    ripple.className = 'ripple';
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;
    var w = rect.width;
    var h = rect.height;
    var distTL = Math.hypot(x, y);
    var distTR = Math.hypot(w - x, y);
    var distBL = Math.hypot(x, h - y);
    var distBR = Math.hypot(w - x, h - y);
    var maxDist = Math.max(distTL, distTR, distBL, distBR);
    var size = Math.ceil(maxDist * 2);
    size = Math.min(size, Math.ceil(Math.max(window.innerWidth, window.innerHeight) * 1.2));
    ripple.style.width = size + 'px';
    ripple.style.height = size + 'px';
    ripple.style.left = (x - size/2) + 'px';
    ripple.style.top = (y - size/2) + 'px';
    if(a.classList.contains('anim-minecraft')) ripple.style.background = 'rgba(34,197,94,0.18)';
    else if(a.classList.contains('anim-bots')) ripple.style.background = 'rgba(99,102,241,0.16)';
    else if(a.classList.contains('btn-primary')) ripple.style.background = 'rgba(255,255,255,0.14)';
    else ripple.style.background = 'rgba(255,255,255,0.12)';
    try{ if (window.getComputedStyle(a).position === 'static') { a.style.position = 'relative'; } }catch(e){}
    a.appendChild(ripple);
    ripple.style.animation = 'ripple 520ms ease-out';
    setTimeout(function(){ if(ripple && ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 560);
  }, false);
})();

document.addEventListener("DOMContentLoaded", function () {
    fetch("/navbar.html")
        .then(response => {
            if (!response.ok) {
                throw new Error("includes = Navbar fallo al cargar");
            }
            return response.text();
        })
        .then(html => {
            const navbarContainer = document.getElementById("navbar-container");
            if (navbarContainer) {
                navbarContainer.innerHTML = html;
                applyTranslations();
            }
        })
        .catch(error => {
            console.error("includes = Navbar fallo al cargar:", error);
        });
});

document.addEventListener("DOMContentLoaded", () => {
  fetch("/footer.html")
    .then(res => res.text())
    .then(html => {
      const footerContainer = document.getElementById("footer-container");
      if (footerContainer) {
        footerContainer.innerHTML = html;
        applyTranslations();
      }
    })
    .catch(err => console.error("Error cargando footer:", err));
});

document.querySelectorAll(".hc-hero img").forEach(img => {
  img.addEventListener("contextmenu", e => e.preventDefault());
});

const line1El = document.getElementById("hc-hero-line-1");
const line2El = document.getElementById("hc-hero-line-2");

let heroTitles = heroTitlesByLang[currentLang] || heroTitlesByLang.es;
let typingTimeout = null;

let titleIndex = 0;
let charIndex = 0;
let isDeleting = false;

const typingSpeed = 70;
const deletingSpeed = 40;
const holdAfterTyping = 1400;

function updateHeroLanguage() {
    heroTitles = heroTitlesByLang[currentLang] || heroTitlesByLang.es;

    titleIndex = 0;
    charIndex = 0;
    isDeleting = false;

    line1El.textContent = "";
    line2El.textContent = heroTitles[0].line2;
    line2El.style.opacity = 1;
}

function typeLoop() {
    const current = heroTitles[titleIndex];
    const text = current.line1;

    if (!isDeleting) {
        line1El.textContent = text.slice(0, charIndex + 1);
        charIndex++;

        if (charIndex === text.length) {
            setTimeout(() => {
                isDeleting = true;
            }, holdAfterTyping);
        }
    } else {
        line1El.textContent = text.slice(0, charIndex - 1);
        charIndex--;

        if (charIndex === 0) {
            isDeleting = false;
            titleIndex = (titleIndex + 1) % heroTitles.length;

            line2El.style.opacity = 0;
            setTimeout(() => {
                line2El.textContent = heroTitles[titleIndex].line2;
                line2El.style.opacity = 1;
            }, 400);
        }
    }

    typingTimeout = setTimeout(
      typeLoop,
      isDeleting ? deletingSpeed : typingSpeed
    );
}

line1El.textContent = "";
line2El.textContent = heroTitles[0].line2;
line2El.style.opacity = 1;

function restartHeroTyping() {
  if (typingTimeout) {
    clearTimeout(typingTimeout);
    typingTimeout = null;
  }

  titleIndex = 0;
  charIndex = 0;
  isDeleting = false;

  line1El.textContent = "";
  line2El.textContent = heroTitles[0].line2;
  line2El.style.opacity = 1;

  typeLoop();
}

const featureCards = document.querySelectorAll('.hc-feature-card');
const featureTitle = document.querySelector('.hc-features-title');
const featureBadge = document.querySelector('.hc-features-title .hc-features-badge');

const featureObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        featureObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  }
);

// Cards
featureCards.forEach(card => {
  featureObserver.observe(card);
});

// Título
if (featureTitle) {
  featureObserver.observe(featureTitle);
}

// Badge
if (featureBadge) {
  featureObserver.observe(featureBadge);
}