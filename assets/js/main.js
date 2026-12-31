// =========================================================================
// הגדרות חיבור ל-Google Sheets (Google Apps Script Web App)
// -------------------------------------------------------------------------
// כתובת ה-Web App של Google Apps Script - פעילה ומאומתת!
// =========================================================================
export const GOOGLE_SHEETS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzuSVeyp1Jd0AyJ7FWJubFOcvpIiLNAUGUFlTtbtMmpdITjqe-WH6D4f0X62WP072I_-g/exec';

document.addEventListener('DOMContentLoaded', function() {
    // ==========================================
    // 0. עזר לדיווח אירועי Google Analytics 4 מתקדם (ללא מידע אישי)
    // ==========================================
    const pageLang = document.documentElement.lang === 'en' ? 'en' : 'he';
    function trackEvent(eventName, params = {}) {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, {
                page_language: pageLang,
                ...params
            });
        }
    }

    // מעקב עומק גלילה (25%, 50%, 75%, 90%)
    const scrollMilestones = [25, 50, 75, 90];
    const reachedMilestones = new Set();
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight > 0) {
                const percent = Math.round((window.scrollY / docHeight) * 100);
                scrollMilestones.forEach(m => {
                    if (percent >= m && !reachedMilestones.has(m)) {
                        reachedMilestones.add(m);
                        trackEvent('scroll_depth', {
                            event_category: 'Engagement',
                            percent_scrolled: m
                        });
                    }
                });
            }
            scrollTicking = false;
        });
    }, { passive: true });

    // מעקב צפייה בסקשנים מרכזיים באתר
    const seenSections = new Set();
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.target.id && !seenSections.has(entry.target.id)) {
                seenSections.add(entry.target.id);
                trackEvent('view_section', {
                    event_category: 'Engagement',
                    section_id: entry.target.id
                });
            }
        });
    }, { threshold: 0.35 });
    document.querySelectorAll('main section[id]').forEach(sec => sectionObserver.observe(sec));

    // מעקב קריאה מעמיקה (30 שניות אקטיביות בעמוד)
    let engagedTimer = null;
    function startEngagedTimer() {
        if (engagedTimer) return;
        engagedTimer = window.setTimeout(() => {
            if (document.visibilityState === 'visible') {
                trackEvent('engaged_read', {
                    event_category: 'Engagement',
                    seconds_on_page: 30
                });
            }
        }, 30000);
    }
    if (document.visibilityState === 'visible') {
        startEngagedTimer();
    } else {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') startEngagedTimer();
        }, { once: true });
    }

    // מעקב לחיצות על קישורים חיצוניים
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href') || '';
        if (/^https?:\/\//i.test(href)) {
            try {
                const targetUrl = new URL(href);
                if (targetUrl.hostname !== window.location.hostname) {
                    trackEvent('outbound_click', {
                        event_category: 'Navigation',
                        link_domain: targetUrl.hostname,
                        link_url: href
                    });
                }
            } catch {
                // ignore malformed URLs
            }
        }
    });

    // ==========================================
    // 0.5 הדגמה אינטראקטיבית בהירו (אוטומציה מול ידני)
    // ==========================================
    const showcase = document.getElementById('hero-showcase');
    if (showcase) {
        const tabs = showcase.querySelectorAll('[data-showcase-mode]');
        const panels = showcase.querySelectorAll('[data-panel]');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const mode = tab.getAttribute('data-showcase-mode');
                if (!mode || showcase.dataset.mode === mode) return;
                showcase.dataset.mode = mode;

                tabs.forEach(t => {
                    const active = t === tab;
                    t.classList.toggle('active', active);
                    t.setAttribute('aria-selected', String(active));
                });

                panels.forEach(p => {
                    const active = p.getAttribute('data-panel') === mode;
                    p.classList.toggle('active', active);
                    p.hidden = !active;
                });

                trackEvent('hero_demo_toggle', {
                    event_category: 'Hero',
                    demo_mode: mode
                });
            });
        });

        showcase.querySelectorAll('.showcase-link').forEach(link => {
            link.addEventListener('click', () => {
                const mode = showcase.dataset.mode || 'automated';
                trackEvent('hero_demo_cta', {
                    event_category: 'Hero',
                    demo_mode: mode
                });
                const nameField = document.getElementById('lead-name');
                if (nameField) {
                    window.setTimeout(() => nameField.focus({ preventScroll: true }), 450);
                }
            });
        });
    }

    // ==========================================
    // 1. אנימציות חשיפה בגלילה (Scroll Reveal)
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.15 });
    revealElements.forEach(el => revealObserver.observe(el));

    // ==========================================
    // 2. אפקט סקרול להאדר (Header Scroll Effect)
    // ==========================================
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, { passive: true });

    // ==========================================
    // 3. תפריט מובייל (Mobile Menu)
    // ==========================================
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            trackEvent('mobile_menu_toggle', {
                event_category: 'Navigation',
                state: isOpen ? 'open' : 'close'
            });
        });
    }
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks) navLinks.classList.remove('active');
        });
    });

    // ==========================================
    // 4. שאלות ותשובות (FAQ Toggle + Analytics)
    // ==========================================
    document.querySelectorAll('.faq-item').forEach((item, index) => {
        item.addEventListener('click', () => {
            const isOpen = item.classList.toggle('active');
            const questionEl = item.querySelector('.faq-question');
            const questionText = questionEl ? questionEl.textContent.trim().slice(0, 80) : `faq_${index + 1}`;
            trackEvent('faq_toggle', {
                event_category: 'FAQ',
                question_index: index + 1,
                question_text: questionText,
                state: isOpen ? 'open' : 'close'
            });
        });
    });

    // ==========================================
    // 5. חיבור טופס פניות לגוגל שייטס (Google Sheets CRM)
    // ==========================================
    const leadForm = document.getElementById('lead-form');
    const leadSuccess = document.getElementById('lead-success');
    const submitBtn = document.getElementById('submit-btn');
    const contactAlert = document.getElementById('contact-alert');
    const contactAlertText = document.getElementById('contact-alert-text');
    const resetFormBtn = document.getElementById('reset-form-btn');

    const nameInput = document.getElementById('lead-name');
    const phoneInput = document.getElementById('lead-phone');
    const messageInput = document.getElementById('lead-message');
    const botCheckInput = document.getElementById('bot_check');

    const nameError = document.getElementById('name-error');
    const phoneError = document.getElementById('phone-error');

    let formStarted = false;
    [nameInput, phoneInput, messageInput].forEach(input => {
        if (!input) return;
        input.addEventListener('focus', () => {
            if (!formStarted) {
                formStarted = true;
                trackEvent('form_start', {
                    event_category: 'Contact',
                    form_id: 'lead-form'
                });
            }
        });
    });

    function showAlert(text, isWarning = false) {
        if (!contactAlert || !contactAlertText) return;
        contactAlertText.textContent = text;
        contactAlert.className = isWarning ? 'form-alert form-alert-warning active' : 'form-alert form-alert-error active';
    }

    function hideAlert() {
        if (contactAlert) {
            contactAlert.classList.remove('active');
        }
    }

    // ניקוי שגיאות בעת הקלדה
    if (nameInput) {
        nameInput.addEventListener('input', () => {
            nameInput.classList.remove('is-invalid');
            if (nameError) nameError.classList.remove('active');
            hideAlert();
        });
    }

    if (phoneInput) {
        phoneInput.addEventListener('input', () => {
            phoneInput.classList.remove('is-invalid');
            if (phoneError) phoneError.classList.remove('active');
            hideAlert();
        });
    }

    if (leadForm) {
        leadForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            hideAlert();

            const name = nameInput ? nameInput.value.trim() : '';
            const phone = phoneInput ? phoneInput.value.trim() : '';
            const message = messageInput ? messageInput.value.trim() : '';
            const botCheck = botCheckInput ? botCheckInput.value.trim() : '';

            // Honeypot check: אם בוט מילא שדה מוסתר, נתעלם בשקט (מונע ספאם)
            if (botCheck !== '') {
                leadForm.style.display = 'none';
                if (leadSuccess) leadSuccess.style.display = 'block';
                return;
            }

            // ולידציה של השם והטלפון
            let isValid = true;
            const invalidFields = [];
            if (name.length < 2) {
                isValid = false;
                invalidFields.push('name');
                if (nameInput) nameInput.classList.add('is-invalid');
                if (nameError) nameError.classList.add('active');
            }

            const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
            if (cleanPhone.length < 9 || !/^\+?[0-9]{9,15}$/.test(cleanPhone)) {
                isValid = false;
                invalidFields.push('phone');
                if (phoneInput) phoneInput.classList.add('is-invalid');
                if (phoneError) phoneError.classList.add('active');
            }

            if (!isValid) {
                trackEvent('form_validation_error', {
                    event_category: 'Contact',
                    error_fields: invalidFields.join(',')
                });
                return;
            }

            const hasMessage = message.length > 0;
            trackEvent('form_submit_attempt', {
                event_category: 'Contact',
                has_message: hasMessage
            });

            // מצב טעינה בכפתור
            const originalBtnContent = submitBtn ? submitBtn.innerHTML : '';
            const isHebrew = pageLang === 'he';
            const loadingText = isHebrew ? 'שולח פרטים למערכת...' : 'Submitting details...';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = `<span class="spinner"></span> <span>${loadingText}</span>`;
            }

            const payload = {
                name: name,
                phone: phone,
                message: message,
                bot_check: botCheck
            };

            const scriptUrl = GOOGLE_SHEETS_SCRIPT_URL;

            try {
                let sent = false;
                let deliveryMethod = 'direct_webhook';

                // נסיון 1: שליחה דרך שרת Node המקומי (ללא מגבלות CORS עם אימות מלא)
                try {
                    const localRes = await fetch('/api/lead', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    if (localRes.ok) {
                        sent = true;
                        deliveryMethod = 'server_proxy';
                    }
                } catch (netErr) {
                    console.warn('Local proxy not available, falling back to direct webhook:', netErr);
                }

                // נסיון 2 (אם לא נשלח או באחסון סטטי בלבד): שליחה ישירה ל-Google Apps Script Web App
                if (!sent && scriptUrl && scriptUrl.startsWith('http')) {
                    await fetch(scriptUrl, {
                        method: 'POST',
                        mode: 'no-cors',
                        headers: {
                            'Content-Type': 'text/plain;charset=utf-8'
                        },
                        body: JSON.stringify(payload)
                    });
                }

                // רישום המרה באנליטיקס (ללא שום מידע אישי מזהה)
                trackEvent('generate_lead', {
                    event_category: 'Contact',
                    event_label: isHebrew ? 'טופס פנייה' : 'Contact Form',
                    delivery_method: deliveryMethod,
                    has_message: hasMessage
                });

                // הצגת הודעת הצלחה
                leadForm.style.display = 'none';
                if (leadSuccess) {
                    leadSuccess.style.display = 'block';
                }

            } catch (err) {
                console.error('Submission error:', err);
                trackEvent('form_submit_error', {
                    event_category: 'Contact'
                });
                const errorMsg = isHebrew
                    ? 'חלה שגיאה בשליחת הפרטים. אנא נסו שוב בעוד מספר רגעים.'
                    : 'An error occurred while submitting. Please try again in a few moments.';
                showAlert(errorMsg);

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnContent;
                }
            }
        });
    }

    // איפוס ושליחת פנייה נוספת
    if (resetFormBtn && leadForm && leadSuccess) {
        resetFormBtn.addEventListener('click', () => {
            leadForm.reset();
            formStarted = false;
            hideAlert();
            leadSuccess.style.display = 'none';
            leadForm.style.display = 'block';
            trackEvent('form_reset', {
                event_category: 'Contact'
            });
            if (submitBtn) {
                submitBtn.disabled = false;
                const isHebrew = pageLang === 'he';
                submitBtn.innerHTML = `
                    <span class="btn-text">${isHebrew ? 'קבלת שיחת ייעוץ חינם' : 'Get a Free Consultation'}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                `;
            }
        });
    }
});
