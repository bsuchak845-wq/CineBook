document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const store = window.CineBook && window.CineBook.store;
    if (!store) {
        throw new Error('CineBook storage is required to protect the booking page.');
    }
    if (!store.isLoggedIn()) {
        if (!store.setPendingBooking(window.location.href)) {
            window.alert('Your booking could not be saved. Please try again.');
            return;
        }
        window.location.replace('login.html?authRequired=1');
        return;
    }

    const $ = id => document.getElementById(id);

    const COUPONS = {
        WEEKEND20: { percent: 20 },
        STUDENT15: { percent: 15 },
        COUPON25: { percent: 25 },
        COUPLE25: { percent: 25 },
        FAMILY30: { percent: 30 },
        COMBO25: { percent: 25 },
        BDAY40: { percent: 40 },
        CINE50: { flat: 50 }
    };

    const params = new URLSearchParams(window.location.search);
    const seats = document.querySelectorAll('.seats .seat');
    const [theaterSelect, timeSelect] = document.querySelectorAll('.booking-options select');
    const dateInput = document.querySelector('.booking-options input[type="date"]');

    const summary = {
        movie: $('summary-movie'),
        theater: $('summary-theater'),
        date: $('summary-date'),
        time: $('summary-time'),
        seats: $('selected-seats'),
        tickets: $('ticket-count'),
        price: $('price-per-ticket'),
        discountRow: $('discount-row'),
        discount: $('discount-amount'),
        total: $('total-price')
    };

    const couponInput = $('coupon-input');
    const couponMsg = $('coupon-msg');
    const modal = $('ticket-modal');

    let selectedSeats = [];
    let appliedCoupon = null;
    let ticketPrice = 100;

    function showMovieFromUrl() {
        const movieName = params.get('movie');
        if (!movieName) return;                                                      

        const title = $('booking-movie-title');
        const poster = $('booking-poster');
        const posterUrl = params.get('poster');

        if (title) title.textContent = movieName;
        if (summary.movie) summary.movie.textContent = movieName;
        if (poster && posterUrl) {
            poster.src = posterUrl;
            poster.alt = movieName;
        }

        const details = [
            [0, 'fas fa-star', 'rating', 'Rating not available'],
            [1, 'fas fa-film', 'genre', 'Genre not available'],
            [2, 'fas fa-language', 'language', 'Language not available'],
            [3, 'fas fa-clock', 'duration', 'Duration not available'],
            [4, 'fas fa-calendar', 'releaseDate', 'Release date not available']
        ];
        const paragraphs = document.querySelectorAll('.booking-details p');
        details.forEach(([index, iconClass, key, fallback]) => {
            if (!paragraphs[index]) return;
            const icon = document.createElement('i');
            icon.className = iconClass;
            paragraphs[index].replaceChildren(icon, document.createTextNode(' ' + (params.get(key) || fallback)));
        });

        document.title = movieName + ' - CineBook';
    }

    function getTicketPrice() {
        let rating = 8.8;                                            
        document.querySelectorAll('.booking-details p').forEach(p => {
            if (!p.textContent.includes('/10')) return;
            const match = p.textContent.match(/[\d.]+/);
            if (match) rating = parseFloat(match[0]);
        });
        if (rating > 8) return 150;
        if (rating > 5) return 120;
        return 100;
    }

    function getDiscount(subtotal) {
        if (!appliedCoupon || subtotal === 0) return 0;
        if (appliedCoupon.flat) return Math.min(appliedCoupon.flat, subtotal);
        return Math.round((subtotal * appliedCoupon.percent) / 100);
    }

    function updateBookingSummary() {
        const count = selectedSeats.length;
        const subtotal = count * ticketPrice;
        const discount = getDiscount(subtotal);

        summary.tickets.textContent = count;
        summary.seats.textContent = count > 0 ? selectedSeats.join(', ') : 'None';
        summary.discount.textContent = discount;
        summary.discountRow.classList.toggle('is-hidden', discount === 0);
        summary.total.textContent = subtotal - discount;
    }

    function showCouponMessage(text, type) {
        couponMsg.textContent = text;
        couponMsg.classList.remove('msg-success', 'msg-error');
        if (type) couponMsg.classList.add('msg-' + type);
    }

    function applyCoupon() {
        const code = couponInput.value.trim().toUpperCase();

        if (selectedSeats.length === 0) {
            showCouponMessage('Please select seats first!', 'error');
            return;
        }

        const coupon = COUPONS[code];
        if (!coupon) {
            appliedCoupon = null;
            showCouponMessage('Invalid coupon code!', 'error');
        } else {
            appliedCoupon = coupon;
            showCouponMessage(
                coupon.flat
                    ? `Coupon applied successfully! (\u20b9${coupon.flat} OFF)`
                    : `Coupon applied successfully! (${coupon.percent}% OFF)`,
                'success'
            );
        }
        updateBookingSummary();
    }

    function generateTicketId() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let id = 'CB-';
        for (let i = 0; i < 9; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
        return id;
    }

    function validateBooking() {
        if (!theaterSelect.value) {
            alert('Please select a theater!');
            theaterSelect.focus();
            return false;
        }
        if (!dateInput.value) {
            alert('Please select a booking date!');
            dateInput.focus();
            return false;
        }
        if (!timeSelect.value) {
            alert('Please select a show time!');
            timeSelect.focus();
            return false;
        }
        if (selectedSeats.length === 0) {
            alert('Please select at least one seat!');
            return false;
        }
        return true;
    }

    function openTicketModal() {
        const fields = {
            'modal-ticket-id': generateTicketId(),
            'modal-movie-title': summary.movie.textContent,
            'modal-theater': theaterSelect.value,
            'modal-date': dateInput.value,
            'modal-time': timeSelect.value,
            'modal-seats': selectedSeats.join(', '),
            'modal-ticket-count': selectedSeats.length,
            'modal-price-per-ticket': ticketPrice,
            'modal-total-paid': summary.total.textContent
        };
        Object.entries(fields).forEach(([id, value]) => { $(id).textContent = value; });
        modal.classList.remove('is-hidden');
    }

    function closeTicketModal() {
        modal.classList.add('is-hidden');
    }

    function downloadTicket() {
        const text = (id) => $(id).textContent;
        const ticketId = text('modal-ticket-id');
        const lines = [
            '==========================',
            '    CINEBOOK TICKET',
            '==========================',
            `Ticket ID   : ${ticketId}`,
            `Movie       : ${text('modal-movie-title')}`,
            `Theater     : ${text('modal-theater')}`,
            `Date        : ${text('modal-date')}`,
            `Time        : ${text('modal-time')}`,
            `Seats       : ${text('modal-seats')}`,
            `Total Paid  : \u20b9${text('modal-total-paid')}`,
            '==========================',
            'Thank you for booking with us!'
        ];

        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${ticketId}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    }

    showMovieFromUrl();
    ticketPrice = getTicketPrice();
    summary.price.textContent = ticketPrice;

    const now = new Date();
    dateInput.min = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0')
    ].join('-');

    const syncField = (field, target) => {
        target.textContent = field.value || '-';
    };
    [[theaterSelect, summary.theater], [dateInput, summary.date], [timeSelect, summary.time]]
        .forEach(([field, target]) => {
            syncField(field, target);
            field.addEventListener('change', () => syncField(field, target));
        });

    seats.forEach(seat => {
        seat.addEventListener('click', () => {
            const name = seat.textContent.trim();
            const isSelected = seat.classList.toggle('selected');
            selectedSeats = isSelected
                ? [...selectedSeats, name]
                : selectedSeats.filter(s => s !== name);
            updateBookingSummary();
        });
    });

    const passedCoupon = params.get('coupon');
    if (passedCoupon) couponInput.value = passedCoupon;
    $('apply-coupon-btn').addEventListener('click', applyCoupon);

    document.querySelector('.back-btn').addEventListener('click', () => history.back());
    document.querySelector('.confirm-btn').addEventListener('click', event => {
        event.preventDefault();
        if (validateBooking()) openTicketModal();
    });

    $('close-modal').addEventListener('click', closeTicketModal);
    modal.addEventListener('click', event => {
        if (event.target === modal) closeTicketModal();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeTicketModal();
    });
    $('print-ticket-btn').addEventListener('click', () => window.print());
    $('download-ticket-btn').addEventListener('click', downloadTicket);
    $('book-another-btn').addEventListener('click', () => window.location.reload());

    updateBookingSummary();
});
