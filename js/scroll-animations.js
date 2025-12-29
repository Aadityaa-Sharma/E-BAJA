/**
 * VOLTEX Racing - E-BAJA 2025
 * Scroll Animations Module
 * Uses Intersection Observer for performant scroll-based animations
 */

(function() {
    'use strict';

    // Configuration
    const config = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
        animationClass: 'is-visible'
    };

    // Elements to animate
    const animationSelectors = [
        '.animate-on-scroll',
        '.animate-fade-in',
        '.animate-fade-up',
        '.animate-fade-down',
        '.animate-fade-left',
        '.animate-fade-right',
        '.animate-scale',
        '.animate-line',
        '.animate-counter',
        '.animate-image-reveal',
        '.animate-text-reveal',
        '.stagger-children',
        '.mission__content',
        '.mission__vertical-text',
        '.vehicle__image-wrapper',
        '.vehicle__specs',
        '.team__card',
        '.achievements__item',
        '.achievements__stat',
        '.sponsors__tier',
        '.contact__info',
        '.contact__form-wrapper'
    ];

    /**
     * Initialize scroll animations
     */
    function init() {
        // Check for Intersection Observer support
        if (!('IntersectionObserver' in window)) {
            // Fallback: Show all elements immediately
            showAllElements();
            return;
        }

        // Create observer
        const observer = createObserver();

        // Observe all animation targets
        observeElements(observer);

        // Add animation classes to elements that should animate
        prepareElements();
    }

    /**
     * Create Intersection Observer instance
     */
    function createObserver() {
        return new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add visible class
                    entry.target.classList.add(config.animationClass);
                    
                    // Animate counters if applicable
                    if (entry.target.classList.contains('animate-counter') || 
                        entry.target.closest('.achievements__stat') ||
                        entry.target.closest('.mission__stat')) {
                        animateCounter(entry.target);
                    }

                    // Unobserve after animation (one-time animation)
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: config.threshold,
            rootMargin: config.rootMargin
        });
    }

    /**
     * Observe elements matching selectors
     */
    function observeElements(observer) {
        animationSelectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(element => {
                observer.observe(element);
            });
        });
    }

    /**
     * Prepare elements by adding necessary classes
     */
    function prepareElements() {
        // Add animation classes to specific sections
        const sections = {
            mission: {
                content: '.mission__content',
                vertical: '.mission__vertical-text'
            },
            vehicle: {
                image: '.vehicle__image-wrapper',
                specs: '.vehicle__specs'
            },
            team: {
                cards: '.team__card'
            },
            achievements: {
                items: '.achievements__item',
                stats: '.achievements__stat'
            },
            sponsors: {
                tiers: '.sponsors__tier'
            },
            contact: {
                info: '.contact__info',
                form: '.contact__form-wrapper'
            }
        };

        // Mission section
        const missionContent = document.querySelector(sections.mission.content);
        if (missionContent) {
            missionContent.classList.add('animate-fade-right');
        }

        const missionVertical = document.querySelector(sections.mission.vertical);
        if (missionVertical) {
            missionVertical.classList.add('animate-fade-in');
        }

        // Vehicle section
        const vehicleImage = document.querySelector(sections.vehicle.image);
        if (vehicleImage) {
            vehicleImage.classList.add('animate-fade-right');
        }

        const vehicleSpecs = document.querySelector(sections.vehicle.specs);
        if (vehicleSpecs) {
            vehicleSpecs.classList.add('animate-fade-left');
        }

        // Team cards with staggered animation
        document.querySelectorAll(sections.team.cards).forEach((card, index) => {
            card.classList.add('animate-fade-up');
            card.setAttribute('data-delay', Math.min(index + 1, 8));
        });

        // Achievement items
        document.querySelectorAll(sections.achievements.items).forEach((item, index) => {
            item.classList.add('animate-fade-up');
            item.setAttribute('data-delay', Math.min(index + 1, 5));
        });

        // Achievement stats
        document.querySelectorAll(sections.achievements.stats).forEach((stat, index) => {
            stat.classList.add('animate-counter');
            stat.setAttribute('data-delay', index + 1);
        });

        // Sponsor tiers
        document.querySelectorAll(sections.sponsors.tiers).forEach((tier, index) => {
            tier.classList.add('animate-fade-up');
            tier.setAttribute('data-delay', index + 1);
        });

        // Contact section
        const contactInfo = document.querySelector(sections.contact.info);
        if (contactInfo) {
            contactInfo.classList.add('animate-fade-right');
        }

        const contactForm = document.querySelector(sections.contact.form);
        if (contactForm) {
            contactForm.classList.add('animate-fade-left');
        }
    }

    /**
     * Animate counter numbers
     */
    function animateCounter(element) {
        const numberElement = element.querySelector('.achievements__stat-number, .mission__stat-number');
        
        if (!numberElement) return;

        // Prefer data-count, fallback to parsing text content but only if it looks like a number
        let target = 0;
        let suffix = '';
        
        if (numberElement.dataset.count) {
            target = parseInt(numberElement.dataset.count, 10);
        } else {
            // Check if text content is a pure number or starts with one
            const text = numberElement.textContent.trim();
            const match = text.match(/^(\d+)(.*)$/);
            
            if (match) {
                target = parseInt(match[1], 10);
                suffix = match[2]; // Preserve suffix like "V", "+", "RD"
            } else {
                // If not a number, don't animate (e.g. "3RD" might be parsed as 3 but we might want to keep it simple)
                // Actually if it's "25+" match will be ["25+", "25", "+"]
                return; 
            }
        }
        
        if (isNaN(target)) return;

        const duration = 2000; // 2 seconds
        const start = performance.now();
        const startValue = 0;

        function update(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out-cubic)
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            
            const currentValue = Math.floor(startValue + (target - startValue) * easeProgress);
            
            // Only update if we're animating a number
            numberElement.textContent = currentValue.toString().padStart(2, '0') + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                numberElement.textContent = target.toString().padStart(2, '0') + suffix;
            }
        }

        requestAnimationFrame(update);
    }

    /**
     * Fallback for browsers without Intersection Observer
     */
    function showAllElements() {
        animationSelectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(element => {
                element.classList.add(config.animationClass);
            });
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export for external use
    window.ScrollAnimations = {
        init: init,
        refresh: function() {
            init();
        }
    };

})();