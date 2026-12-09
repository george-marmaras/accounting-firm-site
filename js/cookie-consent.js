/**
 * GDPR-compliant Cookie Consent Management
 * Nikos Damalas Accounting Website
 */

(function () {
    'use strict';

    const COOKIE_NAME = 'cookieConsent';
    const COOKIE_EXPIRY = 365;
    const ANALYTICS_ID = 'G-XXXXXXXXXX';

    const defaultConsent = {
        necessary: true,
        analytics: false,
        marketing: false
    };

    const isGreek = document.documentElement.lang === 'el';

    const messages = {
        en: {
            title: 'Cookie Consent',
            description: 'We use cookies to enhance your experience, analyze site traffic, and enable marketing features. You can customize your preferences or accept all.',
            necessary: 'Necessary Cookies',
            analytics: 'Analytics Cookies',
            marketing: 'Marketing Cookies',
            acceptAll: 'Accept All',
            rejectAll: 'Reject All',
            customize: 'Customize',
            save: 'Save Preferences',
            policyLink: 'Privacy Policy',
            necessaryDesc: 'Required for website functionality and security',
            analyticsDesc: 'Help us understand how you use our site',
            marketingDesc: 'Enable personalized ads and content'
        },
        el: {
            title: 'Σύμφωνη Χρήσης Cookies',
            description: 'Χρησιμοποιούμε cookies για να βελτιώσουμε την εμπειρία σας, να αναλύσουμε την κίνηση του ιστότοπου και να ενεργοποιήσουμε λειτουργίες μάρκετινγκ.',
            necessary: 'Απαραίτητα Cookies',
            analytics: 'Cookies Ανάλυσης',
            marketing: 'Cookies Μάρκετινγκ',
            acceptAll: 'Αποδοχή Όλων',
            rejectAll: 'Απόρριψη Όλων',
            customize: 'Προσαρμογή',
            save: 'Αποθήκευση Προτιμήσεων',
            policyLink: 'Πολιτική Απορρήτου',
            necessaryDesc: 'Απαραίτητα για τη λειτουργία και την ασφάλεια του ιστότοπου',
            analyticsDesc: 'Μας βοηθούν να κατανοήσουμε τον τρόπο χρήσης του ιστότοπου',
            marketingDesc: 'Ενεργοποιήστε εξατομικευμένες διαφημίσεις και περιεχόμενο'
        }
    };

    const strings = isGreek ? messages.el : messages.en;

    function getConsent() {
        const stored = localStorage.getItem(COOKIE_NAME);
        return stored ? JSON.parse(stored) : null;
    }

    function saveConsent(consent) {
        localStorage.setItem(COOKIE_NAME, JSON.stringify(consent));
        const date = new Date();
        date.setTime(date.getTime() + COOKIE_EXPIRY * 24 * 60 * 60 * 1000);
        document.cookie = `${COOKIE_NAME}Expiry=${date.toUTCString()}; path=/; SameSite=Strict`;
    }

    function shouldShowBanner() {
        return !getConsent();
    }

    function loadAnalytics() {
        const consent = getConsent();
        if (!consent || !consent.analytics) return;

        if (ANALYTICS_ID !== 'G-XXXXXXXXXX') {
            const script = document.createElement('script');
            script.async = true;
            script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
            document.head.appendChild(script);

            window.dataLayer = window.dataLayer || [];
            window.gtag = function () { window.dataLayer.push(arguments); };
            window.gtag('js', new Date());
            window.gtag('config', ANALYTICS_ID, { 'anonymize_ip': true, 'cookie_flags': 'SameSite=None;Secure' });
        }
    }

    function createBanner() {
        const banner = document.createElement('div');
        banner.id = 'cookie-consent-banner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', strings.title);
        banner.innerHTML = `
      <div class="cookie-consent-container">
        <div class="cookie-consent-content">
          <h2>${strings.title}</h2>
          <p>${strings.description}</p>
          
          <div class="cookie-consent-options">
            <label class="cookie-option">
              <input type="checkbox" id="necessary" checked disabled>
              <span class="cookie-label">
                <strong>${strings.necessary}</strong>
                <small>${strings.necessaryDesc}</small>
              </span>
            </label>
            
            <label class="cookie-option">
              <input type="checkbox" id="analytics">
              <span class="cookie-label">
                <strong>${strings.analytics}</strong>
                <small>${strings.analyticsDesc}</small>
              </span>
            </label>
            
            <label class="cookie-option">
              <input type="checkbox" id="marketing">
              <span class="cookie-label">
                <strong>${strings.marketing}</strong>
                <small>${strings.marketingDesc}</small>
              </span>
            </label>
          </div>
        </div>

        <div class="cookie-consent-actions">
          <button id="cookie-reject" class="btn-secondary">${strings.rejectAll}</button>
          <button id="cookie-save" class="btn-secondary">${strings.customize}</button>
          <button id="cookie-accept" class="btn-primary">${strings.acceptAll}</button>
        </div>

        <div class="cookie-consent-footer">
          <a href="${isGreek ? '/Greek/privacy-policy.html' : '/privacy-policy.html'}" target="_blank" rel="noopener noreferrer">
            ${strings.policyLink}
          </a>
        </div>
      </div>
    `;

        document.body.appendChild(banner);

        document.getElementById('cookie-accept').addEventListener('click', acceptAll);
        document.getElementById('cookie-reject').addEventListener('click', rejectAll);
        document.getElementById('cookie-save').addEventListener('click', savePref);
    }

    function acceptAll() {
        const consent = { ...defaultConsent, analytics: true, marketing: true };
        saveConsent(consent);
        removeBanner();
        loadAnalytics();
    }

    function rejectAll() {
        const consent = { ...defaultConsent };
        saveConsent(consent);
        removeBanner();
    }

    function savePref() {
        const consent = {
            necessary: true,
            analytics: document.getElementById('analytics').checked,
            marketing: document.getElementById('marketing').checked
        };
        saveConsent(consent);
        removeBanner();
        loadAnalytics();
    }

    function removeBanner() {
        const banner = document.getElementById('cookie-consent-banner');
        if (banner) {
            banner.classList.add('fade-out');
            setTimeout(() => banner.remove(), 300);
        }
    }

    function init() {
        if (shouldShowBanner()) {
            createBanner();
        } else {
            loadAnalytics();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.cookieConsent = {
        getConsent: getConsent,
        saveConsent: saveConsent,
        removeBanner: removeBanner
    };
})();
