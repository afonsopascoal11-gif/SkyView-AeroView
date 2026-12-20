/* ==========================================================================
   SkyView AeroView — site interactions
   Vanilla JavaScript, no dependencies. Loaded with `defer` on every page.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Header state, reading progress & back-to-top
     ------------------------------------------------------------------------ */
  var header = doc.getElementById('site-header');
  var progress = doc.querySelector('.scroll-progress');
  var toTop = doc.querySelector('.to-top');
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
    if (progress) {
      var max = root.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  onScroll();
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */
  var toggle = doc.querySelector('.nav-toggle');
  var menu = doc.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    if (header) header.classList.toggle('is-open', open);
    doc.body.classList.toggle('no-scroll', open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && menu.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------------------
     Pointer spotlight on cards (fine pointers only)
     ------------------------------------------------------------------------ */
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    Array.prototype.forEach.call(doc.querySelectorAll('.service-card, .price-card, .contact-card'), function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Portfolio: filter + lightbox (only present on portfolio.html)
     ------------------------------------------------------------------------ */
  var filterBtns = Array.prototype.slice.call(doc.querySelectorAll('.filter-btn'));
  var items = Array.prototype.slice.call(doc.querySelectorAll('.gallery-item'));
  var filterSummary = doc.getElementById('filter-summary');
  var currentFilter = 'all';

  function showItem(item, show) {
    item.hidden = !show;
  }

  function updateSummary(filter, count) {
    if (!filterSummary) return;
    if (filter === 'all') {
      filterSummary.textContent = 'Showing all ' + count + ' images';
    } else {
      var label = filter === 'places' ? 'Places' : 'Events';
      filterSummary.textContent = 'Showing ' + count + ' ' + label + ' images';
    }
  }

  function applyFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(function (btn) {
      var on = btn.getAttribute('data-filter') === filter;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    var visible = 0;
    items.forEach(function (item) {
      var show = filter === 'all' || item.getAttribute('data-category') === filter;
      showItem(item, show);
      item.classList.remove('is-entering');
      if (show) {
        visible += 1;
        if (!reduceMotion) {
          /* restart the entrance animation */
          void item.offsetWidth;
          item.classList.add('is-entering');
        }
      }
    });
    updateSummary(filter, visible);
  }

  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter'));
      });
    });
  }

  if (items.length) {
    items.forEach(function (item) {
      item.addEventListener('animationend', function (event) {
        if (event.animationName === 'tileIn') item.classList.remove('is-entering');
      });
    });
  }

  var lightbox = doc.getElementById('lightbox');
  if (lightbox && items.length) {
    var lbImg = doc.getElementById('lightbox-img');
    var lbTitle = doc.getElementById('lightbox-title');
    var lbCat = doc.getElementById('lightbox-cat');
    var lbCount = doc.getElementById('lightbox-count');
    var lbClose = lightbox.querySelector('.lightbox-close');
    var lbPrev = lightbox.querySelector('.lightbox-prev');
    var lbNext = lightbox.querySelector('.lightbox-next');
    var lbIndex = 0;
    var lastFocus = null;
    var closeTimer = null;

    var visibleItems = function () {
      return items.filter(function (item) {
        return currentFilter === 'all' || item.getAttribute('data-category') === currentFilter;
      });
    };

    var pad2 = function (n) { return ('0' + n).slice(-2); };

    var renderLightbox = function () {
      var list = visibleItems();
      if (!list.length) return;
      lbIndex = ((lbIndex % list.length) + list.length) % list.length;
      var item = list[lbIndex];
      var img = item.querySelector('img');
      var title = item.querySelector('.gallery-title');
      var cat = item.querySelector('.gallery-cat');
      lbImg.src = img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
      lbTitle.textContent = title ? title.textContent : '';
      lbCat.textContent = cat ? cat.textContent : '';
      lbCount.textContent = pad2(lbIndex + 1) + ' / ' + pad2(list.length);
    };

    var openLightbox = function (item) {
      var list = visibleItems();
      lbIndex = Math.max(0, list.indexOf(item));
      renderLightbox();
      window.clearTimeout(closeTimer);
      lastFocus = doc.activeElement;
      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      window.requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
        if (lbClose) lbClose.focus({ preventScroll: true });
        /* The overlay fades in from visibility:hidden, so confirm focus once the
           transition has started. */
        window.setTimeout(function () {
          if (lbClose && lightbox.classList.contains('is-open') && doc.activeElement !== lbClose && !lightbox.contains(doc.activeElement)) {
            lbClose.focus({ preventScroll: true });
          }
        }, 60);
      });
      doc.body.classList.add('no-scroll');
    };

    var closeLightbox = function () {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      doc.body.classList.remove('no-scroll');
      closeTimer = window.setTimeout(function () { lightbox.hidden = true; }, 320);
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };

    items.forEach(function (item) {
      var trigger = item.querySelector('.gallery-trigger');
      if (trigger) {
        trigger.addEventListener('click', function () { openLightbox(item); });
      }
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { lbIndex -= 1; renderLightbox(); });
    if (lbNext) lbNext.addEventListener('click', function () { lbIndex += 1; renderLightbox(); });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    doc.addEventListener('keydown', function (event) {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        lbIndex -= 1;
        renderLightbox();
      } else if (event.key === 'ArrowRight') {
        lbIndex += 1;
        renderLightbox();
      } else if (event.key === 'Tab') {
        var focusables = [lbClose, lbPrev, lbNext].filter(Boolean);
        var idx = focusables.indexOf(doc.activeElement);
        event.preventDefault();
        var next;
        if (event.shiftKey) {
          next = idx <= 0 ? focusables.length - 1 : idx - 1;
        } else {
          next = idx === -1 || idx === focusables.length - 1 ? 0 : idx + 1;
        }
        focusables[next].focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Booking form: prefill from links, validate, prepare WhatsApp / email
     A request is never sent automatically and is not a booking confirmation.
     ------------------------------------------------------------------------ */
  function setSelect(select, value) {
    if (!select || !value) return false;
    for (var i = 0; i < select.options.length; i += 1) {
      if (select.options[i].value === value) {
        select.value = value;
        return true;
      }
    }
    return false;
  }

  var serviceSelect = doc.getElementById('service');
  var durationSelect = doc.getElementById('duration');

  if (window.URLSearchParams) {
    var params = new URLSearchParams(window.location.search);
    setSelect(serviceSelect, params.get('service'));
    setSelect(durationSelect, params.get('duration'));
  }

  var form = doc.getElementById('booking-form');
  if (form) {
    var statusEl = doc.getElementById('form-status');
    var sendMethod = 'whatsapp';
    var requiredFields = [
      { id: 'full-name', message: 'Please enter your full name.' },
      { id: 'email', message: 'Please enter a valid email address.' },
      { id: 'service', message: 'Please choose a service.' },
      { id: 'duration', message: 'Please choose a duration.' },
      { id: 'location', message: 'Please tell us where the project takes place.' }
    ];
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var fieldWrap = function (el) {
      return el.closest ? el.closest('.field') : el.parentNode;
    };

    var markInvalid = function (el, invalid, message) {
      var wrap = fieldWrap(el);
      if (wrap) {
        wrap.classList.toggle('is-invalid', invalid);
        if (invalid) {
          var err = wrap.querySelector('.field-error');
          if (err && message) err.textContent = message;
        }
      }
      if (invalid) {
        el.setAttribute('aria-invalid', 'true');
      } else {
        el.removeAttribute('aria-invalid');
      }
    };

    var validateField = function (item) {
      var el = doc.getElementById(item.id);
      if (!el) return true;
      var value = (el.value || '').trim();
      var ok = value !== '';
      if (ok && item.id === 'email') ok = EMAIL_RE.test(value);
      markInvalid(el, !ok, item.message);
      return ok;
    };

    requiredFields.forEach(function (item) {
      var el = doc.getElementById(item.id);
      if (!el) return;
      var evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, function () {
        var wrap = fieldWrap(el);
        if (wrap && wrap.classList.contains('is-invalid')) validateField(item);
      });
    });

    form.querySelectorAll('[data-send]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sendMethod = btn.getAttribute('data-send') || 'whatsapp';
      });
    });

    var getValue = function (id) {
      var el = doc.getElementById(id);
      return el ? (el.value || '').trim() : '';
    };

    var showStatus = function (isError, html) {
      if (!statusEl) return;
      statusEl.classList.toggle('is-error', !!isError);
      statusEl.innerHTML = html;
      statusEl.classList.add('is-visible');
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var firstInvalid = null;
      requiredFields.forEach(function (item) {
        var ok = validateField(item);
        if (!ok && !firstInvalid) firstInvalid = doc.getElementById(item.id);
      });

      if (firstInvalid) {
        showStatus(true, '<strong>Please check the highlighted fields.</strong> A few required details are missing or need correcting before your request can be prepared.');
        firstInvalid.focus();
        return;
      }

      var data = {
        name: getValue('full-name'),
        email: getValue('email'),
        phone: getValue('phone'),
        service: getValue('service'),
        duration: getValue('duration'),
        date: getValue('date'),
        location: getValue('location'),
        message: getValue('message')
      };

      var lines = [
        'Hello SkyView AeroView! I would like to request a booking.',
        '',
        'Name: ' + data.name,
        'Email: ' + data.email
      ];
      if (data.phone) lines.push('Phone / WhatsApp: ' + data.phone);
      lines.push('Service: ' + data.service);
      lines.push('Preferred duration: ' + data.duration);
      if (data.date) lines.push('Preferred date: ' + data.date);
      lines.push('Location: ' + data.location);
      if (data.message) {
        lines.push('', 'Additional information:', data.message);
      }
      lines.push('', 'Thank you!');

      var text = lines.join('\n');
      var sender = (event.submitter && event.submitter.getAttribute('data-send')) || sendMethod;

      if (sender === 'email') {
        var subject = 'Booking request - ' + data.service + ' (' + data.duration + ')';
        var mailto = 'mailto:skyviewaeroview@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
        window.location.href = mailto;
        showStatus(false, '<strong>Your email request is ready to send.</strong> Your email app should open with the details filled in &mdash; press send there to deliver it. If nothing opened, email <a href="mailto:skyviewaeroview@gmail.com">skyviewaeroview@gmail.com</a> directly. This is a request only: your booking is confirmed once SkyView AeroView accepts it and the 50% deposit is received.');
      } else {
        var waUrl = 'https://wa.me/258878956680?text=' + encodeURIComponent(text);
        window.open(waUrl, '_blank', 'noopener');
        showStatus(false, '<strong>WhatsApp is ready with your request.</strong> If a new tab did not open, <a href="' + waUrl + '" target="_blank" rel="noopener">tap here to open WhatsApp</a>. Press send there to deliver it. This is a request only: your booking is confirmed once SkyView AeroView accepts it and the 50% deposit is received.');
      }
    });
  }
})();
