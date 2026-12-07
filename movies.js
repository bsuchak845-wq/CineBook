document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const { getMeta, parseDescription, bindCardButtons } = CineBook.movies;

    const $ = (selector, parent = document) => parent.querySelector(selector);
    const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

    const searchInput = $('.search-bar input');
    const searchButton = $('.search-btn');
    const resetButton = $('.reset-btn');
    const [genreSelect, languageSelect, sortSelect] = $$('.filter-box select');
    const movieGrids = $$('.movie-grid');
    if (!movieGrids.length) return;

    const firstGrid = movieGrids[0];

    const hiddenByDefault = new Set([
        'Dhurandhar', 'Pushpa 2', 'Adipurush', 'Dhamaal 4',
        'Hanuman Ansh', 'Mirzapur', 'Spider Man', 'Toxic'
    ]);

    const additionalMovies = [
        ['Dhurandhar', 'Action • Revenge • 2h 15m', 'https://tse4.mm.bing.net/th/id/OIP.ragc0xCHEgb9ykR_tY09DQAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3'],
        ['Pushpa 2', 'Action • Thriller • 2h 10m', 'https://wallpaperaccess.com/full/9557465.jpg'],
        ['Adipurush', 'Action • Adventure • 2h 50m', 'https://tse2.mm.bing.net/th/id/OIP.Ly4lo90fAI9FO-FBR_ISKgHaJQ?r=0&rs=1&pid=ImgDetMain&o=7&rm=3'],
        ['Dhamaal 4', 'Comedy • Action • 2h 05m', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoNOp5imwJSK3k8obPrmh2rIO7TOXD2oxX6IYkbFyx1w&s=10'],
        ['Hanuman Ansh', 'Drama • Emotional • 2h 15m', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRddkqlZqMxgTSSJT31OtlLQadiKt9bYYBO05q4FYQTFw&s'],
        ['Mirzapur', 'Action • Gangster • Thriller • 2h 30m', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMXPpFM7SjDb8IBHxnwzucVYMF6fYuLvEV2TI-2ihphw&s'],
        ['Spider Man', 'Action • Adventure • 2h 25m', 'https://tse2.mm.bing.net/th/id/OIP.UhAI7QN_YOMzesbjxTjfrQHaLH?r=0&rs=1&pid=ImgDetMain&o=7&rm=3'],
        ['Toxic', 'Action • Adventure • 2h 20m', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9qDpnVQKTFw519kFFFEOWaJ9U-upbcW2s-J_PNhcpOA&s=10']
    ];

    const getTitle = card => $('h3', card)?.textContent.trim() || '';
    const getDescription = card => $('.movie-info p', card)?.textContent.trim() || '';
    const getAllCards = () => movieGrids.flatMap(grid => $$('.movie-card', grid));

    function createMovieCard([title, details, imageUrl]) {
        const card = document.createElement('article');
        card.className = 'movie-card';
        card.innerHTML = `
            <div class="movie-image">
                <img alt="" loading="lazy">
            </div>
            <div class="movie-info">
                <h3></h3>
                <p></p>
                <div class="movie-actions">
                    <a href="booking.html" class="book-btn">Book Ticket</a>
                    <a href="#" class="details-btn">View Details</a>
                </div>
            </div>`;

        const image = $('img', card);
        image.src = imageUrl;
        image.alt = title;
        $('h3', card).textContent = title;
        $('.movie-info p', card).textContent = details;
        return card;
    }

    const existingTitles = new Set(getAllCards().map(card => getTitle(card).toLowerCase()));
    additionalMovies.forEach(movie => {
        const key = movie[0].toLowerCase();
        if (existingTitles.has(key)) return;
        firstGrid.appendChild(createMovieCard(movie));
        existingTitles.add(key);
    });

    const originalPlacement = getAllCards().map(card => ({ card, grid: card.parentElement }));

    function filterMovies() {
        const search = searchInput?.value.trim().toLowerCase() || '';
        const genre = genreSelect?.value.trim().toLowerCase() || 'all genres';
        const language = languageSelect?.value.trim().toLowerCase() || 'all languages';
        const allGenres = genre === 'all genres';
        const allLanguages = language === 'all languages';
        const wishlistOnly = CineBook.wishlist.isFilterActive();
        const filtersActive = !allGenres || !allLanguages || !!search || wishlistOnly;
        let visibleCount = 0;

        getAllCards().forEach(card => {
            const title = getTitle(card);
            const description = getDescription(card);
            const cardLanguage = (getMeta(title).language || '').toLowerCase();

            const matchesSearch = !search ||
                title.toLowerCase().includes(search) || description.toLowerCase().includes(search);
            const matchesGenre = allGenres ||
                parseDescription(description).genres.some(g => g.toLowerCase() === genre);
            const matchesLanguage = allLanguages || cardLanguage === language;
            const matchesWishlist = !wishlistOnly || CineBook.store.inWishlist(title);
            const canShow = !hiddenByDefault.has(title) || filtersActive;

            const visible = matchesSearch && matchesGenre && matchesLanguage && matchesWishlist && canShow;
            card.style.display = visible ? '' : 'none';
            if (visible) visibleCount++;
        });

        updateWishlistEmptyMessage(wishlistOnly, visibleCount);
    }

    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'wishlist-empty';
    emptyMessage.hidden = true;
    movieGrids[movieGrids.length - 1].after(emptyMessage);

    function updateWishlistEmptyMessage(wishlistOnly, visibleCount) {
        emptyMessage.hidden = !(wishlistOnly && visibleCount === 0);
        emptyMessage.textContent = CineBook.store.getWishlist().length
            ? 'No wishlist movies match your search or filters.'
            : 'Your wishlist is empty. Tap the heart on a movie poster to add it.';
    }

    function sortMovies() {
        const cards = getAllCards();
        const mode = sortSelect?.value;
        const numeric = (value, fallback = 0) => (Number.isNaN(value) ? fallback : value);

        if (mode === 'A-Z') {
            cards.sort((a, b) => getTitle(a).localeCompare(getTitle(b)));
        } else if (mode === 'Rating') {
            cards.sort((a, b) =>
                numeric(parseFloat(getMeta(getTitle(b)).rating)) -
                numeric(parseFloat(getMeta(getTitle(a)).rating)));
        } else if (mode === 'Newest') {
            cards.sort((a, b) =>
                numeric(Date.parse(getMeta(getTitle(b)).releaseDate)) -
                numeric(Date.parse(getMeta(getTitle(a)).releaseDate)));
        } else {
            filterMovies();
            return;
        }

        cards.forEach(card => firstGrid.appendChild(card));
        filterMovies();
    }

    function restoreOriginalOrder() {
        originalPlacement.forEach(({ card, grid }) => grid.appendChild(card));
    }

    searchButton?.addEventListener('click', filterMovies);
    searchInput?.addEventListener('input', filterMovies);
    genreSelect?.addEventListener('change', filterMovies);
    languageSelect?.addEventListener('change', filterMovies);
    sortSelect?.addEventListener('change', sortMovies);

    resetButton?.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        [genreSelect, languageSelect, sortSelect].forEach(select => {
            if (select) select.selectedIndex = 0;
        });
        CineBook.wishlist.setFilter(false);
        restoreOriginalOrder();
        filterMovies();
    });

    document.addEventListener('cinebook:wishlist-changed', filterMovies);
    document.addEventListener('cinebook:wishlist-filter-changed', filterMovies);

    bindCardButtons('.movie-card');
    filterMovies();
});
