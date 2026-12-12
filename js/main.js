/* ==========================================================================
   Portfolio Interactive Features — Plain Vanilla ES6+ JavaScript
   ========================================================================== */

(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'portfolio-theme';
  const RECIPIENT_EMAIL = 'panganiban12345ict@gmail.com';

  /* ------------------------------------------------------------------------
     1. Footer Year
     Automatically keeps the copyright year up to date.
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Light / Dark Theme Toggle
     Reads saved choice from localStorage, otherwise respects OS preference.
     ------------------------------------------------------------------------ */
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeLabelEl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-label') : null;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let themeTransitionTimer = 0;

  function getSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    rootEl.setAttribute('data-theme', theme);

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#0a0a0a' : '#ffffff');
    }

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }

    if (themeLabelEl) {
      themeLabelEl.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  const initialTheme = getSavedTheme() || (systemDarkQuery.matches ? 'dark' : 'light');
  applyTheme(initialTheme);

  // Allow CSS transitions after initial theme paint finishes
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      rootEl.classList.remove('theme-preload');
    });
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

      if (!reducedMotionQuery.matches) {
        rootEl.classList.add('is-theme-transitioning');
        window.clearTimeout(themeTransitionTimer);
        themeTransitionTimer = window.setTimeout(() => {
          rootEl.classList.remove('is-theme-transitioning');
        }, 320);
      }

      applyTheme(nextTheme);
      saveTheme(nextTheme);
    });
  }

  systemDarkQuery.addEventListener('change', (event) => {
    if (!getSavedTheme()) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Menu
     Toggles the menu drawer and keeps aria-expanded synchronized.
     ------------------------------------------------------------------------ */
  const siteHeader = document.querySelector('.site-header');
  const menuToggleBtn = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function setMenuOpen(isOpen) {
    if (!menuToggleBtn || !primaryNav) return;
    primaryNav.classList.toggle('is-open', isOpen);
    menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
    menuToggleBtn.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  if (menuToggleBtn && primaryNav) {
    menuToggleBtn.addEventListener('click', () => {
      const currentlyOpen = menuToggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('is-open') &&
        siteHeader &&
        !siteHeader.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    if (siteHeader) {
      siteHeader.addEventListener('focusout', (event) => {
        if (!primaryNav.classList.contains('is-open')) return;
        const nextFocus = event.relatedTarget;
        if (nextFocus && !siteHeader.contains(nextFocus)) {
          setMenuOpen(false);
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768 && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Section Highlighting & Scrolled Header State
     Highlights the current section link in the navigation bar while scrolling,
     clears active states at #home, highlights #contact at the bottom, and
     toggles elevated frosted styling on .site-header once scrolled.
     ------------------------------------------------------------------------ */
  const observedSections = Array.from(document.querySelectorAll('main > section[id]'));

  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const targetId = link.getAttribute('href')?.replace('#', '');
      const isMatch = targetId === sectionId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateHeaderScrolledState() {
    if (!siteHeader) return;
    const scrollY = window.scrollY || window.pageYOffset;
    siteHeader.classList.toggle('is-scrolled', scrollY > 12);
  }

  function updateActiveNavFromViewport() {
    updateHeaderScrolledState();
    if (observedSections.length === 0) return;

    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 64;

    if (scrollY <= 40) {
      setActiveNavLink('home');
      return;
    }

    if (winHeight + scrollY >= docHeight - 8) {
      setActiveNavLink(observedSections[observedSections.length - 1].id);
      return;
    }

    const thresholdY = headerHeight + Math.min(140, winHeight * 0.22);
    let activeId = observedSections[0].id;

    for (const section of observedSections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        activeId = section.id;
      }
    }

    setActiveNavLink(activeId);
  }

  if (observedSections.length > 0) {
    let scrollTickPending = false;
    const scheduleNavUpdate = () => {
      if (scrollTickPending) return;
      scrollTickPending = true;
      window.requestAnimationFrame(() => {
        scrollTickPending = false;
        updateActiveNavFromViewport();
      });
    };

    if ('IntersectionObserver' in window) {
      const sectionObserver = new IntersectionObserver(scheduleNavUpdate, {
        rootMargin: '-64px 0px -25% 0px',
        threshold: [0, 0.25, 0.5, 0.75],
      });

      observedSections.forEach((section) => sectionObserver.observe(section));
    }

    window.addEventListener('scroll', scheduleNavUpdate, { passive: true });
    window.addEventListener('resize', scheduleNavUpdate);
    window.addEventListener('hashchange', scheduleNavUpdate);
    updateActiveNavFromViewport();
  }

  /* ------------------------------------------------------------------------
     5. Certificate Image Fallback & Accessible <dialog> Viewer
     Replaces missing certificate images with a clean card and lets users cycle
     through certificates inside the modal.
     ------------------------------------------------------------------------ */
  const certCards = Array.from(document.querySelectorAll('.cert-card'));

  certCards.forEach((card) => {
    const img = card.querySelector('.cert-img');
    const placeholder = card.querySelector('.cert-placeholder');
    if (!img || !placeholder) return;

    const showFallback = () => {
      img.hidden = true;
      placeholder.hidden = false;
      img.dataset.missing = 'true';
    };

    img.addEventListener('error', showFallback);
    img.addEventListener('load', () => {
      if (img.naturalWidth === 0) {
        showFallback();
      } else {
        img.hidden = false;
        placeholder.hidden = true;
        img.dataset.missing = 'false';
      }
    });

    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  });

  const certDialog = document.getElementById('cert-dialog');
  const certDialogMeta = certDialog ? certDialog.querySelector('.dialog-header > div') : null;
  const certDialogStage = certDialog ? certDialog.querySelector('.dialog-stage') : null;
  const certDialogTitle = document.getElementById('cert-dialog-title');
  const certDialogIssuer = document.getElementById('cert-dialog-issuer');
  const certDialogImg = document.getElementById('cert-dialog-img');
  const certDialogFallback = document.getElementById('cert-dialog-fallback');
  const certDialogFallbackTitle = document.getElementById('cert-dialog-fallback-title');
  const certDialogFallbackId = document.getElementById('cert-dialog-fallback-id');
  const certDialogFallbackPath = document.getElementById('cert-dialog-fallback-path');
  const certDialogLink = document.getElementById('cert-dialog-link');
  const certDialogCounter = document.getElementById('cert-dialog-counter');
  const certDialogStagePrevBtn = document.getElementById('cert-dialog-stage-prev');
  const certDialogStageNextBtn = document.getElementById('cert-dialog-stage-next');
  const certDialogCloseBtn = document.getElementById('cert-dialog-close');
  const certTriggers = Array.from(document.querySelectorAll('.cert-trigger, .cert-open-btn'));

  const certItems = certCards
    .map((card) => {
      const sourceTrigger = card.querySelector('.cert-trigger') || card.querySelector('.cert-open-btn');
      if (!sourceTrigger) return null;
      const cardImg = card.querySelector('.cert-img');
      const cardImgSrc = cardImg
        ? cardImg.currentSrc || (typeof cardImg.getAttribute === 'function' ? cardImg.getAttribute('src') : cardImg.src)
        : '';
      return {
        card,
        title: sourceTrigger.dataset.certTitle || 'Certificate',
        issuer: sourceTrigger.dataset.certIssuer || 'Issued by SoloLearn',
        certId: sourceTrigger.dataset.certId || '',
        imgPath: cardImgSrc || sourceTrigger.dataset.certImg || '',
        verifyUrl: sourceTrigger.dataset.certUrl || 'https://www.sololearn.com/',
      };
    })
    .filter(Boolean);

  let lastFocusedTrigger = null;
  let currentCertIndex = 0;
  let hasPreloadedCerts = false;
  let activeCertGhost = null;
  let certEnterTimer = 0;
  let certGhostTimer = 0;
  let certMetaTimer = 0;

  function preloadCertificates() {
    if (hasPreloadedCerts || typeof Image !== 'function') return;
    hasPreloadedCerts = true;
    certItems.forEach((item) => {
      if (!item.imgPath) return;
      const preloader = new Image();
      preloader.src = item.imgPath;
    });
  }

  function clearCertificateSlideEffects() {
    window.clearTimeout(certEnterTimer);
    window.clearTimeout(certGhostTimer);
    window.clearTimeout(certMetaTimer);

    if (activeCertGhost && activeCertGhost.parentNode) {
      activeCertGhost.parentNode.removeChild(activeCertGhost);
    }
    activeCertGhost = null;

    if (certDialogImg) {
      certDialogImg.classList.remove('is-entering-next', 'is-entering-prev');
    }
    if (certDialogMeta) {
      certDialogMeta.classList.remove('is-switching');
    }
    if (certDialogCounter) {
      certDialogCounter.classList.remove('is-switching');
    }
  }

  function triggerCertificateSlide(direction) {
    if (!direction || reducedMotionQuery.matches) return;

    const enterClass = direction === 'next' ? 'is-entering-next' : 'is-entering-prev';
    const leaveClass = direction === 'next' ? 'is-leaving-next' : 'is-leaving-prev';

    if (certDialogImg) {
      certDialogImg.classList.remove('is-entering-next', 'is-entering-prev');
      void certDialogImg.offsetWidth;
      certDialogImg.classList.add(enterClass);
      certEnterTimer = window.setTimeout(() => {
        if (certDialogImg) {
          certDialogImg.classList.remove('is-entering-next', 'is-entering-prev');
        }
      }, 300);
    }

    if (activeCertGhost && certDialogStage) {
      activeCertGhost.classList.add(leaveClass);
      const ghostRef = activeCertGhost;
      certGhostTimer = window.setTimeout(() => {
        if (ghostRef.parentNode) {
          ghostRef.parentNode.removeChild(ghostRef);
        }
        if (activeCertGhost === ghostRef) {
          activeCertGhost = null;
        }
      }, 260);
    }

    [certDialogMeta, certDialogCounter].forEach((el) => {
      if (!el) return;
      el.classList.remove('is-switching');
      void el.offsetWidth;
      el.classList.add('is-switching');
    });

    certMetaTimer = window.setTimeout(() => {
      if (certDialogMeta) certDialogMeta.classList.remove('is-switching');
      if (certDialogCounter) certDialogCounter.classList.remove('is-switching');
    }, 240);
  }

  function showDialogFallback(title, certId, imgPath) {
    if (!certDialogImg || !certDialogFallback) return;
    certDialogImg.hidden = true;
    certDialogImg.removeAttribute('src');
    certDialogFallback.hidden = false;
    if (certDialogFallbackTitle) {
      certDialogFallbackTitle.textContent = `${title} Certificate`;
    }
    if (certDialogFallbackId) {
      certDialogFallbackId.textContent = `Credential ID: ${certId}`;
    }
    if (certDialogFallbackPath) {
      certDialogFallbackPath.textContent = `Image file expected at ${imgPath}`;
    }
  }

  function updateCertificateNavState() {
    const isFirst = currentCertIndex <= 0;
    const isLast = currentCertIndex >= certItems.length - 1;

    if (certDialogStagePrevBtn) {
      certDialogStagePrevBtn.classList.toggle('is-edge-hidden', isFirst);
      certDialogStagePrevBtn.disabled = isFirst;
      certDialogStagePrevBtn.setAttribute('aria-hidden', String(isFirst));
      certDialogStagePrevBtn.tabIndex = isFirst ? -1 : 0;
    }
    if (certDialogStageNextBtn) {
      certDialogStageNextBtn.classList.toggle('is-edge-hidden', isLast);
      certDialogStageNextBtn.disabled = isLast;
      certDialogStageNextBtn.setAttribute('aria-hidden', String(isLast));
      certDialogStageNextBtn.tabIndex = isLast ? -1 : 0;
    }

    if (isFirst && document.activeElement === certDialogStagePrevBtn) {
      const nextTarget = !isLast ? certDialogStageNextBtn : certDialogCloseBtn;
      if (nextTarget && typeof nextTarget.focus === 'function') nextTarget.focus();
    } else if (isLast && document.activeElement === certDialogStageNextBtn) {
      const prevTarget = !isFirst ? certDialogStagePrevBtn : certDialogCloseBtn;
      if (prevTarget && typeof prevTarget.focus === 'function') prevTarget.focus();
    }
  }

  function renderCertificateByIndex(index, direction = null) {
    if (certItems.length === 0) return;

    const nextIndex = Math.max(0, Math.min(certItems.length - 1, index));
    const slideDir = direction === 'next' || direction === 'prev' ? direction : null;

    clearCertificateSlideEffects();

    if (
      slideDir &&
      !reducedMotionQuery.matches &&
      certDialogStage &&
      certDialogImg &&
      !certDialogImg.hidden &&
      certDialogImg.src &&
      typeof certDialogImg.cloneNode === 'function'
    ) {
      const ghost = certDialogImg.cloneNode(false);
      ghost.removeAttribute('id');
      ghost.className = 'dialog-img dialog-img-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      if (typeof certDialogStage.appendChild === 'function') {
        certDialogStage.appendChild(ghost);
        activeCertGhost = ghost;
      }
    }

    currentCertIndex = nextIndex;
    const item = certItems[currentCertIndex];

    if (certDialogTitle) certDialogTitle.textContent = item.title;
    if (certDialogIssuer) {
      certDialogIssuer.textContent = item.certId
        ? `${item.issuer} · ID: ${item.certId}`
        : item.issuer;
    }
    if (certDialogLink) certDialogLink.href = item.verifyUrl;
    if (certDialogCounter) {
      certDialogCounter.textContent = `${currentCertIndex + 1} / ${certItems.length}`;
    }

    updateCertificateNavState();

    const cardImg = item.card.querySelector('.cert-img');
    const isCardImgLoaded =
      cardImg && cardImg.dataset.missing !== 'true' && cardImg.complete && cardImg.naturalWidth > 0;

    if (isCardImgLoaded && certDialogImg && certDialogFallback) {
      certDialogFallback.hidden = true;
      certDialogImg.alt = `${item.title} certificate issued by SoloLearn for Prince T. Panganiban`;
      certDialogImg.src = item.imgPath;
      certDialogImg.hidden = false;
      certDialogImg.onerror = () => showDialogFallback(item.title, item.certId, item.imgPath);
      if (slideDir) {
        triggerCertificateSlide(slideDir);
      }
    } else {
      clearCertificateSlideEffects();
      showDialogFallback(item.title, item.certId, item.imgPath);
    }
  }

  function openCertificateModal(trigger) {
    if (!certDialog || typeof certDialog.showModal !== 'function') return;

    preloadCertificates();
    lastFocusedTrigger = trigger;
    const card = trigger.closest('.cert-card');
    const matchedIndex = certItems.findIndex((item) => item.card === card);
    clearCertificateSlideEffects();
    renderCertificateByIndex(matchedIndex >= 0 ? matchedIndex : 0, null);

    certDialog.showModal();
    if (typeof certDialog.focus === 'function') {
      certDialog.focus({ preventScroll: true });
    }
  }

  function closeCertificateModal() {
    if (certDialog && certDialog.open) {
      clearCertificateSlideEffects();
      certDialog.close();
    }
  }

  if (certDialog) {
    certTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => openCertificateModal(trigger));
    });

    if (certDialogStagePrevBtn) {
      certDialogStagePrevBtn.addEventListener('click', () => {
        if (currentCertIndex > 0) {
          renderCertificateByIndex(currentCertIndex - 1, 'prev');
        }
      });
    }

    if (certDialogStageNextBtn) {
      certDialogStageNextBtn.addEventListener('click', () => {
        if (currentCertIndex < certItems.length - 1) {
          renderCertificateByIndex(currentCertIndex + 1, 'next');
        }
      });
    }

    if (certDialogCloseBtn) {
      certDialogCloseBtn.addEventListener('click', closeCertificateModal);
    }

    certDialog.addEventListener('keydown', (event) => {
      if (!certDialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (currentCertIndex > 0) {
          renderCertificateByIndex(currentCertIndex - 1, 'prev');
        }
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (currentCertIndex < certItems.length - 1) {
          renderCertificateByIndex(currentCertIndex + 1, 'next');
        }
      }
    });

    // Swipe left/right support on touch devices inside the certificate stage
    if (certDialogStage) {
      let touchStartX = 0;
      let touchStartY = 0;
      let isTrackingSwipe = false;

      certDialogStage.addEventListener(
        'touchstart',
        (event) => {
          if (!event.touches || event.touches.length !== 1) {
            isTrackingSwipe = false;
            return;
          }
          touchStartX = event.touches[0].clientX;
          touchStartY = event.touches[0].clientY;
          isTrackingSwipe = true;
        },
        { passive: true }
      );

      certDialogStage.addEventListener(
        'touchend',
        (event) => {
          if (!isTrackingSwipe || !event.changedTouches || event.changedTouches.length === 0) {
            return;
          }
          isTrackingSwipe = false;
          const dx = event.changedTouches[0].clientX - touchStartX;
          const dy = event.changedTouches[0].clientY - touchStartY;

          if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

          if (dx < 0 && currentCertIndex < certItems.length - 1) {
            renderCertificateByIndex(currentCertIndex + 1, 'next');
          } else if (dx > 0 && currentCertIndex > 0) {
            renderCertificateByIndex(currentCertIndex - 1, 'prev');
          }
        },
        { passive: true }
      );
    }

    // Close when clicking the backdrop area outside the dialog panel
    certDialog.addEventListener('click', (event) => {
      if (event.target === certDialog) {
        closeCertificateModal();
      }
    });

    // Restore focus to whichever button opened the modal
    certDialog.addEventListener('close', () => {
      clearCertificateSlideEffects();
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
      lastFocusedTrigger = null;
    });
  }

  /* ------------------------------------------------------------------------
     6. Accessible Contact Form Validation + Prefilled mailto: Launcher
     Validates name, email, and message (>= 10 characters) without a backend.
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const messageHintEl = document.getElementById('contact-message-hint');
  const formStatusEl = document.getElementById('form-status');

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function updateMessageHint() {
    if (!messageInput || !messageHintEl) return;
    const len = messageInput.value.trim().length;
    if (len === 0) {
      messageHintEl.textContent = 'At least 10 characters.';
    } else if (len < 10) {
      const remaining = 10 - len;
      messageHintEl.textContent = `${remaining} more ${remaining === 1 ? 'character' : 'characters'} needed (${len}/10).`;
    } else {
      messageHintEl.textContent = `Minimum length met (${len} characters).`;
    }
  }

  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return;

    const describedBy = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter(Boolean);
    if (!describedBy.includes(errorId)) {
      describedBy.push(errorId);
    }
    input.setAttribute('aria-describedby', describedBy.join(' '));

    if (message) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      input.setAttribute('aria-invalid', 'false');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function validateName() {
    const value = nameInput ? nameInput.value.trim() : '';
    if (!value) {
      setFieldError(nameInput, 'contact-name-error', 'Please enter your name.');
      return false;
    }
    setFieldError(nameInput, 'contact-name-error', '');
    return true;
  }

  function validateEmail() {
    const value = emailInput ? emailInput.value.trim() : '';
    if (!value) {
      setFieldError(emailInput, 'contact-email-error', 'Please enter your email address.');
      return false;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setFieldError(emailInput, 'contact-email-error', 'Please enter a valid email address.');
      return false;
    }
    setFieldError(emailInput, 'contact-email-error', '');
    return true;
  }

  function validateMessage() {
    const value = messageInput ? messageInput.value.trim() : '';
    if (value.length < 10) {
      setFieldError(
        messageInput,
        'contact-message-error',
        'Please enter a message of at least 10 characters.'
      );
      return false;
    }
    setFieldError(messageInput, 'contact-message-error', '');
    return true;
  }

  if (contactForm && nameInput && emailInput && messageInput) {
    updateMessageHint();

    // Re-validate individual fields once an error has been shown
    nameInput.addEventListener('input', () => {
      if (nameInput.getAttribute('aria-invalid') === 'true') validateName();
    });

    emailInput.addEventListener('input', () => {
      if (emailInput.getAttribute('aria-invalid') === 'true') validateEmail();
    });

    messageInput.addEventListener('input', () => {
      updateMessageHint();
      if (messageInput.getAttribute('aria-invalid') === 'true') validateMessage();
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (formStatusEl) {
        formStatusEl.hidden = true;
        formStatusEl.textContent = '';
      }

      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isMessageValid = validateMessage();

      if (!isNameValid) {
        nameInput.focus();
        return;
      }
      if (!isEmailValid) {
        emailInput.focus();
        return;
      }
      if (!isMessageValid) {
        messageInput.focus();
        return;
      }

      const senderName = nameInput.value.trim();
      const senderEmail = emailInput.value.trim();
      const senderMessage = messageInput.value.trim();

      const subjectText = `Portfolio Inquiry from ${senderName}`;
      const bodyText = `Name: ${senderName}\nEmail: ${senderEmail}\n\nMessage:\n${senderMessage}`;
      const subject = encodeURIComponent(subjectText);
      const body = encodeURIComponent(bodyText);
      const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${body}`;
      const clipboardPayload = `To: ${RECIPIENT_EMAIL}\nSubject: ${subjectText}\n\n${bodyText}`;

      if (formStatusEl) {
        formStatusEl.textContent = '';

        const statusNote = document.createElement('span');
        statusNote.textContent = 'Opening your email app with a prefilled message.';
        formStatusEl.appendChild(statusNote);

        const fallbackLink = document.createElement('a');
        fallbackLink.href = mailtoUrl;
        fallbackLink.textContent = 'Open email app';
        formStatusEl.appendChild(fallbackLink);

        const copyMsgBtn = document.createElement('button');
        copyMsgBtn.type = 'button';
        copyMsgBtn.className = 'btn btn-secondary btn-sm';
        copyMsgBtn.textContent = 'Copy message';
        copyMsgBtn.addEventListener('click', async () => {
          const copied = await copyTextToClipboard(clipboardPayload);
          copyMsgBtn.textContent = copied ? 'Copied!' : 'Copy failed';
          window.setTimeout(() => {
            copyMsgBtn.textContent = 'Copy message';
          }, 2400);
        });
        formStatusEl.appendChild(copyMsgBtn);

        formStatusEl.hidden = false;
      }

      window.location.href = mailtoUrl;
    });
  }

  /* ------------------------------------------------------------------------
     7. Contact Utilities: Copy Email & Print / Save PDF
     Provides clipboard copy feedback and invokes the print resume stylesheet.
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailStatus = document.getElementById('copy-email-status');
  const printResumeBtn = document.getElementById('print-resume-btn');
  let copyResetTimer = null;

  function fallbackCopyText(text) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    helper.style.pointerEvents = 'none';
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    document.body.removeChild(helper);
    return copied;
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return fallbackCopyText(text);
      }
    }
    return fallbackCopyText(text);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const emailToCopy = copyEmailBtn.dataset.email || RECIPIENT_EMAIL;
      const copied = await copyTextToClipboard(emailToCopy);

      if (copyResetTimer) {
        window.clearTimeout(copyResetTimer);
      }

      if (copied) {
        copyEmailBtn.textContent = 'Copied!';
        copyEmailBtn.setAttribute('aria-label', 'Email address copied to clipboard');
        if (copyEmailStatus) {
          copyEmailStatus.textContent = `Copied ${emailToCopy} to clipboard.`;
          copyEmailStatus.hidden = false;
        }
      } else if (copyEmailStatus) {
        copyEmailStatus.textContent = `Copy unavailable — email: ${emailToCopy}`;
        copyEmailStatus.hidden = false;
      }

      copyResetTimer = window.setTimeout(() => {
        copyEmailBtn.textContent = 'Copy email';
        copyEmailBtn.removeAttribute('aria-label');
        if (copyEmailStatus) {
          copyEmailStatus.hidden = true;
          copyEmailStatus.textContent = '';
        }
      }, 2400);
    });
  }

  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     8. Accessible Scroll-Reveal Transitions
     Defaults to visible without JS and disables under prefers-reduced-motion.
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));

  if (revealElements.length > 0 && 'IntersectionObserver' in window && !reducedMotionQuery.matches) {
    const viewportCut = window.innerHeight * 0.92;

    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      el.setAttribute('data-reveal', rect.top <= viewportCut ? 'visible' : 'hidden');
    });

    rootEl.classList.add('js-reveal');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealElements.forEach((el) => {
      if (el.getAttribute('data-reveal') === 'hidden') {
        revealObserver.observe(el);
      }
    });

    reducedMotionQuery.addEventListener('change', (event) => {
      if (event.matches) {
        revealElements.forEach((el) => el.setAttribute('data-reveal', 'visible'));
        revealObserver.disconnect();
      }
    });
  }
})();
