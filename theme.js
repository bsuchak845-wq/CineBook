(function () {
    'use strict';

    var STORAGE_KEY = 'theme';
    var DEFAULT_THEME = 'dark';
    var root = document.documentElement;

    function normalizeTheme(value) {
        return value === 'light' || value === 'dark' ? value : null;
    }

    function readSaved() {
        try {
            return normalizeTheme(localStorage.getItem(STORAGE_KEY)) || DEFAULT_THEME;
        } catch (error) {
            console.error('CineBook could not read the saved theme from localStorage.', error);
            return DEFAULT_THEME;                                                  
        }
    }

    function save(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            console.error('CineBook could not save the selected theme to localStorage.', error);
        }
    }

    function currentTheme() {
        return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function syncButtons(theme) {
        var next = theme === 'light' ? 'dark' : 'light';
        var buttons = document.querySelectorAll('.theme-btn');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute('aria-label', 'Switch to ' + next + ' mode');
            buttons[i].setAttribute('title', 'Switch to ' + next + ' mode');
            buttons[i].setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
        }
    }

    function applyTheme(theme, animate) {
        theme = normalizeTheme(theme) || DEFAULT_THEME;
        if (animate) {
            root.classList.add('theme-transition');
            window.clearTimeout(applyTheme._timer);
            applyTheme._timer = window.setTimeout(function () {
                root.classList.remove('theme-transition');
            }, 450);
        }
        root.setAttribute('data-theme', theme);
        syncButtons(theme);
    }

    function toggleTheme() {
        var next = currentTheme() === 'light' ? 'dark' : 'light';
        save(next);
        applyTheme(next, true);
    }

    applyTheme(readSaved(), false);

    document.addEventListener('click', function (event) {
        var target = event.target;
        if (target && target.closest && target.closest('.theme-btn')) {
            toggleTheme();
        }
    });

    document.addEventListener('DOMContentLoaded', function () {
        applyTheme(readSaved(), false);                                             
    });

    window.addEventListener('pageshow', function () {
        applyTheme(readSaved(), false);
    });

    window.addEventListener('storage', function (event) {
        if (event.key === STORAGE_KEY) {
            applyTheme(normalizeTheme(event.newValue) || DEFAULT_THEME, true);
        }
    });
})();
