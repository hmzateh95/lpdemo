/**
 * OPERA GX PRELANDER - MAIN.JS
 * Configuration, dynamic injection, tracking, and analytics
 */

(function() {
    'use strict';

    /* ============================================
       CONFIGURATION VARIABLES
       Edit these values to customize the prelander
       ============================================ */
    
    const LOGO_URL = "https://cdn-production-opera-website.operacdn.com/staticfiles/assets/images/logo/gx/opera-gx__logo--white.160608602ec9.svg";
    const CTA_URL = "https://www.opera.com/gx";
    const CTA_TEXT = "Download Opera GX";
    const BRAND_NAME = "Opera GX";
    
    // A/B Testing variants (change these to test different versions)
    const PAGE_VARIANT = "A";
    const HEADLINE_TEXT = "Built for Gamers"; // Can be A/B tested
    const BULLETS = [
        { icon: "🛡️", text: "Free built-in VPN – no limits, no logs" },
        { icon: "⚡", text: "CPU & RAM limiter for smoother gaming" },
        { icon: "🎨", text: "Fully customizable with RGB themes" }
    ];

    /* ============================================
       TRACKING PARAMETER HANDLING
       ============================================ */
    
    /**
     * Extracts tracking parameters from current URL
     * @returns {Object} Object containing clickid and utm parameters
     */
    function getTrackingParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const trackingParams = {};
        
        // List of parameters to preserve
        const paramsToTrack = [
            'clickid',
            'utm_source',
            'utm_medium',
            'utm_campaign',
            'utm_term',
            'utm_content',
            'ref',
            'source'
        ];
        
        paramsToTrack.forEach(param => {
            const value = urlParams.get(param);
            if (value) {
                trackingParams[param] = value;
            }
        });
        
        return trackingParams;
    }

    /**
     * Appends tracking parameters to CTA URL
     * @param {string} baseUrl - The base CTA URL
     * @param {Object} params - Tracking parameters to append
     * @returns {string} URL with appended parameters
     */
    function buildCtaUrl(baseUrl, params) {
        if (Object.keys(params).length === 0) {
            return baseUrl;
        }
        
        try {
            const url = new URL(baseUrl);
            
            Object.entries(params).forEach(([key, value]) => {
                // Don't overwrite existing parameters
                if (!url.searchParams.has(key)) {
                    url.searchParams.append(key, value);
                }
            });
            
            return url.toString();
        } catch (e) {
            // Fallback for invalid URLs
            const separator = baseUrl.includes('?') ? '&' : '?';
            const paramString = new URLSearchParams(params).toString();
            return baseUrl + separator + paramString;
        }
    }

    /* ============================================
       ANALYTICS / DATALAYER
       ============================================ */
    
    // Initialize dataLayer
    window.dataLayer = window.dataLayer || [];

    /**
     * Pushes CTA click event to dataLayer
     * @param {string} ctaLocation - Where the CTA was clicked (header, footer, scroll)
     */
    function trackCtaClick(ctaLocation) {
        const trackingParams = getTrackingParams();
        
        window.dataLayer.push({
            event: 'prelander_click',
            cta_location: ctaLocation,
            page_variant: PAGE_VARIANT,
            clickid: trackingParams.clickid || null,
            utm_source: trackingParams.utm_source || null,
            utm_medium: trackingParams.utm_medium || null,
            utm_campaign: trackingParams.utm_campaign || null,
            timestamp: new Date().toISOString()
        });
    }

    /* ============================================
       DOM INJECTION
       ============================================ */
    
    /**
     * Injects dynamic content into the page
     */
    function injectContent() {
        const trackingParams = getTrackingParams();
        const finalCtaUrl = buildCtaUrl(CTA_URL, trackingParams);
        
        // Logo
        const logoEl = document.getElementById('logo');
        if (logoEl) {
            logoEl.src = LOGO_URL;
            logoEl.alt = BRAND_NAME + ' Logo';
        }
        
        // Brand name injections
        const brandElements = [
            'brand-name-why',
            'brand-name-footer',
            'brand-name-scroll'
        ];
        
        brandElements.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = BRAND_NAME;
            }
        });
        
        // CTA buttons
        const ctaElements = [
            { linkId: 'cta-header', textId: 'cta-header-text', location: 'header' },
            { linkId: 'cta-footer', textId: 'cta-footer-text', location: 'footer' },
            { linkId: 'cta-scroll', textId: 'cta-scroll-text', location: 'scroll' }
        ];
        
        ctaElements.forEach(cta => {
            const linkEl = document.getElementById(cta.linkId);
            const textEl = document.getElementById(cta.textId);
            
            if (linkEl) {
                linkEl.href = finalCtaUrl;
                linkEl.addEventListener('click', () => trackCtaClick(cta.location));
            }
            
            if (textEl) {
                textEl.textContent = CTA_TEXT;
            }
        });
        
        // Current year in footer
        const yearEl = document.getElementById('current-year');
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }
        
        // A/B testable headline (if needed)
        const headlineAccent = document.querySelector('.hero__title-accent');
        if (headlineAccent && HEADLINE_TEXT) {
            headlineAccent.textContent = HEADLINE_TEXT;
        }
        
        // A/B testable bullets (if needed)
        const benefitsList = document.querySelector('.hero__benefits');
        if (benefitsList && BULLETS.length > 0) {
            benefitsList.innerHTML = BULLETS.map(bullet => `
                <li class="hero__benefit">
                    <span class="hero__benefit-icon" aria-hidden="true">${bullet.icon}</span>
                    <span>${bullet.text}</span>
                </li>
            `).join('');
        }
    }

    /* ============================================
       SCROLL INTENT CTA
       ============================================ */
    
    /**
     * Handles scroll-triggered sticky CTA bar
     */
    function initScrollIntent() {
        const scrollCta = document.getElementById('scroll-cta');
        if (!scrollCta) return;
        
        const threshold = 0.35; // 35% of page
        let isVisible = false;
        let ticking = false;
        
        function updateScrollCta() {
            const scrolled = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? scrolled / docHeight : 0;
            
            if (scrollPercent >= threshold && !isVisible) {
                scrollCta.classList.add('is-visible');
                scrollCta.setAttribute('aria-hidden', 'false');
                isVisible = true;
            } else if (scrollPercent < threshold && isVisible) {
                scrollCta.classList.remove('is-visible');
                scrollCta.setAttribute('aria-hidden', 'true');
                isVisible = false;
            }
            
            ticking = false;
        }
        
        function onScroll() {
            if (!ticking) {
                requestAnimationFrame(updateScrollCta);
                ticking = true;
            }
        }
        
        window.addEventListener('scroll', onScroll, { passive: true });
        
        // Initial check
        updateScrollCta();
    }

    /* ============================================
       MODAL HANDLING
       ============================================ */
    
    /**
     * Initializes modal open/close functionality
     */
    function initModals() {
        // Open modal buttons
        const modalTriggers = document.querySelectorAll('[data-modal]');
        
        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const modalId = 'modal-' + trigger.dataset.modal;
                const modal = document.getElementById(modalId);
                
                if (modal && typeof modal.showModal === 'function') {
                    modal.showModal();
                }
            });
        });
        
        // Close modal buttons
        const closeButtons = document.querySelectorAll('[data-close]');
        
        closeButtons.forEach(button => {
            button.addEventListener('click', () => {
                const modal = button.closest('.modal');
                if (modal && typeof modal.close === 'function') {
                    modal.close();
                }
            });
        });
        
        // Close on backdrop click
        const modals = document.querySelectorAll('.modal');
        
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.close();
                }
            });
            
            // Close on Escape key (native dialog behavior, but ensuring it works)
            modal.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    modal.close();
                }
            });
        });
    }

    /* ============================================
       FAQ ACCORDION TRACKING (OPTIONAL)
       ============================================ */
    
    /**
     * Tracks FAQ interactions for analytics
     */
    function initFaqTracking() {
        const faqItems = document.querySelectorAll('.faq__item');
        
        faqItems.forEach((item, index) => {
            item.addEventListener('toggle', () => {
                if (item.open) {
                    window.dataLayer.push({
                        event: 'faq_open',
                        faq_index: index + 1,
                        faq_question: item.querySelector('.faq__question')?.textContent?.trim() || '',
                        page_variant: PAGE_VARIANT
                    });
                }
            });
        });
    }

    /* ============================================
       INITIALIZATION
       ============================================ */
    
    function init() {
        injectContent();
        initScrollIntent();
        initModals();
        initFaqTracking();
        
        // Track page view
        window.dataLayer.push({
            event: 'prelander_view',
            page_variant: PAGE_VARIANT,
            ...getTrackingParams()
        });
    }
    
    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
