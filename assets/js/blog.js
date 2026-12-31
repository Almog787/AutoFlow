document.addEventListener('DOMContentLoaded', async () => {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'he';
    const isHe = lang === 'he';

    const copy = isHe
        ? {
              article: 'מאמר',
              recommendation: 'המלצה',
              readMore: 'קריאה מלאה ←',
              noResults: 'לא נמצאו מאמרים או המלצות התואמים לחיפוש.',
              loadError: 'לא הצלחנו לטעון את התכנים כרגע. נסו לרענן את העמוד.',
              copyLink: 'העתקת קישור',
              copied: 'הקישור הועתק ✓',
              shareWa: 'שיתוף ב-WhatsApp',
              talkToUs: 'לייעוץ חינם',
              updated: 'נבדק',
              reviewedByLabel: 'נבדק ע״י',
              sourcesTitle: 'מקורות ותיעוד רשמי שנבדקו'
          }
        : {
              article: 'Article',
              recommendation: 'Recommendation',
              readMore: 'Read full post →',
              noResults: 'No articles or recommendations match your search.',
              loadError: 'Could not load posts right now. Please refresh the page.',
              copyLink: 'Copy link',
              copied: 'Link copied ✓',
              shareWa: 'Share on WhatsApp',
              talkToUs: 'Free Consultation',
              updated: 'Reviewed',
              reviewedByLabel: 'Reviewed by',
              sourcesTitle: 'Verified Official Sources'
          };

    function trackEvent(eventName, params = {}) {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, {
                page_language: lang,
                ...params
            });
        }
    }

    // Header scroll & mobile menu
    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }, { passive: true });
    }
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => navLinks.classList.remove('active'));
        });
    }

    const grid = document.getElementById('blog-grid');
    const emptyState = document.getElementById('blog-empty');
    const filterButtons = document.querySelectorAll('[data-filter]');
    const searchInput = document.getElementById('blog-search');

    const overlay = document.getElementById('reader-overlay');
    const closeBtn = document.getElementById('reader-close');
    const readerType = document.getElementById('reader-type');
    const readerCover = document.getElementById('reader-cover');
    const readerMeta = document.getElementById('reader-meta');
    const readerTitle = document.getElementById('reader-title');
    const readerExcerpt = document.getElementById('reader-excerpt');
    const readerContent = document.getElementById('reader-content');
    const copyLinkBtn = document.getElementById('reader-copy-link');
    const shareWaBtn = document.getElementById('reader-share-wa');

    let allPosts = [];
    let activeFilter = 'all';
    let searchQuery = '';
    let activePost = null;

    function createMetaRow(post) {
        const meta = document.createElement('div');
        meta.className = 'post-meta';

        const typeLabel = post.type === 'recommendation' ? copy.recommendation : copy.article;
        const modifiedLabel = post.dateModified ? `${copy.updated}: ${post.dateModified}` : post.date;
        const parts = [typeLabel, post.category, post.readTime, modifiedLabel];
        parts.forEach((value, idx) => {
            if (!value) return;
            if (idx > 0) {
                const sep = document.createElement('span');
                sep.className = 'post-meta-sep';
                sep.setAttribute('aria-hidden', 'true');
                sep.textContent = '·';
                meta.appendChild(sep);
            }
            const span = document.createElement('span');
            span.textContent = value;
            meta.appendChild(span);
        });
        return meta;
    }

    function isSafeHttpUrl(rawUrl) {
        try {
            const parsed = new URL(rawUrl);
            return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
            return false;
        }
    }

    function openPost(post, pushHash = true) {
        if (!overlay || !post) return;
        activePost = post;

        if (readerType) {
            readerType.textContent = post.type === 'recommendation' ? copy.recommendation : copy.article;
        }
        if (readerCover) {
            readerCover.src = post.image;
            readerCover.alt = post.imageAlt || post.title;
        }
        if (readerMeta) {
            readerMeta.textContent = '';
            readerMeta.appendChild(createMetaRow(post));
            if (post.reviewedBy) {
                const ver = document.createElement('p');
                ver.className = 'reader-verification';
                const publishedPart = post.datePublished || post.date || '';
                const modifiedPart = post.dateModified || publishedPart;
                ver.textContent = `${copy.reviewedByLabel}: ${post.reviewedBy} · ${copy.updated}: ${modifiedPart}`;
                readerMeta.appendChild(ver);
            }
        }
        if (readerTitle) readerTitle.textContent = post.title;
        if (readerExcerpt) readerExcerpt.textContent = post.excerpt;
        if (readerContent) {
            readerContent.textContent = '';
            (post.sections || []).forEach(sec => {
                const wrap = document.createElement('div');
                wrap.className = 'reader-section';
                const h3 = document.createElement('h3');
                h3.textContent = sec.heading || '';
                const p = document.createElement('p');
                p.textContent = sec.text || '';
                wrap.appendChild(h3);
                wrap.appendChild(p);
                readerContent.appendChild(wrap);
            });

            const validSources = (post.sources || []).filter(s => s && s.title && isSafeHttpUrl(s.url));
            if (validSources.length > 0) {
                const srcBox = document.createElement('div');
                srcBox.className = 'reader-sources';
                const srcTitle = document.createElement('h4');
                srcTitle.textContent = copy.sourcesTitle;
                const ul = document.createElement('ul');
                validSources.forEach(src => {
                    const li = document.createElement('li');
                    const a = document.createElement('a');
                    a.href = src.url;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    a.textContent = `${src.title} ↗`;
                    a.addEventListener('click', () => {
                        trackEvent('blog_source_click', {
                            event_category: 'Blog',
                            post_slug: post.slug,
                            source_url: src.url
                        });
                    });
                    li.appendChild(a);
                    ul.appendChild(li);
                });
                srcBox.appendChild(srcTitle);
                srcBox.appendChild(ul);
                readerContent.appendChild(srcBox);
            }
        }

        const postUrl = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(post.slug)}`;
        if (copyLinkBtn) {
            copyLinkBtn.textContent = copy.copyLink;
            copyLinkBtn.dataset.shareUrl = postUrl;
        }
        if (shareWaBtn) {
            const shareText = `${post.title} — GlobalCalcPro\n${postUrl}`;
            shareWaBtn.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
            shareWaBtn.textContent = copy.shareWa;
        }

        if (pushHash) {
            window.history.replaceState(null, '', `#${encodeURIComponent(post.slug)}`);
        }

        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();

        trackEvent('blog_open_post', {
            event_category: 'Blog',
            post_slug: post.slug,
            post_type: post.type
        });
    }

    function closePost() {
        if (!overlay) return;
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        activePost = null;
        if (window.location.hash) {
            window.history.replaceState(null, '', window.location.pathname);
        }
    }

    function renderPosts() {
        if (!grid) return;
        const q = searchQuery.trim().toLowerCase();
        const filtered = allPosts.filter(post => {
            if (activeFilter !== 'all' && post.type !== activeFilter) return false;
            if (!q) return true;
            const hay = `${post.title} ${post.excerpt} ${post.category}`.toLowerCase();
            return hay.includes(q);
        });

        grid.textContent = '';

        if (filtered.length === 0) {
            if (emptyState) {
                emptyState.hidden = false;
                emptyState.textContent = copy.noResults;
            }
            return;
        }

        if (emptyState) emptyState.hidden = true;

        filtered.forEach(post => {
            const card = document.createElement('article');
            card.className = 'post-card';
            const hasStandaloneUrl = typeof post.url === 'string' && /^\.\/blog\/[a-z0-9\-\/]+\.html$/i.test(post.url);

            const media = hasStandaloneUrl ? document.createElement('a') : document.createElement('div');
            media.className = 'post-card-media';
            if (hasStandaloneUrl) {
                media.href = post.url;
                media.setAttribute('aria-label', post.title);
                media.addEventListener('click', () => {
                    trackEvent('blog_article_click', {
                        event_category: 'Blog',
                        post_slug: post.slug,
                        post_type: post.type
                    });
                });
            }
            const img = document.createElement('img');
            img.src = post.image;
            img.alt = post.imageAlt || post.title;
            img.className = 'post-card-img';
            img.loading = 'lazy';
            img.referrerPolicy = 'no-referrer';
            media.appendChild(img);

            const body = document.createElement('div');
            body.className = 'post-card-body';

            body.appendChild(createMetaRow(post));

            const h2 = document.createElement('h2');
            if (hasStandaloneUrl) {
                const titleLink = document.createElement('a');
                titleLink.href = post.url;
                titleLink.className = 'post-title-link';
                titleLink.textContent = post.title;
                titleLink.addEventListener('click', () => {
                    trackEvent('blog_article_click', {
                        event_category: 'Blog',
                        post_slug: post.slug,
                        post_type: post.type
                    });
                });
                h2.appendChild(titleLink);
            } else {
                h2.textContent = post.title;
            }

            const excerpt = document.createElement('p');
            excerpt.className = 'post-excerpt';
            excerpt.textContent = post.excerpt;

            const footer = document.createElement('div');
            footer.className = 'post-card-footer';
            if (hasStandaloneUrl) {
                const link = document.createElement('a');
                link.href = post.url;
                link.className = 'post-read-btn';
                link.textContent = copy.readMore;
                link.addEventListener('click', () => {
                    trackEvent('blog_article_click', {
                        event_category: 'Blog',
                        post_slug: post.slug,
                        post_type: post.type
                    });
                });
                footer.appendChild(link);
            } else {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'post-read-btn';
                btn.textContent = copy.readMore;
                btn.addEventListener('click', () => openPost(post));
                footer.appendChild(btn);
            }

            body.appendChild(h2);
            body.appendChild(excerpt);
            body.appendChild(footer);

            card.appendChild(media);
            card.appendChild(body);
            grid.appendChild(card);
        });
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            activeFilter = btn.getAttribute('data-filter') || 'all';
            filterButtons.forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });
            trackEvent('blog_filter', {
                event_category: 'Blog',
                filter_type: activeFilter
            });
            renderPosts();
        });
    });

    if (searchInput) {
        let searchTimer = null;
        searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value;
            renderPosts();
            window.clearTimeout(searchTimer);
            searchTimer = window.setTimeout(() => {
                if (searchQuery.trim().length >= 2) {
                    trackEvent('blog_search', {
                        event_category: 'Blog',
                        query_length: searchQuery.trim().length
                    });
                }
            }, 600);
        });
    }

    if (closeBtn) closeBtn.addEventListener('click', closePost);
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closePost();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay && overlay.classList.contains('open')) {
            closePost();
        }
    });

    if (copyLinkBtn) {
        copyLinkBtn.addEventListener('click', async () => {
            const url = copyLinkBtn.dataset.shareUrl || window.location.href;
            try {
                await navigator.clipboard.writeText(url);
                copyLinkBtn.textContent = copy.copied;
                trackEvent('blog_share', {
                    event_category: 'Blog',
                    method: 'copy_link',
                    post_slug: activePost ? activePost.slug : ''
                });
                window.setTimeout(() => {
                    copyLinkBtn.textContent = copy.copyLink;
                }, 2000);
            } catch {
                copyLinkBtn.textContent = copy.copyLink;
            }
        });
    }

    if (shareWaBtn) {
        shareWaBtn.addEventListener('click', () => {
            trackEvent('blog_share', {
                event_category: 'Blog',
                method: 'whatsapp',
                post_slug: activePost ? activePost.slug : ''
            });
        });
    }

    try {
        const res = await fetch('./assets/data/posts.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        allPosts = Array.isArray(data)
            ? data.filter(p => p && p.lang === lang).sort((a, b) => (b.date || '').localeCompare(a.date || ''))
            : [];
        renderPosts();

        if (window.location.hash) {
            const targetSlug = decodeURIComponent(window.location.hash.slice(1));
            const match = allPosts.find(p => p.slug === targetSlug);
            if (match) openPost(match, false);
        }
    } catch (err) {
        console.error('Failed to load blog posts:', err);
        if (emptyState) {
            emptyState.hidden = false;
            emptyState.textContent = copy.loadError;
        }
    }
});
