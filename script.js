function slowSmoothScroll(targetId, duration) {
    const target = document.querySelector(targetId);
    if (!target) return;

    const targetPosition = target.getBoundingClientRect().top + window.scrollY;
    const startPosition = window.scrollY;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
    }

    function easeInOutQuad(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}

function downloadVCard(btn) {
    const label = btn.querySelector('.link-btn__label');
    const originalText = label.textContent;
    btn.disabled = true;
    label.textContent = 'Saving\u2026';
    setTimeout(function () {
        var vcf = [
            'BEGIN:VCARD','VERSION:3.0',
            'FN:Aestinema','ORG:Aestinema Creative',
            'TITLE:Creative Entertainment & Choreography',
            'TEL;TYPE=WORK,VOICE:+212621725966',
            'EMAIL:info@aestinema.com',
            'URL:https://www.aestinema.com',
            'END:VCARD'
        ].join('\n');
        var blob = new Blob([vcf], { type: 'text/vcard' });
        var url  = URL.createObjectURL(blob);
        var a    = document.createElement('a');
        a.download = 'Aestinema_Contact.vcf';
        a.href = url;
        a.click();
        URL.revokeObjectURL(url); // Clean up the object URL
        label.textContent = 'Saved \u2713';
        btn.classList.add('link-btn--done');
        setTimeout(() => { label.textContent = originalText; btn.disabled = false; }, 2000);
    }, 350);
}

document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('saveContactBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', function () { downloadVCard(this); });
    }

    const scrollHint = document.querySelector('.scroll-hint');
    if (scrollHint) {
        scrollHint.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            slowSmoothScroll(target, 800); // Faster 0.8s scroll
        });
    }

    // Auto-scroll for Services Grid on Mobile
    const servicesGrid = document.querySelector('.services-grid');
    if (servicesGrid) {
        let isAutoScrolling = true;
        let interval;

        const startAutoScroll = () => {
            interval = setInterval(() => {
                if (window.innerWidth <= 768 && isAutoScrolling) {
                    const firstItem = servicesGrid.querySelector('.service-item');
                    if (!firstItem) return;
                    const scrollStep = firstItem.offsetWidth + 30; // Card width + gap
                    
                    if (servicesGrid.scrollLeft + servicesGrid.offsetWidth >= servicesGrid.scrollWidth - 10) {
                        servicesGrid.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        servicesGrid.scrollBy({ left: scrollStep, behavior: 'smooth' });
                    }
                }
            }, 2500); // Faster transitions every 2.5 seconds
        };

        startAutoScroll();

        // Pause scrolling when the user interacts with the cards
        const pauseAutoScroll = () => { isAutoScrolling = false; };
        const resumeAutoScroll = () => {
            clearTimeout(servicesGrid.resumeTimeout);
            servicesGrid.resumeTimeout = setTimeout(() => isAutoScrolling = true, 5000);
        };

        servicesGrid.addEventListener('touchstart', pauseAutoScroll, { passive: true });
        servicesGrid.addEventListener('touchend', resumeAutoScroll, { passive: true });
    }

    // Reveal Animation on Scroll
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
            }
        });
    }, observerOptions);
    document.querySelectorAll('.service-item, .work-card').forEach(el => observer.observe(el));

    // Back to Top Logic
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 600) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            slowSmoothScroll('#top', 800);
        });
    }
});