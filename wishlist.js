(function () {
    'use strict';

    var store = CineBook.store;
    var CARD_SELECTOR = '.movie-card, .upcoming-movie-card';
    var HEART_SVG =
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
        '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>' +
        '</svg>';

    var filterActive = false;

    function notifyChanged() {
        document.dispatchEvent(new CustomEvent('cinebook:wishlist-changed'));
    }

    function createHeart() {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'wishlist-btn';
        button.innerHTML = HEART_SVG;
        return button;
    }

    function setHeartState(button, title, active) {
        var label = (active ? 'Remove ' : 'Add ') + title + (active ? ' from' : ' to') + ' wishlist';
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', label);
        button.title = label;
    }

    function updateCounter() {
        var counter = document.getElementById('wishlist-count');
        if (counter) counter.textContent = store.getWishlist().length;
    }

    function updateFilterButton() {
        var button = document.getElementById('wishlist-filter-btn');
        if (!button) return;
        button.classList.toggle('is-active', filterActive);
        button.setAttribute('aria-pressed', String(filterActive));
    }

    function refresh() {
        document.querySelectorAll(CARD_SELECTOR).forEach(function (card) {
            var heading = card.querySelector('h3');
            var imageBox = card.querySelector('.movie-image, .upcoming-movie-image');
            if (!heading || !imageBox) return;

            var title = heading.textContent.trim();
            var heart = card.querySelector('.wishlist-btn');
            if (!heart) {
                heart = createHeart();
                imageBox.appendChild(heart);
            }
            setHeartState(heart, title, store.inWishlist(title));
        });
        updateCounter();
        updateFilterButton();
    }

    function setFilter(active) {
        active = !!active;
        if (active === filterActive) return;
        filterActive = active;
        updateFilterButton();
        document.dispatchEvent(new CustomEvent('cinebook:wishlist-filter-changed'));
    }

    document.addEventListener('click', function (event) {
        var filterButton = event.target.closest('#wishlist-filter-btn');
        if (filterButton) {
            setFilter(!filterActive);
            return;
        }

        var heart = event.target.closest('.wishlist-btn');
        if (!heart) return;

        var card = heart.closest(CARD_SELECTOR);
        if (!card) return;

        event.preventDefault();
        store.toggleWishlist(CineBook.movies.getMovieData(card));
        refresh();
        notifyChanged();
    });

    document.addEventListener('DOMContentLoaded', refresh);

    window.addEventListener('pageshow', function (event) {
        if (event.persisted) {
            refresh();
            notifyChanged();
        }
    });

    window.addEventListener('storage', function (event) {
        if (event.key === store.WISHLIST_KEY) {
            refresh();
            notifyChanged();
        }
    });

    window.CineBook.wishlist = {
        refresh: refresh,
        isFilterActive: function () { return filterActive; },
        setFilter: setFilter
    };
})();
