/**
 * Team BH Racing - E-BAJA 2025
 * Main JavaScript Module
 */

(function () {
    'use strict';

    // ============================================
    // CONFIGURATION
    // ============================================
    const CONFIG = {
        scrollOffset: 70,
        autoScrollDelay: 0,
        autoScrollDuration: 600,
        navHideThreshold: 100
    };

    // ============================================
    // STATE
    // ============================================
    const state = {
        isScrolling: false,
        lastScrollTop: 0,
        hasAutoScrolled: false
    };

    // ============================================
    // DOM ELEMENTS
    // ============================================
    const elements = {
        navbar: document.getElementById('nav'),
        hero: document.querySelector('.hero'),
        heroVideo: document.querySelector('.hero__video'),
        navLinks: document.querySelectorAll('.nav__link'),
        sections: document.querySelectorAll('section[id]'),
        contactForm: document.getElementById('contactForm'),
        scrollIndicator: document.querySelector('.hero__scroll-indicator')
    };

    // ============================================
    // INITIALIZATION
    // ============================================
    function init() {
        setupNavigation();
        setupSmoothScroll();
        setupVideoAutoplay();
        setupAutoScroll();
        setupScrollEffects();
        setupContactForm();
        setupActiveNavigation();

        // Log initialization
        console.log('%c⚡ Team BH Racing Website Initialized',
            'color: #0066FF; font-size: 14px; font-weight: bold;');
    }

    // ============================================
    // NAVIGATION
    // ============================================
    function setupNavigation() {
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    handleNavbarScroll();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    function handleNavbarScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const heroHeight = elements.hero ? elements.hero.offsetHeight : 0;

        // Add scrolled class when past hero
        if (scrollTop > heroHeight - CONFIG.scrollOffset) {
            elements.navbar.classList.add('nav--scrolled');
        } else {
            elements.navbar.classList.remove('nav--scrolled');
        }

        state.lastScrollTop = scrollTop;
    }

    // ============================================
    // SMOOTH SCROLL
    // ============================================
    function setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();

                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    smoothScrollTo(targetElement);

                    // Update URL without jump
                    history.pushState(null, null, targetId);
                }
            });
        });

        // Scroll indicator click
        if (elements.scrollIndicator) {
            elements.scrollIndicator.addEventListener('click', () => {
                const nextSection = document.querySelector('#about');
                if (nextSection) {
                    smoothScrollTo(nextSection);
                }
            });
        }
    }

    function smoothScrollTo(element, duration = 600) {
        const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - CONFIG.scrollOffset;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);

            // Easing function (ease-in-out-cubic)
            const ease = progress < 0.5
                ? 4 * progress * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            window.scrollTo(0, startPosition + distance * ease);

            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        }

        requestAnimationFrame(animation);
    }

    // ============================================
    // VIDEO AUTOPLAY
    // ============================================
    function setupVideoAutoplay() {
        if (elements.heroVideo) {
            // Ensure video plays on load
            elements.heroVideo.play().catch(error => {
                console.log('Video autoplay prevented:', error);
                // Show poster as fallback
                elements.heroVideo.style.display = 'none';
            });

            // Handle video load
            elements.heroVideo.addEventListener('loadeddata', () => {
                elements.heroVideo.play().catch(() => { });
            });
        }
    }

    // ============================================
    // AUTO SCROLL FROM HERO
    // ============================================
    function setupAutoScroll() {
        if (!elements.heroVideo) return;

        // Auto-scroll when video ends
        elements.heroVideo.addEventListener('ended', () => {
            // Only scroll if we are still at the top and haven't auto-scrolled yet
            if (!state.hasAutoScrolled && window.pageYOffset < 100) {
                const aboutSection = document.querySelector('#about');
                if (aboutSection) {
                    smoothScrollTo(aboutSection, CONFIG.autoScrollDuration);
                    state.hasAutoScrolled = true;
                }
            }
        });

        // Set flag if user scrolls manually to prevent auto-scroll from interrupting
        const onManualScroll = () => {
            if (window.pageYOffset > 100) {
                state.hasAutoScrolled = true;
                window.removeEventListener('scroll', onManualScroll);
            }
        };

        // Delay adding the listener to ignore initial page-load scroll restored by browser
        setTimeout(() => {
            window.addEventListener('scroll', onManualScroll, { passive: true });
        }, 1000);
    }

    // ============================================
    // SCROLL EFFECTS
    // ============================================
    function setupScrollEffects() {
        // Parallax effect for hero (subtle)
        if (elements.hero) {
            window.addEventListener('scroll', () => {
                const scrolled = window.pageYOffset;
                const heroHeight = elements.hero.offsetHeight;

                if (scrolled < heroHeight) {
                    const parallax = scrolled * 0.3;
                    elements.hero.style.setProperty('--parallax-offset', `${parallax}px`);
                }
            }, { passive: true });
        }
    }

    // ============================================
    // ACTIVE NAVIGATION
    // ============================================
    function setupActiveNavigation() {
        const observerOptions = {
            root: null,
            rootMargin: '-50% 0px -50% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    updateActiveNav(id);
                }
            });
        }, observerOptions);

        elements.sections.forEach(section => {
            observer.observe(section);
        });
    }

    function updateActiveNav(activeId) {
        elements.navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${activeId}`) {
                link.classList.add('nav__link--active');
            } else {
                link.classList.remove('nav__link--active');
            }
        });
    }

    // ============================================
    // CONTACT FORM
    // ============================================
    function setupContactForm() {
        if (!elements.contactForm) return;

        elements.contactForm.addEventListener('submit', handleFormSubmit);

        // Input focus effects
        const inputs = elements.contactForm.querySelectorAll('.contact__input, .contact__textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('is-focused');
            });

            input.addEventListener('blur', () => {
                input.parentElement.classList.remove('is-focused');
                if (input.value) {
                    input.parentElement.classList.add('has-value');
                } else {
                    input.parentElement.classList.remove('has-value');
                }
            });
        });
    }

    function handleFormSubmit(e) {
        e.preventDefault();

        const form = e.target;
        const submitButton = form.querySelector('.contact__submit');
        const originalText = submitButton.querySelector('.contact__submit-text').textContent;

        // Basic validation
        if (!validateForm(form)) {
            return;
        }

        // Show loading state
        submitButton.disabled = true;
        submitButton.querySelector('.contact__submit-text').textContent = 'SENDING...';

        // Simulate form submission (replace with actual API call)
        setTimeout(() => {
            // Success state
            submitButton.querySelector('.contact__submit-text').textContent = 'MESSAGE SENT!';
            submitButton.style.background = '#00CC66';

            // Reset form
            setTimeout(() => {
                form.reset();
                submitButton.disabled = false;
                submitButton.querySelector('.contact__submit-text').textContent = originalText;
                submitButton.style.background = '';
            }, 2000);
        }, 1500);
    }

    function validateForm(form) {
        const inputs = form.querySelectorAll('[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                showError(input, 'This field is required');
            } else if (input.type === 'email' && !isValidEmail(input.value)) {
                isValid = false;
                showError(input, 'Please enter a valid email');
            } else {
                clearError(input);
            }
        });

        return isValid;
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showError(input, message) {
        const formGroup = input.parentElement;
        formGroup.classList.add('has-error');

        let errorElement = formGroup.querySelector('.contact__error');
        if (!errorElement) {
            errorElement = document.createElement('span');
            errorElement.className = 'contact__error';
            errorElement.style.cssText = `
                color: #FF3366;
                font-size: 12px;
                position: absolute;
                bottom: -20px;
                left: 0;
            `;
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    function clearError(input) {
        const formGroup = input.parentElement;
        formGroup.classList.remove('has-error');

        const errorElement = formGroup.querySelector('.contact__error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function throttle(func, limit) {
        let inThrottle;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // ============================================
    // KEYBOARD NAVIGATION
    // ============================================
    document.addEventListener('keydown', (e) => {
        // ESC key to scroll to top
        if (e.key === 'Escape') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // ============================================
    // FOCUS MANAGEMENT (Accessibility)
    // ============================================
    function handleFirstTab(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('user-is-tabbing');
            window.removeEventListener('keydown', handleFirstTab);
        }
    }
    window.addEventListener('keydown', handleFirstTab);

    // ============================================
    // PRELOADER (Optional)
    // ============================================
    window.addEventListener('load', () => {
        document.body.classList.add('loaded');

        // Remove preloader if exists
        const preloader = document.querySelector('.preloader');
        if (preloader) {
            preloader.style.opacity = '0';
            setTimeout(() => preloader.remove(), 500);
        }
    });

    // ============================================
    // INITIALIZE
    // ============================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // ============================================
    // EXPOSE PUBLIC API
    // ============================================
    window.TeamBH = {
        smoothScrollTo: smoothScrollTo,
        refresh: init
    };

})();