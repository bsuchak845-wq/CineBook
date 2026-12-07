document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    var HERO_TRAILER_URL = 'https://www.youtube.com/watch?v=TcMBFSGVi1c';

    var heroTrailerBtn = document.querySelector('.btn-secondary');
    if (heroTrailerBtn) {
        heroTrailerBtn.addEventListener('click', function (event) {
            event.preventDefault();
            window.open(HERO_TRAILER_URL, '_blank', 'noopener');
        });
    }

    CineBook.movies.bindCardButtons('.movie-card, .upcoming-movie-card');
});
