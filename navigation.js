(function () {
    'use strict';

    var navbar = document.querySelector('.navbar');
    var container = navbar && navbar.querySelector('.nav-container');
    var menu = navbar && navbar.querySelector('.nav-menu');
    var toggle = navbar && navbar.querySelector('.nav-toggle');

    if (!navbar || !container || !menu || !toggle) return;

    function setMenuOpen(isOpen) {
        container.classList.toggle('is-menu-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        toggle.textContent = isOpen ? '\u2715' : '\u2630';
    }

    toggle.addEventListener('click', function () {
        setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', function (event) {
        var target = event.target;
        if (target instanceof Element && target.closest('a')) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('click', function (event) {
        if (toggle.getAttribute('aria-expanded') === 'true' &&
            event.target instanceof Node && !navbar.contains(event.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            toggle.focus();
        }
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 992) setMenuOpen(false);
    });
})();
