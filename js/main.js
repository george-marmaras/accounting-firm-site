document.addEventListener('DOMContentLoaded', function () {
    // ===== REAL VIEWPORT HEIGHT (rotation-safe) =====
    // `dvh` should auto-update as browser chrome resizes, but on several
    // mobile browsers (notably ones with a bottom-anchored address bar)
    // it lags or keeps a stale value right after an orientation change,
    // leaving fixed-height panels like the offcanvas menu unable to
    // reach the actual bottom of the screen. Computing the real pixel
    // height in JS and exposing it as --app-height is the reliable
    // cross-browser fix; CSS falls back to dvh only until this runs.
    function setAppHeight() {
        document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
    }
    setAppHeight();
    window.addEventListener('resize', setAppHeight);
    window.addEventListener('orientationchange', function () {
        // Give the browser a moment to settle its chrome (address bar,
        // toolbars) after rotation before reading the new height —
        // reading immediately can still capture the pre-rotation value.
        setTimeout(setAppHeight, 50);
        setTimeout(setAppHeight, 300);
    });

    // ===== SCROLL POSITION MEMORY =====
    // Save scroll position before unload (only on same page refresh)
    window.addEventListener('beforeunload', function () {
        sessionStorage.setItem('scrollPos_' + window.location.pathname, window.scrollY);
    });

    // Clear scroll position when navigating to a different page
    document.addEventListener('click', function (e) {
        const link = e.target.closest('a');
        if (link && link.href && !link.href.includes('#')) {
            const linkPath = new URL(link.href).pathname;
            const currentPath = window.location.pathname;

            // If navigating to a different page, clear the current page's scroll position
            if (linkPath !== currentPath) {
                sessionStorage.removeItem('scrollPos_' + currentPath);
            }
        }
    });

    // Restore scroll position after animations are ready
    function restoreScrollPosition() {
        const savedPos = sessionStorage.getItem('scrollPos_' + window.location.pathname);
        if (savedPos !== null) {
            const scrollPos = parseInt(savedPos, 10);

            requestAnimationFrame(() => {
                window.scrollTo(0, scrollPos);
                window.dispatchEvent(new Event('scroll'));
            });

            sessionStorage.removeItem('scrollPos_' + window.location.pathname);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', restoreScrollPosition);
    } else {
        requestAnimationFrame(restoreScrollPosition);
    }

    // Update copyright year
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // Mobile-friendly team member overlay: tap toggles overlay; scroll still works (no preventDefault on touchstart)
    function initTeamMemberOverlay() {
        // Only apply on touch devices (mobile/tablet)
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        if (!isTouchDevice) return;

        const wrappers = document.querySelectorAll('.team-image-wrapper');

        function closeAllOverlays() {
            wrappers.forEach(wrapper => wrapper.classList.remove('overlay-active'));
        }

        wrappers.forEach(wrapper => {
            let touchStartX = 0;
            let touchStartY = 0;
            let potentialTap = true;

            // Passive touch tracking so vertical scroll is not blocked on first touch
            // (preventDefault on touchstart was eating the scroll gesture).
            wrapper.addEventListener(
                'touchstart',
                e => {
                    if (e.touches.length !== 1) {
                        potentialTap = false;
                        return;
                    }
                    const t = e.touches[0];
                    touchStartX = t.clientX;
                    touchStartY = t.clientY;
                    potentialTap = true;
                },
                { passive: true }
            );

            wrapper.addEventListener(
                'touchmove',
                e => {
                    if (!potentialTap) return;
                    if (e.touches.length !== 1) {
                        potentialTap = false;
                        return;
                    }
                    const t = e.touches[0];
                    if (
                        Math.abs(t.clientX - touchStartX) > 10 ||
                        Math.abs(t.clientY - touchStartY) > 10
                    ) {
                        potentialTap = false;
                    }
                },
                { passive: true }
            );

            wrapper.addEventListener('touchcancel', () => {
                potentialTap = false;
            });

            wrapper.addEventListener('touchend', e => {
                const isSocialLink = !!e.target.closest('.team-social-links a');
                const isActive = wrapper.classList.contains('overlay-active');

                if (!potentialTap || e.changedTouches.length !== 1) {
                    return;
                }

                const t = e.changedTouches[0];
                if (
                    Math.abs(t.clientX - touchStartX) > 10 ||
                    Math.abs(t.clientY - touchStartY) > 10
                ) {
                    return;
                }

                if (!isActive) {
                    if (isSocialLink) return;
                    closeAllOverlays();
                    wrapper.classList.add('overlay-active');
                    return;
                }

                if (isSocialLink) {
                    return;
                }

                wrapper.classList.remove('overlay-active');
            });

            // Also handle clicks (for devices that might fire both)
            wrapper.addEventListener('click', (e) => {
                const isActive = wrapper.classList.contains('overlay-active');
                if (!isActive) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            });
        });

        // Close all overlays when tapping outside any team wrapper
        document.addEventListener('touchstart', (e) => {
            if (!e.target.closest('.team-image-wrapper')) {
                closeAllOverlays();
            }
        });
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.team-image-wrapper')) {
                closeAllOverlays();
            }
        });
    }

    initTeamMemberOverlay();

    // Mobile Menu Functionality
    const mobileMenuBtn = document.querySelector('.hamburger-premium');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileMenuClose = document.querySelector('.mobile-menu-close');
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu a');
    let mobileMenuScrollY = 0;

    function openMobileMenu() {
        if (mobileMenu) mobileMenu.classList.add('active');
        if (mobileMenuOverlay) mobileMenuOverlay.classList.add('active');
        if (mobileMenuBtn) {
            mobileMenuBtn.classList.add('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'true');
        }

        // Freeze Headroom before we touch scroll/position below. Locking the
        // body via position:fixed resets window.scrollY to 0, which Headroom
        // would otherwise interpret as "scrolled to top" and react to,
        // causing the navbar to show/hide itself while the menu opens.
        if (typeof headroom !== 'undefined' && headroom && typeof headroom.freeze === 'function') headroom.freeze();

        mobileMenuScrollY = window.scrollY;
        document.documentElement.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${mobileMenuScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
        document.body.classList.add('menu-open');
    }

    function closeMobileMenu() {
        if (mobileMenu) mobileMenu.classList.remove('active');
        if (mobileMenuOverlay) mobileMenuOverlay.classList.remove('active');
        if (mobileMenuBtn) {
            mobileMenuBtn.classList.remove('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }

        document.documentElement.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        document.body.classList.remove('menu-open');

        // Restore scroll position instantly. Without this, the page's
        // global `scroll-behavior: smooth` intercepts this scrollTo and
        // animates it, producing a visible jump/slide back down the page.
        const previousScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, mobileMenuScrollY);
        document.documentElement.style.scrollBehavior = previousScrollBehavior;

        // Only unfreeze Headroom now that the real scroll position is back,
        // so it resumes normal scroll handling without having reacted to
        // the temporary position changes above.
        if (typeof headroom !== 'undefined' && headroom && typeof headroom.unfreeze === 'function') headroom.unfreeze();
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function () {
            if (mobileMenu && mobileMenu.classList.contains('active')) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });
    }

    document.addEventListener('click', function (e) {
        if (mobileMenu && mobileMenu.classList.contains('active') &&
            !mobileMenu.contains(e.target) &&
            (!mobileMenuBtn || !mobileMenuBtn.contains(e.target))) {
            closeMobileMenu();
        }
    });

    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', closeMobileMenu);
    }

    if (mobileMenuLinks) {
        mobileMenuLinks.forEach(link => {
            if (!link.closest('.mobile-dropdown-toggle')) {
                link.addEventListener('click', closeMobileMenu);
            }
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // Mobile accordion for Services submenu — entire row is clickable
    const mobileDropdownToggle = document.querySelector('.mobile-dropdown-toggle');
    if (mobileDropdownToggle) {
        const toggle = (el) => {
            const parent = el.closest('.mobile-dropdown-parent');
            const isOpen = parent.classList.contains('open');
            parent.classList.toggle('open', !isOpen);
            el.setAttribute('aria-expanded', !isOpen);
        };
        mobileDropdownToggle.addEventListener('click', function () {
            toggle(this);
        });
        // Keyboard support
        mobileDropdownToggle.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle(this);
            }
        });
    }

    // Desktop dropdown — open on hover & keep active state on click
    const desktopDropdownParent = document.querySelector('.nav-dropdown-parent');
    if (desktopDropdownParent) {
        const toggleLink = desktopDropdownParent.querySelector('.nav-dropdown-toggle');

        // Click the main "Services" label → navigate; click the chevron → toggle
        if (toggleLink) {
            toggleLink.addEventListener('click', function (e) {
                const isExpanded = desktopDropdownParent.classList.contains('dropdown-open');
                // If clicking the chevron icon, toggle without navigating
                if (e.target.classList.contains('nav-arrow') || e.target.closest('.nav-arrow')) {
                    e.preventDefault();
                    desktopDropdownParent.classList.toggle('dropdown-open', !isExpanded);
                    this.setAttribute('aria-expanded', !isExpanded);
                }
            });
        }

        // Hover open/close
        desktopDropdownParent.addEventListener('mouseenter', () => {
            desktopDropdownParent.classList.add('dropdown-open');
            if (toggleLink) toggleLink.setAttribute('aria-expanded', 'true');
        });
        desktopDropdownParent.addEventListener('mouseleave', () => {
            desktopDropdownParent.classList.remove('dropdown-open');
            if (toggleLink) toggleLink.setAttribute('aria-expanded', 'false');
        });

        // Close if clicking outside
        document.addEventListener('click', function (e) {
            if (!desktopDropdownParent.contains(e.target)) {
                desktopDropdownParent.classList.remove('dropdown-open');
                if (toggleLink) toggleLink.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Close mobile menu when resizing to desktop
    let prevWidth = window.innerWidth;
    window.addEventListener('resize', function () {
        const currentWidth = window.innerWidth;
        if (mobileMenu && currentWidth >= 992 && mobileMenu.classList.contains('active')) {
            if (mobileMenuBtn && !(prevWidth > currentWidth && mobileMenuBtn.classList.contains('active'))) {
                closeMobileMenu();
            }
        }
        prevWidth = currentWidth;
    });

    // Testimonials Swiper (only if Swiper is loaded)
    if (document.querySelector('.testimonials-swiper') && typeof Swiper !== 'undefined') {
        const testimonialsSwiper = new Swiper('.testimonials-swiper', {
            slidesPerView: 1,
            spaceBetween: 24,
            loop: true,
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                768: {
                    slidesPerView: 2,
                    spaceBetween: 24,
                },
                992: {
                    slidesPerView: 3,
                    spaceBetween: 24,
                },
            },
        });
    }

    // Scroll Reveal Animations
    const revealUp = ['.feature-card', '.service-card', '.cta-text'];
    revealUp.forEach(s => document.querySelectorAll(s).forEach(el => el.classList.add('reveal')));

    const observerOptions = {
        threshold: 0.05,
        rootMargin: '0px'
    };

    if (typeof IntersectionObserver !== 'undefined') {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');

                    // If it's a stat item, trigger the counter
                    if (entry.target.classList.contains('stat-item')) {
                        const countEl = entry.target.querySelector('.count');
                        if (countEl && !countEl.classList.contains('counted')) {
                            animateCount(countEl);
                        }
                    }
                }
            });
        }, observerOptions);

        function animateCount(el) {
            const target = parseInt(el.getAttribute('data-target'));
            const duration = 2000;
            const start = 0;
            let startTime = null;

            function step(timestamp) {
                if (!startTime) startTime = timestamp;
                const progress = Math.min((timestamp - startTime) / duration, 1);
                const current = Math.floor(progress * (target - start) + start);
                el.textContent = current;

                if (progress < 1) {
                    window.requestAnimationFrame(step);
                } else {
                    el.textContent = target;
                    el.classList.add('counted');
                }
            }
            window.requestAnimationFrame(step);
        }

        document.querySelectorAll('.reveal').forEach((el) => {
            observer.observe(el);
        });
    }

    // Headroom init
    var headerWrapper = document.querySelector('.header-wrapper');
    if (headerWrapper && typeof Headroom !== 'undefined') {
        var headroom = new Headroom(headerWrapper, {
            offset: 10,
            tolerance: 5,
        });
        headroom.init();
    }

    // Scroll to Top Button
    const scrollToTopBtn = document.getElementById('scrollToTop');
    if (scrollToTopBtn) {
        window.addEventListener('scroll', function () {
            scrollToTopBtn.classList.toggle('show', window.scrollY > 300);
        }, { passive: true });

        scrollToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Extra hamburger toggle from Greek index.html
    const btnHamburger = document.querySelector('.hamburger');
    if (btnHamburger) {
        btnHamburger.addEventListener('click', () => {
            btnHamburger.classList.toggle('active');
        });
    }

    // Parallax effect for header image on contact page
    (function () {
        const image = document.querySelector('.page-header-bg-image');
        if (!image) return;

        if (window.innerWidth < 1024) return;

        let ticking = false;

        function updateParallax() {
            const section = image.closest('.page-header');
            const rect = section.getBoundingClientRect();

            if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
                const speed = 0.3;
                const offset = rect.top;
                image.style.transform = `translateY(${offset * speed}px)`;
            }

            ticking = false;
        }

        function onScroll() {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true });
    })();

    // Contact map touch interaction (mobile)
    // First tap on the overlay removes it so the user can interact with the map.
    // Tapping anywhere outside the map restores the overlay.
    (function () {
        const contactMap = document.querySelector('.contact-map');
        if (!contactMap) return;

        // Listen for clicks/taps on the overlay (the ::after pseudo-element).
        // Because ::after has pointer-events: auto it will capture the first tap.
        contactMap.addEventListener('click', function (e) {
            // If the click target is the section itself (i.e. the ::after overlay area,
            // not the iframe), toggle the overlay off.
            if (e.target === contactMap) {
                contactMap.classList.add('is-touched');
            }
        });

        // Tap/click outside the map → restore the overlay
        document.addEventListener('click', function (e) {
            if (!e.target.closest('.contact-map')) {
                contactMap.classList.remove('is-touched');
            }
        });

        // Also restore the overlay when the user scrolls away (optional UX nicety)
        let scrollTimer;
        window.addEventListener('scroll', function () {
            if (!contactMap.classList.contains('is-touched')) return;
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(function () {
                contactMap.classList.remove('is-touched');
            }, 3000); // restore after 3s of no scroll while touched
        }, { passive: true });
    })();

    // Initialize Choices.js for the service select dropdown
    const element = document.getElementById('service');
    if (element && typeof Choices !== 'undefined') {
        const choices = new Choices(element, {
            searchEnabled: false,
            itemSelectText: '',
            classNames: {
                containerOuter: 'choices',
                containerInner: 'choices__inner',
                input: 'choices__input',
                inputCloned: 'choices__input--cloned',
                list: 'choices__list',
                listItems: 'choices__list--multiple',
                listSingle: 'choices__list--single',
                listDropdown: 'choices__list--dropdown',
                item: 'choices__item',
                itemSelectable: 'choices__item--selectable',
                itemDeletable: 'choices__item--deletable',
                itemChoice: 'choices__item--choice',
                placeholder: 'choices__placeholder',
                group: 'choices__group',
                groupHeading: 'choices__heading',
                button: 'choices__button',
                activeState: 'is-active',
                focusState: 'is-focused',
                openState: 'is-open',
                disabledState: 'is-disabled',
                highlightedState: 'is-highlighted',
                selectedState: 'is-selected',
                flippedState: 'is-flipped',
                loadingState: 'is-loading',
                noResults: 'has-no-results',
                noChoices: 'has-no-choices'
            }
        });
    }

    // Save scroll position before unload
    window.addEventListener('beforeunload', function () {
        // Clear the current page's scroll position when leaving
        sessionStorage.removeItem('scrollPos_' + window.location.pathname);
    });

    // Restore scroll position after animations are ready
    function restoreScrollPosition() {
        const savedPos = sessionStorage.getItem('scrollPos_' + window.location.pathname);
        if (savedPos !== null) {
            const scrollPos = parseInt(savedPos, 10);

            requestAnimationFrame(() => {
                window.scrollTo(0, scrollPos);
                window.dispatchEvent(new Event('scroll'));
            });

            sessionStorage.removeItem('scrollPos_' + window.location.pathname);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', restoreScrollPosition);
    } else {
        requestAnimationFrame(restoreScrollPosition);
    }
});