(() => {
  'use strict';

  const STORAGE_KEYS = {
    lang: 'steady-site-lang',
    pilot: 'steady-pilot-checklist-v1',
  };

  /* ---------------- 1. Scroll progress & sticky topbar ---------------- */
  const progressBar = document.querySelector('.scroll-progress');
  const topbar = document.querySelector('.topbar');
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (topbar) topbar.classList.toggle('scrolled', y > 10);
    if (progressBar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = h > 0 ? `${Math.min(100, (y / h) * 100)}%` : '0%';
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- 2. Scroll reveal animations ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' },
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------------- 3. Copy to clipboard buttons ---------------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(text);
        btn.classList.add('copied');
        btn.textContent = btn.getAttribute('data-copied-label') || 'Copied ✓';
      } catch {
        btn.textContent = 'Copy manually';
      }
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.textContent = original;
      }, 1800);
    });
  });

  /* ---------------- 4. Hero breathing mark interactive cue ---------------- */
  const heroMark = document.getElementById('hero-mark');
  const heroCaption = document.getElementById('hero-mark-caption');
  const cuesEn = [
    'steady, at your pace',
    'pause · notice · one step',
    'feet on the floor',
    'no streaks, no rush',
    'name one small need',
  ];
  const cuesAr = [
    'بهدوء، وعلى إيقاعك',
    'وقفة · لاحظ · خطوة واحدة',
    'قدماك ثابتتان على الأرض',
    'بلا سلاسل يومية ولا استعجال',
    'سمِّ احتياجًا صغيرًا واحدًا',
  ];
  let cueIndex = 0;

  const updateHeroCue = () => {
    if (!heroCaption) return;
    const isAr = document.documentElement.lang === 'ar';
    heroCaption.textContent = (isAr ? cuesAr : cuesEn)[cueIndex % cuesEn.length];
  };

  if (heroMark) {
    heroMark.addEventListener('click', () => {
      cueIndex = (cueIndex + 1) % cuesEn.length;
      updateHeroCue();
      heroMark.classList.remove('pulsed');
      void heroMark.offsetWidth;
      heroMark.classList.add('pulsed');
      setTimeout(() => heroMark.classList.remove('pulsed'), 650);
    });
  }

  /* ---------------- 5. Sandbox tabs ---------------- */
  const tabs = document.querySelectorAll('.sandbox-tab');
  const panels = document.querySelectorAll('.sandbox-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('aria-controls');
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      panels.forEach((p) => p.classList.toggle('active', p.id === target));
    });
  });

  /* ---------------- 6. Interactive Needs vs wants sorter ---------------- */
  const sorterInput = document.getElementById('sorter-input');
  const sorterFeedback = document.getElementById('sorter-feedback');
  const sorterReset = document.getElementById('sorter-reset');
  const bucketFeedback = {
    need: {
      en: 'Saved under Need — fair to name clearly and bring into calm care.',
      ar: 'أُضيف إلى «احتياج» — من العدل أن تسمّيه بوضوح وتعتني به بهدوء.',
    },
    want: {
      en: 'Saved under Want — welcome to keep without forcing it to happen right now.',
      ar: 'أُضيف إلى «رغبة» — يمكنك الاحتفاظ به دون أن تضغط على نفسك الآن.',
    },
    notmine: {
      en: 'Saved under Not mine — you are allowed to set this down and step back.',
      ar: 'أُضيف إلى «ليس مسؤوليتي» — يحق لك أن تضعه جانبًا وتبتعد قليلًا.',
    },
  };

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (sorterInput) {
        sorterInput.value = btn.getAttribute('data-preset') || '';
        sorterInput.focus();
      }
    });
  });

  const refreshBucketCounts = () => {
    ['need', 'want', 'notmine'].forEach((b) => {
      const list = document.getElementById(`bucket-${b}`);
      const count = document.getElementById(`count-${b}`);
      if (list && count) count.textContent = String(list.children.length);
    });
  };

  document.querySelectorAll('.bucket-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bucket = btn.getAttribute('data-bucket');
      const text = sorterInput ? sorterInput.value.trim() : '';
      const isAr = document.documentElement.lang === 'ar';
      if (!text) {
        if (sorterFeedback) {
          sorterFeedback.textContent = isAr
            ? 'اكتب فكرة قصيرة أو اختر مثالًا بالأعلى أولًا.'
            : 'Type a short fictional thought or pick an example above first.';
        }
        return;
      }
      const list = document.getElementById(`bucket-${bucket}`);
      if (list) {
        const item = document.createElement('div');
        item.className = 'bucket-item';
        item.textContent = text;
        list.prepend(item);
        if (list.children.length > 3) list.removeChild(list.lastChild);
      }
      if (sorterInput) sorterInput.value = '';
      if (sorterFeedback && bucketFeedback[bucket]) {
        sorterFeedback.textContent = isAr ? bucketFeedback[bucket].ar : bucketFeedback[bucket].en;
      }
      refreshBucketCounts();
    });
  });

  if (sorterReset) {
    sorterReset.addEventListener('click', () => {
      ['need', 'want', 'notmine'].forEach((b) => {
        const list = document.getElementById(`bucket-${b}`);
        if (list) list.innerHTML = '';
      });
      refreshBucketCounts();
      if (sorterFeedback) {
        sorterFeedback.textContent =
          document.documentElement.lang === 'ar'
            ? 'تم المسح. لا يُحفظ أي شيء خارج هذه الصفحة.'
            : 'Cleared. Nothing typed here leaves your browser.';
      }
    });
  }

  /* ---------------- 7. Interactive grounding breath timer ---------------- */
  const timerFill = document.getElementById('timer-fill');
  const timerCount = document.getElementById('timer-count');
  const timerPhase = document.getElementById('timer-phase');
  const timerStart = document.getElementById('timer-start');
  const timerReset = document.getElementById('timer-reset');
  const TOTAL_SECS = 24; // 2 calm cycles of 4-4-4
  const CIRC = 2 * Math.PI * 84;
  let remaining = TOTAL_SECS;
  let timerId = null;

  if (timerFill) {
    timerFill.setAttribute('stroke-dasharray', String(CIRC));
    timerFill.setAttribute('stroke-dashoffset', '0');
  }

  const phaseFor = (secLeft) => {
    const elapsed = TOTAL_SECS - secLeft;
    const step = elapsed % 12;
    const isAr = document.documentElement.lang === 'ar';
    if (secLeft === 0) return isAr ? 'أحسنت — خذ لحظتك' : 'Done — take a breath';
    if (step < 4) return isAr ? 'شهيق هادئ' : 'Breathe in';
    if (step < 8) return isAr ? 'ثبّت برفق' : 'Hold gently';
    return isAr ? 'زفير بطيء' : 'Let it out';
  };

  const renderTimer = () => {
    if (timerCount) timerCount.textContent = `${remaining}s`;
    if (timerFill) {
      const offset = CIRC * (1 - remaining / TOTAL_SECS);
      timerFill.setAttribute('stroke-dashoffset', String(offset));
    }
    if (timerPhase) timerPhase.textContent = phaseFor(remaining);
  };

  if (timerStart) {
    timerStart.addEventListener('click', () => {
      const isAr = document.documentElement.lang === 'ar';
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        timerStart.textContent = isAr ? 'استمرار' : 'Resume';
        return;
      }
      if (remaining === 0) remaining = TOTAL_SECS;
      renderTimer();
      timerStart.textContent = isAr ? 'إيقاف مؤقت' : 'Pause';
      timerId = setInterval(() => {
        remaining -= 1;
        renderTimer();
        if (remaining <= 0) {
          clearInterval(timerId);
          timerId = null;
          timerStart.textContent = isAr ? 'ابدأ من جديد' : 'Start again';
        }
      }, 1000);
    });
  }

  if (timerReset) {
    timerReset.addEventListener('click', () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      remaining = TOTAL_SECS;
      renderTimer();
      if (timerStart) {
        timerStart.textContent = document.documentElement.lang === 'ar' ? 'ابدأ' : 'Start';
      }
    });
  }

  /* ---------------- 8. Lock-screen reminder preview ---------------- */
  const notifTitle = document.getElementById('notif-title');
  const notifBody = document.getElementById('notif-body');
  const notifNext = document.getElementById('notif-next');
  const visPrivate = document.getElementById('vis-private');
  const visUnlocked = document.getElementById('vis-unlocked');
  const reminders = [
    {
      enTitle: 'Steady',
      enBody: 'A quiet pause is here whenever you want it.',
      arTitle: 'Steady',
      arBody: 'وقفة هادئة بانتظارك وقتما أردت.',
    },
    {
      enTitle: 'Steady',
      enBody: 'Hard day? One honest sentence is enough.',
      arTitle: 'Steady',
      arBody: 'يوم صعب؟ جملة صادقة واحدة تكفي.',
    },
    {
      enTitle: 'Steady',
      enBody: 'Midday anchor: unclench your jaw and check one need.',
      arTitle: 'Steady',
      arBody: 'مِرساة منتصف اليوم: أرخِ فكّك وتفقد احتياجًا واحدًا.',
    },
  ];
  let remIdx = 0;
  let lockHidden = true;

  const renderReminder = () => {
    if (!notifTitle || !notifBody) return;
    const isAr = document.documentElement.lang === 'ar';
    const r = reminders[remIdx];
    if (lockHidden) {
      notifTitle.textContent = 'Steady';
      notifBody.textContent = isAr ? 'محتوى خاص — افتح الهاتف للقراءة.' : 'Private reminder — unlock to view.';
    } else {
      notifTitle.textContent = isAr ? r.arTitle : r.enTitle;
      notifBody.textContent = isAr ? r.arBody : r.enBody;
    }
  };

  if (notifNext) {
    notifNext.addEventListener('click', () => {
      remIdx = (remIdx + 1) % reminders.length;
      lockHidden = false;
      if (visPrivate) visPrivate.classList.remove('active');
      if (visUnlocked) visUnlocked.classList.add('active');
      renderReminder();
    });
  }
  if (visPrivate) {
    visPrivate.addEventListener('click', () => {
      lockHidden = true;
      visPrivate.classList.add('active');
      if (visUnlocked) visUnlocked.classList.remove('active');
      renderReminder();
    });
  }
  if (visUnlocked) {
    visUnlocked.addEventListener('click', () => {
      lockHidden = false;
      visUnlocked.classList.add('active');
      if (visPrivate) visPrivate.classList.remove('active');
      renderReminder();
    });
  }

  /* ---------------- 9. Interactive Feature Filter ---------------- */
  const filterBtns = document.querySelectorAll('[data-filter]');
  const featureCards = document.querySelectorAll('.feature-card[data-cat]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      featureCards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  /* ---------------- 10. Interactive Mode selector ---------------- */
  const modeCards = document.querySelectorAll('.mode-card[data-mode]');
  const modeWhen = document.getElementById('mode-when');
  const modeStep = document.getElementById('mode-step');
  const modeData = {
    ground: {
      enWhen: 'Things feel repetitive, stuck, or heavy.',
      enStep: 'Change one small physical detail — open a window, drink water, or write three words.',
      arWhen: 'حين تشعر بالتكرار أو الثقل أو الثبات في مكان واحد.',
      arStep: 'غيّر تفصيلًا بسيطًا واحدًا — افتح نافذة، اشرب ماءً، أو اكتب ثلاث كلمات.',
    },
    flow: {
      enWhen: 'Emotions feel loud or there is too much at once.',
      enStep: 'Pause without fixing. Sort one thought into Need, Want, or Not mine.',
      arWhen: 'حين تبدو المشاعر مرتفعة أو متزاحمة.',
      arStep: 'توقف دون استعجال للحل. صَنِّف فكرة واحدة إلى احتياج أو رغبة أو ليس مسؤوليتي.',
    },
    spark: {
      enWhen: 'You have energy to start — or effort is turning into burnout.',
      enStep: 'Pick a 5-minute action and stop while it still feels steady.',
      arWhen: 'حين تكون لديك طاقة للبداية — أو يتحول الجهد إلى إنهاك.',
      arStep: 'اختر خطوة مدتها 5 دقائق وتوقف قبل أن تستنزف نفسك.',
    },
    space: {
      enWhen: 'You are drifting or overwhelmed by other people’s expectations.',
      enStep: 'Step back for one honest line in your private journal.',
      arWhen: 'حين تتشتت أو تثقل عليك توقعات الآخرين.',
      arStep: 'ابتعد قليلًا واكتب سطرًا صادقًا واحدًا في دفترك الخاص.',
    },
  };

  let activeMode = 'ground';
  const renderMode = () => {
    const d = modeData[activeMode];
    if (!d || !modeWhen || !modeStep) return;
    const isAr = document.documentElement.lang === 'ar';
    modeWhen.textContent = isAr ? d.arWhen : d.enWhen;
    modeStep.textContent = isAr ? d.arStep : d.enStep;
  };
  modeCards.forEach((card) => {
    card.addEventListener('click', () => {
      activeMode = card.getAttribute('data-mode') || 'ground';
      modeCards.forEach((c) => c.setAttribute('aria-pressed', String(c === card)));
      renderMode();
    });
  });

  /* ---------------- 11. Interactive Pilot checklist ---------------- */
  const checkInputs = document.querySelectorAll('.check-item input[type="checkbox"]');
  const checkCount = document.getElementById('pilot-progress-text');
  const checkBar = document.getElementById('pilot-progress-fill');
  const checkReset = document.getElementById('pilot-reset');
  if (checkInputs.length) {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.pilot) || '{}');
    } catch {
      saved = {};
    }
    const updateProgress = () => {
      let done = 0;
      checkInputs.forEach((cb) => {
        const label = cb.closest('.check-item');
        if (cb.checked) done += 1;
        if (label) label.classList.toggle('done', cb.checked);
      });
      const pct = Math.round((done / checkInputs.length) * 100);
      if (checkCount) checkCount.textContent = `${done} / ${checkInputs.length} checked`;
      if (checkBar) checkBar.style.width = `${pct}%`;
    };
    checkInputs.forEach((cb) => {
      cb.checked = Boolean(saved[cb.id]);
      cb.addEventListener('change', () => {
        saved[cb.id] = cb.checked;
        try {
          localStorage.setItem(STORAGE_KEYS.pilot, JSON.stringify(saved));
        } catch {}
        updateProgress();
      });
    });
    if (checkReset) {
      checkReset.addEventListener('click', () => {
        saved = {};
        checkInputs.forEach((cb) => {
          cb.checked = false;
        });
        try {
          localStorage.removeItem(STORAGE_KEYS.pilot);
        } catch {}
        updateProgress();
      });
    }
    updateProgress();
  }

  /* ---------------- 12. EN / AR (RTL) live switcher ---------------- */
  const langToggle = document.getElementById('lang-toggle');
  const i18nNodes = document.querySelectorAll('[data-en][data-ar]');
  const applyLang = (lang) => {
    const isAr = lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    if (langToggle) langToggle.textContent = isAr ? 'EN' : 'العربية';
    i18nNodes.forEach((el) => {
      const val = el.getAttribute(isAr ? 'data-ar' : 'data-en');
      if (val !== null) el.textContent = val;
    });
    if (sorterInput) {
      sorterInput.placeholder = isAr
        ? 'اكتب فكرة تجريبية (لا يُحفظ شيء)...'
        : 'Type a fictional thought (nothing leaves this page)...';
    }
    updateHeroCue();
    renderMode();
    renderTimer();
    renderReminder();
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {}
  };

  if (langToggle) {
    let initial = 'en';
    try {
      initial = localStorage.getItem(STORAGE_KEYS.lang) || 'en';
    } catch {}
    if (initial === 'ar') applyLang('ar');
    langToggle.addEventListener('click', () => {
      applyLang(document.documentElement.lang === 'ar' ? 'en' : 'ar');
    });
  }
  /* ---------------- 13. Interactive cards: spotlight, 3D tilt, expand ---------------- */
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  const tiltCards = document.querySelectorAll('.feature-card, .mode-card');
  if (!prefersReduced && finePointer) {
    tiltCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  document.querySelectorAll('.feature-card').forEach((card) => {
    const toggleBtn = card.querySelector('.card-toggle-btn');
    const toggleCard = () => {
      const expanded = card.classList.toggle('expanded');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', String(expanded));
        const lbl = toggleBtn.querySelector('.lbl');
        if (lbl) lbl.textContent = expanded ? 'Show less' : 'Try & inspect';
      }
    };
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, .card-mini-chip, .tour-dot')) return;
      toggleCard();
    });
  });

  /* Inline mini-widget chip selectors inside cards */
  document.querySelectorAll('.card-mini').forEach((mini) => {
    const out = mini.querySelector('.card-mini-out');
    mini.querySelectorAll('[data-mini-msg]').forEach((chip) => {
      chip.addEventListener('click', () => {
        mini.querySelectorAll('[data-mini-msg]').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        if (out) out.textContent = chip.getAttribute('data-mini-msg') || '';
        if (chip.getAttribute('data-set-lang') && typeof applyLang === 'function') {
          applyLang(chip.getAttribute('data-set-lang'));
        }
      });
    });
    const dots = mini.querySelectorAll('.tour-dot');
    if (dots.length && out) {
      dots.forEach((dot) => {
        dot.addEventListener('click', () => {
          dots.forEach((d) => d.classList.remove('active'));
          dot.classList.add('active');
          out.textContent = dot.getAttribute('data-step-text') || '';
        });
      });
    }
  });
  /* ---------------- 14. Guided Feature Card Tour Deck ---------------- */
  const featureSection = document.getElementById('how');
  const tourGrid = document.getElementById('feature-grid');
  const tourCards = Array.from(document.querySelectorAll('#feature-grid .feature-card'));
  const tourPillsWrap = document.getElementById('tour-step-pills');
  const tourCounter = document.getElementById('tour-counter');
  const tourProgressFill = document.getElementById('tour-progress-fill');
  const tourPrevBtn = document.getElementById('tour-prev');
  const tourNextBtn = document.getElementById('tour-next');
  const viewTourBtn = document.getElementById('view-tour-btn');
  const viewGridBtn = document.getElementById('view-grid-btn');
  const filterBar = document.querySelector('.filter-bar');

  if (featureSection && tourGrid && tourCards.length) {
    let tourIdx = 0;
    const visited = new Set([0]);
    const pills = [];

    if (tourPillsWrap) {
      tourCards.forEach((_, idx) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'tour-step-pill';
        pill.textContent = String(idx + 1).padStart(2, '0');
        pill.setAttribute('aria-label', `Go to card ${idx + 1}`);
        pill.addEventListener('click', () => goToTourCard(idx));
        tourPillsWrap.appendChild(pill);
        pills.push(pill);
      });
    }

    const renderTour = (direction = 'next') => {
      const total = tourCards.length;
      const isAr = document.documentElement.lang === 'ar';
      tourCards.forEach((c, idx) => {
        const isCurrent = idx === tourIdx;
        c.classList.toggle('tour-current', isCurrent);
        c.classList.toggle('tour-slide-prev', isCurrent && direction === 'prev');
        if (isCurrent) {
          c.classList.remove('hidden');
          // restart slide animation
          c.style.animation = 'none';
          void c.offsetWidth;
          c.style.animation = '';
        }
      });
      pills.forEach((p, idx) => {
        p.classList.toggle('active', idx === tourIdx);
        p.classList.toggle('visited', visited.has(idx) && idx !== tourIdx);
        p.setAttribute('aria-current', idx === tourIdx ? 'step' : 'false');
      });
      if (tourCounter) {
        const num = String(tourIdx + 1).padStart(2, '0');
        const tot = String(total).padStart(2, '0');
        tourCounter.textContent = isAr ? `البطاقة ${num} من ${tot}` : `Card ${num} of ${tot}`;
      }
      if (tourProgressFill) {
        tourProgressFill.style.width = `${((tourIdx + 1) / total) * 100}%`;
      }
      if (tourPrevBtn) tourPrevBtn.disabled = tourIdx === 0;
      if (tourNextBtn) {
        const atEnd = tourIdx === total - 1;
        tourNextBtn.textContent = atEnd
          ? (isAr ? 'البدء من جديد ↺' : 'Start over ↺')
          : (isAr ? 'البطاقة التالية ←' : 'Next card →');
      }
    };

    const goToTourCard = (nextIdx) => {
      const total = tourCards.length;
      const clamped = ((nextIdx % total) + total) % total;
      const dir = clamped < tourIdx ? 'prev' : 'next';
      tourIdx = clamped;
      visited.add(tourIdx);
      renderTour(dir);
    };

    const setViewMode = (mode) => {
      const isTour = mode === 'tour';
      featureSection.classList.toggle('tour-mode', isTour);
      if (viewTourBtn) viewTourBtn.classList.toggle('active', isTour);
      if (viewGridBtn) viewGridBtn.classList.toggle('active', !isTour);
      if (filterBar) filterBar.style.display = isTour ? 'none' : 'flex';
      if (isTour) {
        tourCards.forEach((c) => c.classList.remove('hidden'));
        renderTour('next');
      }
    };

    if (tourPrevBtn) tourPrevBtn.addEventListener('click', () => goToTourCard(tourIdx - 1));
    if (tourNextBtn) tourNextBtn.addEventListener('click', () => goToTourCard(tourIdx + 1));
    if (viewTourBtn) viewTourBtn.addEventListener('click', () => setViewMode('tour'));
    if (viewGridBtn) viewGridBtn.addEventListener('click', () => setViewMode('grid'));

    // Touch / swipe navigation inside the tour deck
    let touchStartX = null;
    tourGrid.addEventListener(
      'touchstart',
      (e) => {
        if (!featureSection.classList.contains('tour-mode')) return;
        touchStartX = e.touches[0].clientX;
      },
      { passive: true },
    );
    tourGrid.addEventListener(
      'touchend',
      (e) => {
        if (touchStartX === null || !featureSection.classList.contains('tour-mode')) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) < 42) return;
        const isRtl = document.documentElement.dir === 'rtl';
        const forward = isRtl ? dx > 0 : dx < 0;
        goToTourCard(forward ? tourIdx + 1 : tourIdx - 1);
      },
      { passive: true },
    );

    // Keyboard navigation when focused inside the tour section
    featureSection.addEventListener('keydown', (e) => {
      if (!featureSection.classList.contains('tour-mode')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const isRtl = document.documentElement.dir === 'rtl';
      if (e.key === 'ArrowRight') goToTourCard(isRtl ? tourIdx - 1 : tourIdx + 1);
      if (e.key === 'ArrowLeft') goToTourCard(isRtl ? tourIdx + 1 : tourIdx - 1);
    });

    setViewMode('tour');
  }
})();
