(function () {
    'use strict';

    var WISHLIST_KEY = 'cinebook_wishlist';
    var USERS_KEY = 'cinebook_users';
    var SESSION_KEY = 'cinebook_session';
    var PENDING_BOOKING_KEY = 'cinebook_pending_booking';
    var memoryFallback = {};

    function read(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (error) {
            console.error('CineBook could not read "' + key + '" from localStorage.', error);
            return Object.prototype.hasOwnProperty.call(memoryFallback, key) ? memoryFallback[key] : fallback;
        }
    }

    function write(key, value) {
        memoryFallback[key] = value;
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('CineBook could not save "' + key + '" to localStorage.', error);
            return false;
        }
    }

    function readSessionValue(key, fallback) {
        try {
            var raw = sessionStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (error) {
            console.error('CineBook could not read "' + key + '" from sessionStorage.', error);
            return Object.prototype.hasOwnProperty.call(memoryFallback, key) ? memoryFallback[key] : fallback;
        }
    }

    function writeSessionValue(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
            delete memoryFallback[key];
            return true;
        } catch (error) {
            console.error('CineBook could not save "' + key + '" to sessionStorage.', error);
            return false;
        }
    }

    function clearSessionValue(key) {
        try {
            sessionStorage.removeItem(key);
            delete memoryFallback[key];
            return true;
        } catch (error) {
            console.error('CineBook could not clear "' + key + '" from sessionStorage.', error);
            return false;
        }
    }

    function toTitle(movie) {
        var title = typeof movie === 'string' ? movie : (movie && movie.title) || '';
        return String(title).trim();
    }

    function normalizeEmail(email) {
        return typeof email === 'string' ? email.trim().toLowerCase() : '';
    }

    function getUsers() {
        var users = read(USERS_KEY, []);
        if (!Array.isArray(users)) return [];

        return users.filter(function (user) {
            return user && typeof user.email === 'string' && typeof user.password === 'string';
        }).map(function (user) {
            return {
                name: typeof user.name === 'string' ? user.name.trim() : '',
                email: normalizeEmail(user.email),
                mobile: typeof user.mobile === 'string' ? user.mobile.trim() : '',
                password: user.password
            };
        }).filter(function (user) {
            return !!user.email;
        });
    }

    function registerUser(user) {
        var email = normalizeEmail(user && user.email);
        var password = user && typeof user.password === 'string' ? user.password : '';
        if (!email || !password) return { ok: false, reason: 'invalid' };

        var users = getUsers();
        if (users.some(function (savedUser) { return savedUser.email === email; })) {
            return { ok: false, reason: 'duplicate' };
        }

        users.push({
            name: typeof user.name === 'string' ? user.name.trim() : '',
            email: email,
            mobile: typeof user.mobile === 'string' ? user.mobile.trim() : '',
            password: password
        });

        return write(USERS_KEY, users)
            ? { ok: true }
            : { ok: false, reason: 'storage' };
    }

    function authenticateUser(email, password) {
        var normalizedEmail = normalizeEmail(email);
        var users = getUsers();
        var user = users.find(function (savedUser) {
            return savedUser.email === normalizedEmail && savedUser.password === password;
        });
        return user || null;
    }

    function getWishlist() {
        var saved = read(WISHLIST_KEY, []);
        if (!Array.isArray(saved)) return [];
        var seen = {};
        return saved.map(toTitle).filter(function (title) {
            if (!title || seen[title]) return false;
            seen[title] = true;
            return true;
        });
    }

    function inWishlist(movie) {
        return getWishlist().indexOf(toTitle(movie)) !== -1;
    }

    function addToWishlist(movie) {
        var title = toTitle(movie);
        var list = getWishlist();
        if (title && list.indexOf(title) === -1) {
            list.push(title);
            write(WISHLIST_KEY, list);
        }
        return list;
    }

    function removeFromWishlist(movie) {
        var title = toTitle(movie);
        var list = getWishlist().filter(function (item) { return item !== title; });
        write(WISHLIST_KEY, list);
        return list;
    }

    function toggleWishlist(movie) {
        if (inWishlist(movie)) {
            removeFromWishlist(movie);
            return false;
        }
        addToWishlist(movie);
        return true;
    }

    function getSession() {
        var session = readSessionValue(SESSION_KEY, null);
        return session && typeof session.email === 'string' && normalizeEmail(session.email)
            ? session
            : null;
    }

    function createSession(user) {
        if (!user || !normalizeEmail(user.email)) {
            console.error('CineBook could not create a session without a valid email address.');
            return false;
        }

        return writeSessionValue(SESSION_KEY, {
            email: normalizeEmail(user.email),
            name: typeof user.name === 'string' ? user.name.trim() : ''
        });
    }

    function logout() {
        var sessionCleared = clearSessionValue(SESSION_KEY);
        var pendingBookingCleared = clearSessionValue(PENDING_BOOKING_KEY);
        return sessionCleared && pendingBookingCleared;
    }

    function normalizeBookingUrl(url) {
        try {
            var destination = new URL(url, window.location.href);
            var bookingPage = new URL('booking.html', window.location.href);
            if (destination.origin !== bookingPage.origin || destination.pathname !== bookingPage.pathname) {
                return null;
            }
            return destination.pathname + destination.search + destination.hash;
        } catch (error) {
            console.error('CineBook could not validate the requested booking URL.', error);
            return null;
        }
    }

    function setPendingBooking(url) {
        var bookingUrl = normalizeBookingUrl(url);
        if (!bookingUrl) {
            console.error('CineBook rejected an invalid pending booking URL.');
            return false;
        }
        return writeSessionValue(PENDING_BOOKING_KEY, bookingUrl);
    }

    function getPendingBooking() {
        var pendingBooking = readSessionValue(PENDING_BOOKING_KEY, null);
        if (typeof pendingBooking !== 'string') return null;

        var bookingUrl = normalizeBookingUrl(pendingBooking);
        if (!bookingUrl) {
            console.error('CineBook ignored an invalid saved booking URL.');
            return null;
        }
        return bookingUrl;
    }

    function consumePendingBooking() {
        var bookingUrl = getPendingBooking();
        if (!bookingUrl) return null;

        if (!clearSessionValue(PENDING_BOOKING_KEY)) return null;
        return bookingUrl;
    }

    window.CineBook = window.CineBook || {};
    window.CineBook.store = {
        WISHLIST_KEY: WISHLIST_KEY,
        USERS_KEY: USERS_KEY,
        SESSION_KEY: SESSION_KEY,
        PENDING_BOOKING_KEY: PENDING_BOOKING_KEY,
        read: read,
        write: write,
        getWishlist: getWishlist,
        inWishlist: inWishlist,
        addToWishlist: addToWishlist,
        removeFromWishlist: removeFromWishlist,
        toggleWishlist: toggleWishlist,
        normalizeEmail: normalizeEmail,
        getUsers: getUsers,
        registerUser: registerUser,
        authenticateUser: authenticateUser,
        getSession: getSession,
        hasSession: function () { return !!getSession(); },
        isLoggedIn: function () { return !!getSession(); },
        createSession: createSession,
        logout: logout,
        setPendingBooking: setPendingBooking,
        getPendingBooking: getPendingBooking,
        consumePendingBooking: consumePendingBooking
    };
})();
