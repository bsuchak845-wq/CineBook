(function () {
    'use strict';

    var DURATION_PATTERN = /^\d+\s*h(?:\s*\d+\s*m)?$/i;

    var MOVIES = {
        'Chhaava':                  { language: 'Hindi',    rating: '7.3/10', releaseDate: '2025-02-14', trailer: 'https://www.youtube.com/watch?v=hs3w32RG8L8' },
        'Housefull 5':              { language: 'Hindi',    rating: '3.3/10', releaseDate: '2025-06-06', trailer: 'https://www.youtube.com/watch?v=xGQuT1wm2qk' },
        'Jolly LLB 3':              { language: 'Hindi',    rating: '6.4/10', releaseDate: '2025-09-19', trailer: 'https://www.youtube.com/watch?v=eSgJ8PfSUSk' },
        'War 2':                    { language: 'Hindi',    rating: '5.1/10', releaseDate: '2025-08-14', trailer: 'https://www.youtube.com/watch?v=mjBym9uKth4' },
        'Avatar: The Way of Water': { language: 'English',  rating: '7.5/10', releaseDate: '2022-12-16', trailer: 'https://www.youtube.com/watch?v=d9MyW72ELq0' },
        'Avengers: Endgame':        { language: 'English',  rating: '8.4/10', releaseDate: '2019-04-26', trailer: 'https://www.youtube.com/watch?v=TcMBFSGVi1c' },
        'Mission: Impossible':      { language: 'English',  rating: '7.2/10', releaseDate: '1996-05-22', trailer: 'https://www.youtube.com/watch?v=fsQgc9pCyDU' },
        'Jurassic World Dominion':  { language: 'English',  rating: '5.6/10', releaseDate: '2022-06-10', trailer: 'https://www.youtube.com/watch?v=fb5ELWi-ekk' },
        'Chal Jeevi Laiye':         { language: 'Gujarati', rating: '8.7/10', releaseDate: '2019-02-01', trailer: 'https://www.youtube.com/watch?v=5zWheEcXL-4' },
        'Laalo':                    { language: 'Gujarati', rating: '8.4/10', releaseDate: '2025-10-10', trailer: 'https://www.youtube.com/watch?v=TVUPpmkrvVw' },
        'Dharpakad':                { language: 'Gujarati', rating: '6.8/10', releaseDate: '2026-05-15', trailer: 'https://www.youtube.com/watch?v=4iBHI_cNgcw' },
        '3 Ekka':                   { language: 'Gujarati', rating: '6.6/10', releaseDate: '2023-08-25', trailer: 'https://www.youtube.com/watch?v=qcMyNrE__RM' },
        'Dhurandhar':               { language: 'Hindi',    rating: '8.2/10', releaseDate: '2025-12-05', trailer: 'https://youtu.be/NHk7scrb_9I' },
        'Pushpa 2':                 { language: 'Hindi',    rating: '6.0/10', releaseDate: '2024-12-05', trailer: 'https://www.youtube.com/watch?v=wboGYls1Bns' },
        'Adipurush':                { language: 'Hindi',    rating: '2.6/10', releaseDate: '2023-06-16', trailer: 'https://www.youtube.com/watch?v=jF5rJAXUY4A' },
        'Dhamaal 4':                { language: 'Hindi',    rating: '6.6/10', releaseDate: '2026-07-10', trailer: 'https://www.youtube.com/watch?v=IG-eByZdz6Y' },
        'Toxic':                    { language: 'Hindi',    rating: '4.0/10', releaseDate: '2026-08-26', trailer: 'https://www.youtube.com/watch?v=f5M1d7r2UNQ' },
        'Hanuman Ansh':             { language: 'Hindi',    rating: '8.5/10', releaseDate: '2026-08-07', trailer: 'https://www.youtube.com/watch?v=YpGhCA2X3gU' },
        'Mirzapur':                 { language: 'Hindi',    rating: '7.6/10', releaseDate: '2026-09-04', trailer: 'https://www.youtube.com/watch?v=5vMWZhHPlaw' },
        'Spider Man':               { language: 'English',  rating: '7.9/10', releaseDate: '2026-07-31', trailer: 'https://www.youtube.com/watch?v=QdLExXYsyQw' }
    };

    function getMeta(title) {
        return MOVIES[title] || {};
    }

    function parseDescription(description) {
        var parts = description.split('•').map(function (part) { return part.trim(); }).filter(Boolean);
        var last = parts.length ? parts[parts.length - 1] : '';
        var duration = DURATION_PATTERN.test(last) ? last : '';
        return { genres: duration ? parts.slice(0, -1) : parts, duration: duration };
    }

    function getMovieData(card) {
        var titleEl = card.querySelector('h3');
        var descEl = card.querySelector('p');
        var imgEl = card.querySelector('img');
        var title = titleEl ? titleEl.textContent.trim() : '';
        var description = descEl ? descEl.textContent.trim() : '';
        var parsed = parseDescription(description);
        var meta = getMeta(title);

        return {
            title: title,
            description: description,
            poster: imgEl ? imgEl.src : '',
            genre: parsed.genres.join(' • '),
            duration: parsed.duration,
            language: meta.language || '',
            rating: meta.rating || '',
            releaseDate: meta.releaseDate || '',
            trailer: meta.trailer || ''
        };
    }

    function getBookingUrl(movie) {
        if (!movie.title) return 'booking.html';
        var params = new URLSearchParams({ movie: movie.title });
        ['poster', 'genre', 'duration', 'language', 'rating', 'releaseDate'].forEach(function (key) {
            if (movie[key]) params.set(key, movie[key]);
        });
        return 'booking.html?' + params.toString();
    }

    function openDetailsPopup(movie) {
        var existing = document.querySelector('.movie-popup');
        if (existing) existing.remove();

        var popup = document.createElement('div');
        popup.className = 'movie-popup';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-modal', 'true');
        popup.setAttribute('aria-label', movie.title + ' details');

        var content = document.createElement('div');
        content.className = 'movie-popup-content';

        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'movie-popup-close';
        close.textContent = '\u00d7';
        close.setAttribute('aria-label', 'Close movie details');

        var posterWrap = document.createElement('div');
        posterWrap.className = 'movie-popup-poster';
        var poster = document.createElement('img');
        poster.src = movie.poster;
        poster.alt = movie.title;
        posterWrap.appendChild(poster);

        if (movie.trailer) {
            var badge = document.createElement('div');
            badge.className = 'poster-trailer-badge';
            badge.innerHTML = '<span>\u25b6 Trailers</span>';
            badge.addEventListener('click', function () {
                window.open(movie.trailer, '_blank', 'noopener');
            });
            posterWrap.appendChild(badge);
        }

        var heading = document.createElement('h2');
        heading.textContent = movie.title;

        var text = document.createElement('p');
        text.textContent = movie.description +
            '\nLanguage: ' + (movie.language || 'Not available') +
            '\nRating: ' + (movie.rating || 'Not available') +
            '\nRelease Date: ' + (movie.releaseDate || 'Not available');

        var book = document.createElement('a');
        book.href = getBookingUrl(movie);
        book.className = 'book-btn movie-popup-book';
        book.textContent = 'Book Ticket';

        content.append(close, posterWrap, heading, text, book);
        popup.appendChild(content);
        document.body.appendChild(popup);
        close.focus();

        function closePopup() {
            popup.remove();
            document.removeEventListener('keydown', onKeydown);
        }
        function onKeydown(event) {
            if (event.key === 'Escape') closePopup();
        }

        close.addEventListener('click', closePopup);
        popup.addEventListener('click', function (event) {
            if (event.target === popup) closePopup();
        });
        document.addEventListener('keydown', onKeydown);
    }

    function bindCardButtons(cardSelector) {
        var cardSelectors = cardSelector.split(',').map(function (s) { return s.trim(); });
        var withButton = function (buttonClass) {
            return cardSelectors.map(function (s) { return s + ' ' + buttonClass; }).join(', ');
        };

        document.addEventListener('click', function (event) {
            var bookBtn = event.target.closest(withButton('.book-btn'));
            var detailsBtn = event.target.closest(withButton('.details-btn'));
            var button = bookBtn || detailsBtn;
            if (!button) return;

            var card = button.closest(cardSelector);
            if (!card) return;

            event.preventDefault();
            var movie = getMovieData(card);
            if (bookBtn) {
                var bookingUrl = getBookingUrl(movie);
                if (!window.CineBook.store.isLoggedIn()) {
                    if (!window.CineBook.store.setPendingBooking(bookingUrl)) {
                        window.alert('Your booking could not be saved. Please try again.');
                        return;
                    }
                    window.location.href = 'login.html?authRequired=1';
                    return;
                }
                window.location.href = bookingUrl;
            } else {
                openDetailsPopup(movie);
            }
        });
    }

    window.CineBook = window.CineBook || {};
    window.CineBook.movies = {
        data: MOVIES,
        getMeta: getMeta,
        parseDescription: parseDescription,
        getMovieData: getMovieData,
        getBookingUrl: getBookingUrl,
        openDetailsPopup: openDetailsPopup,
        bindCardButtons: bindCardButtons
    };
})();
