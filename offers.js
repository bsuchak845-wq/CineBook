document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise((resolve, reject) => {
            const field = document.createElement('textarea');
            field.value = text;
            field.setAttribute('readonly', '');
            field.className = 'visually-hidden';
            document.body.appendChild(field);
            field.select();
            const copied = document.execCommand('copy');
            field.remove();
            copied ? resolve() : reject(new Error('Copy command was rejected'));
        });
    }

    document.querySelectorAll('.offer-btn').forEach(button => {
        button.addEventListener('click', event => {
            event.preventDefault();

            const codeEl = button.closest('.offer-card')?.querySelector('.coupon-code');
            if (!codeEl) return;
            const code = codeEl.textContent.trim();

            copyText(code)
                .then(() => alert(`Coupon code "${code}" copied to clipboard! You can paste it on the booking page.`))
                .catch(() => alert(`Your coupon code is ${code}. Please copy it and paste it on the booking page.`));
        });
    });
});
