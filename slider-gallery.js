document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    const slider = document.querySelector('.view');
    if (slider) {
        const slideElement = slider.querySelector('.slider-slide');
        const titleElement = slider.querySelector('.view-text h1');
        const textElement = slider.querySelector('.view-text p');
        const imageElement = slider.querySelector('.image img');
        const dotsContainer = slider.querySelector('.slider-dots');
        const prevButton = slider.querySelector('.slider-prev');
        const nextButton = slider.querySelector('.slider-next');

        const slides = [
            {
                title: 'Experience Cinema Like Never Before',
                text: 'Book your tickets for the latest blockbusters at CineBook. Premium screens, Dolby Atmos sound, and unforgettable experiences await you.',
                image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800',
                alt: 'Featured cinema screen'
            },
            {
                title: 'Action That Keeps You Watching',
                text: 'Discover gripping stories, powerful performances, and the biggest releases now showing at CineBook.',
                image: 'https://tse4.mm.bing.net/th/id/OIP.ragc0xCHEgb9ykR_tY09DQAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3',
                alt: 'Dhurandhar movie poster'
            },
            {
                title: 'Your Next Big Screen Adventure',
                text: 'From thrillers to family favorites, find your perfect movie and reserve your seat in just a few clicks.',
                image: 'https://wallpaperaccess.com/full/9557465.jpg',
                alt: 'Pushpa 2 movie poster'
            },
            {
                title: 'Stories Made for the Big Screen',
                text: 'Enjoy immersive visuals, premium comfort, and unforgettable moments with every CineBook booking.',
                image: 'https://tse2.mm.bing.net/th/id/OIP.Ly4lo90fAI9FO-FBR_ISKgHaJQ?r=0&rs=1&pid=ImgDetMain&o=7&rm=3',
                alt: 'Adipurush movie poster'
            }
        ];

        let currentSlide = 0;
        let timerId;

        slides.forEach((slide, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'slider-dot';
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', 'Show slide ' + (index + 1));
            dot.addEventListener('click', function () {
                showSlide(index);
                restartTimer();
            });
            dotsContainer.appendChild(dot);
        });

        const dots = Array.from(dotsContainer.querySelectorAll('.slider-dot'));

        function showSlide(index) {
            currentSlide = (index + slides.length) % slides.length;
            slideElement.classList.add('is-changing');

            window.setTimeout(function () {
                const slide = slides[currentSlide];
                titleElement.textContent = slide.title;
                textElement.textContent = slide.text;
                imageElement.src = slide.image;
                imageElement.alt = slide.alt;
                dots.forEach((dot, dotIndex) => {
                    const active = dotIndex === currentSlide;
                    dot.classList.toggle('is-active', active);
                    dot.setAttribute('aria-selected', String(active));
                });
                slideElement.classList.remove('is-changing');
            }, 180);
        }

        function restartTimer() {
            window.clearInterval(timerId);
            timerId = window.setInterval(function () {
                showSlide(currentSlide + 1);
            }, 2000);
        }

        prevButton.addEventListener('click', function () {
            showSlide(currentSlide - 1);
            restartTimer();
        });
        nextButton.addEventListener('click', function () {
            showSlide(currentSlide + 1);
            restartTimer();
        });

        slider.addEventListener('mouseenter', function () {
            window.clearInterval(timerId);
        });
        slider.addEventListener('mouseleave', restartTimer);

        showSlide(0);
        restartTimer();
    }

    const previewSelector = '.movie-image img, .upcoming-movie-image img, .theater-card img, .about-image img, .image img, .movie-popup-poster img, #booking-poster';
    const preview = document.createElement('div');
    preview.className = 'image-preview';
    preview.setAttribute('aria-hidden', 'true');
    preview.innerHTML = '<img class="image-preview-image" src="" alt="">';
    document.body.appendChild(preview);

    const previewImage = preview.querySelector('.image-preview-image');
    let previewTrigger = null;
    let closeTimer = null;
    let cleanupTimer = null;

    function setPreviewAccessibility(image) {
        if (!image.hasAttribute('tabindex')) image.setAttribute('tabindex', '0');
        if (!image.hasAttribute('role')) image.setAttribute('role', 'button');
        if (!image.hasAttribute('aria-label')) {
            image.setAttribute('aria-label', (image.alt || 'Movie poster') + '. Show larger preview');
        }
    }

    function positionPreview(image) {
        if (window.matchMedia('(max-width: 768px)').matches) {
            preview.style.left = '50vw';
            preview.style.top = '50vh';
            return;
        }

        const triggerRect = image.getBoundingClientRect();
        const previewRect = preview.getBoundingClientRect();
        const gap = 16;
        const edge = 16;
        let left = triggerRect.right + gap;

        if (left + previewRect.width > window.innerWidth - edge) {
            left = triggerRect.left - previewRect.width - gap;
        }
        left = Math.max(edge, Math.min(left, window.innerWidth - previewRect.width - edge));

        let top = triggerRect.top;
        if (top + previewRect.height > window.innerHeight - edge) {
            top = window.innerHeight - previewRect.height - edge;
        }
        top = Math.max(edge, top);

        preview.style.left = left + 'px';
        preview.style.top = top + 'px';
    }

    function revealPreview(image) {
        if (previewTrigger !== image) return;
        positionPreview(image);
        preview.classList.add('is-open');
        preview.setAttribute('aria-hidden', 'false');
    }

    function openPreview(image) {
        if (previewTrigger === image) return;
        window.clearTimeout(closeTimer);
        window.clearTimeout(cleanupTimer);
        previewTrigger = image;
        preview.classList.remove('is-open');
        preview.setAttribute('aria-hidden', 'true');
        previewImage.onload = function () {
            revealPreview(image);
        };
        previewImage.onerror = function () {
            if (previewTrigger === image) closePreview();
        };
        previewImage.alt = image.alt || 'Movie poster';
        previewImage.src = image.currentSrc || image.src;

        if (previewImage.complete && previewImage.naturalWidth) {
            revealPreview(image);
        }
    }

    function closePreview() {
        window.clearTimeout(closeTimer);
        closeTimer = null;
        preview.classList.remove('is-open');
        preview.setAttribute('aria-hidden', 'true');
        previewTrigger = null;
        previewImage.onload = null;
        previewImage.onerror = null;
        window.clearTimeout(cleanupTimer);
        cleanupTimer = window.setTimeout(function () {
            if (!previewTrigger && !preview.classList.contains('is-open')) {
                previewImage.removeAttribute('src');
            }
            cleanupTimer = null;
        }, 300);
    }

    function scheduleClose() {
        if (closeTimer !== null) return;
        closeTimer = window.setTimeout(closePreview, 180);
    }

    function isWithin(element, x, y) {
        const rect = element.getBoundingClientRect();
        return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    }

    document.querySelectorAll(previewSelector).forEach(setPreviewAccessibility);

    const observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
            mutation.addedNodes.forEach(function (node) {
                if (node.nodeType !== Node.ELEMENT_NODE) return;
                if (node.matches(previewSelector)) setPreviewAccessibility(node);
                node.querySelectorAll(previewSelector).forEach(setPreviewAccessibility);
            });
        });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'touch') return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (target.closest('.image-preview')) return;

        const image = target.closest(previewSelector);
        if (image) {
            if (previewTrigger === image && preview.classList.contains('is-open')) {
                closePreview();
            } else {
                openPreview(image);
            }
        } else if (previewTrigger) {
            closePreview();
        }
    });

    document.addEventListener('pointerover', function (event) {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        const image = target.closest(previewSelector);
        if (image) openPreview(image);
    });

    document.addEventListener('pointermove', function (event) {
        if (!previewTrigger || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;
        if (isWithin(previewTrigger, event.clientX, event.clientY) ||
            (preview.classList.contains('is-open') && isWithin(preview, event.clientX, event.clientY))) {
            window.clearTimeout(closeTimer);
            closeTimer = null;
        } else {
            scheduleClose();
        }
    });

    document.addEventListener('focusin', function (event) {
        if (!window.matchMedia('(hover: hover)').matches) return;
        const target = event.target;
        if (target instanceof Element && target.matches(previewSelector)) openPreview(target);
    });

    document.addEventListener('focusout', function (event) {
        if (event.target === previewTrigger) scheduleClose();
    });

    window.addEventListener('resize', function () {
        if (previewTrigger && preview.classList.contains('is-open')) {
            positionPreview(previewTrigger);
        }
    });
    window.addEventListener('scroll', closePreview, { passive: true });
    window.addEventListener('blur', closePreview);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closePreview();
        const target = event.target;
        if ((event.key === 'Enter' || event.key === ' ') &&
            target instanceof Element && target.matches(previewSelector)) {
            event.preventDefault();
            openPreview(target);
        }
    });
});
