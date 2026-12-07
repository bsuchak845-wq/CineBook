document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const EMAILJS_PUBLIC_KEY = 'Cp_-_qwiDga3d3_Qe';
    const EMAILJS_SERVICE_ID = 'service_ya03wld';
    const EMAILJS_TEMPLATE_ID = 'template_ozi5jaj';
    if (window.emailjs) {
        window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }

    const store = window.CineBook && window.CineBook.store;
    const isLoginPage = window.location.pathname.endsWith('/login.html');
    const isRegisterPage = window.location.pathname.endsWith('/register.html');
    if ((isLoginPage || isRegisterPage) && !store) {
        throw new Error('CineBook storage is required for login and registration.');
    }

    const params = new URLSearchParams(window.location.search);
    if (isLoginPage && params.get('authRequired') === '1') {
        window.alert('Please Login or Register to Book Your Movie Ticket.');
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }

    const form = document.querySelector('form');
    if (!form) return;

    form.noValidate = true;

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[\s'.-]+[\p{L}\p{M}]+)*$/u;
    const MOBILE_PATTERN = /^\d{10}$/;

    const emailInput = form.querySelector('input[type="email"]');
    const passwordInputs = Array.from(form.querySelectorAll('input[type="password"]'));
    const textInputs = Array.from(form.querySelectorAll('input[type="text"]'));
    const phoneInput = form.querySelector('input[type="tel"], input[name="mobile"], input[name="phone"]');
    const textArea = form.querySelector('textarea');
    const isContactForm = !!textArea;
    const isRegisterForm = passwordInputs.length > 1;
    const nameInput = textInputs[0];
    const subjectInput = isContactForm ? textInputs[1] : null;
    const passwordInput = passwordInputs[0];
    const confirmInput = isRegisterForm ? passwordInputs[1] : null;
    const contactStatus = isContactForm ? form.querySelector('#contactFormStatus') : null;
    const authStatus = !isContactForm ? form.querySelector('#authFormStatus') : null;

    form.querySelectorAll('.password-toggle').forEach(button => {
        const input = button.parentElement.querySelector('input');
        const icon = button.querySelector('i');

        button.addEventListener('click', () => {
            const isVisible = input.type === 'text';
            input.type = isVisible ? 'password' : 'text';
            button.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password');
            button.setAttribute('title', isVisible ? 'Show password' : 'Hide password');
            icon.classList.toggle('fa-eye', isVisible);
            icon.classList.toggle('fa-eye-slash', !isVisible);
        });
    });

    const fields = [nameInput, emailInput, phoneInput, subjectInput, textArea, ...passwordInputs]
        .filter(Boolean);
    const touchedFields = new WeakSet();
    let errorId = 0;
    let isSendingContactMessage = false;
    let isRedirecting = false;

    function normalizeEmail(value) {
        return store && store.normalizeEmail
            ? store.normalizeEmail(value)
            : String(value || '').trim().toLowerCase();
    }

    function getError(input) {
        const anchor = input.parentElement.classList.contains('password-field')
            ? input.parentElement
            : input;
        const next = anchor.nextElementSibling;
        return next && next.classList.contains('error-text') ? next : null;
    }

    function showError(input, message) {
        let error = getError(input);
        if (!error) {
            error = document.createElement('span');
            error.className = 'error-text';
            error.id = `${input.id || 'form-field'}-error-${++errorId}`;
            error.setAttribute('role', 'alert');
            const anchor = input.parentElement.classList.contains('password-field')
                ? input.parentElement
                : input;
            anchor.insertAdjacentElement('afterend', error);
        }
        input.classList.add('input-error');
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', error.id);
        error.textContent = message;
    }

    function clearError(input) {
        const error = getError(input);
        if (error) error.remove();
        input.classList.remove('input-error');
        input.removeAttribute('aria-invalid');
        if (error && input.getAttribute('aria-describedby') === error.id) {
            input.removeAttribute('aria-describedby');
        }
    }

    function validateField(input) {
        if (!input) return true;

        const value = input.value.trim();
        let message = '';

        if (input === emailInput) {
            if (!value) message = 'Please enter your email address';
            else if (!EMAIL_PATTERN.test(normalizeEmail(value))) message = 'Please enter a valid email address';
        } else if (input === phoneInput) {
            if (!value && input.required) message = 'Please enter your phone number';
            else if (value && !MOBILE_PATTERN.test(value)) message = 'Phone number must be exactly 10 digits';
        } else if (input === nameInput && isRegisterForm) {
            if (!value) message = 'Please enter your full name';
            else if (!NAME_PATTERN.test(value)) message = 'Please enter a valid name';
        } else if (input === nameInput) {
            if (!value) message = 'Please enter your name';
        } else if (input === subjectInput) {
            if (!value) message = 'Please enter a subject';
        } else if (input === textArea) {
            if (!value) message = 'Please write a message';
        } else if (input === passwordInput && isRegisterForm) {
            if (!input.value) message = 'Please create a password';
            else if (input.value.length < 8) message = 'Password must be at least 8 characters';
        } else if (input === confirmInput) {
            if (!input.value) message = 'Please confirm your password';
            else if (input.value !== passwordInput.value) message = 'Passwords do not match';
        } else if (input === passwordInput && !input.value) {
            message = 'Please enter your password';
        }

        if (message) {
            showError(input, message);
            return false;
        }
        clearError(input);
        return true;
    }

    function validateForm() {
        const results = fields.map(validateField);
        const firstInvalid = fields.find(input => input.classList.contains('input-error'));
        if (firstInvalid) firstInvalid.focus();
        return results.every(Boolean);
    }

    function trimContactValues() {
        [nameInput, emailInput, phoneInput, subjectInput, textArea].filter(Boolean).forEach(input => {
            input.value = input.value.trim();
        });
    }

    function showAuthStatus(message, className) {
        if (!authStatus) return;
        authStatus.textContent = message;
        authStatus.className = className;
        authStatus.setAttribute('aria-live', className === 'msg-error' ? 'assertive' : 'polite');
    }

    function redirectAfterAuthentication() {
        const bookingUrl = store.consumePendingBooking();
        if (store.getPendingBooking() && !bookingUrl) {
            showAuthStatus('Your booking could not be restored. Please try again.', 'msg-error');
            return;
        }
        isRedirecting = true;
        window.setTimeout(() => {
            window.location.href = bookingUrl || 'index.html';
        }, 600);
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (isSendingContactMessage || isRedirecting) return;
        if (isContactForm) showContactStatus('', '');
        if (isContactForm) trimContactValues();
        if (!validateForm()) return;

        if (isContactForm) {
            sendContactMessage();
            return;
        }

        if (isRegisterForm) {
            const registration = store.registerUser({
                name: nameInput.value.trim(),
                email: normalizeEmail(emailInput.value),
                mobile: phoneInput ? phoneInput.value.trim() : '',
                password: passwordInput.value
            });
            if (!registration.ok) {
                if (registration.reason === 'duplicate') {
                    showError(emailInput, 'An account with this email address already exists');
                } else {
                    showAuthStatus('Your account could not be saved. Please try again.', 'msg-error');
                }
                return;
            }
            if (!store.createSession({ name: nameInput.value.trim(), email: normalizeEmail(emailInput.value) })) {
                showAuthStatus('Your account was created, but you could not be signed in. Please try logging in.', 'msg-error');
                return;
            }
            showAuthStatus('Registration successful! Redirecting...', 'msg-success');
            window.alert('Registration successful! You are now logged in.');
        } else {
            const user = store.authenticateUser(normalizeEmail(emailInput.value), passwordInput.value);
            if (!user) {
                showError(passwordInput, 'Incorrect email address or password');
                return;
            }
            if (!store.createSession(user)) {
                showAuthStatus('You could not be signed in. Please enable sessionStorage and try again.', 'msg-error');
                return;
            }
            showAuthStatus('Login successful! Redirecting...', 'msg-success');
            window.alert('Login successful! Welcome back.');
        }

        redirectAfterAuthentication();
    });

    async function sendContactMessage() {
        const submitButton = form.querySelector('button[type="submit"]');
        if (isSendingContactMessage) return;

        isSendingContactMessage = true;
        submitButton.disabled = true;
        const originalButtonText = submitButton.textContent;
        submitButton.textContent = 'Sending...';
        try {
            if (EMAILJS_PUBLIC_KEY === 'YOUR_EMAILJS_PUBLIC_KEY') {
                throw new Error('Add your EmailJS Public Key before enabling contact form delivery.');
            }
            if (!window.emailjs) {
                throw new Error('The EmailJS SDK did not load.');
            }

            await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
                from_name: nameInput.value.trim(),
                reply_to: emailInput.value.trim(),
                phone: phoneInput.value.trim(),
                subject: subjectInput.value.trim(),
                message: textArea.value.trim()
            });
            form.reset();
            fields.forEach(clearError);
            showContactStatus('Thank you! Your message has been sent successfully.', 'msg-success');
            window.alert('Thank you! Your message has been sent successfully.');
        } catch (error) {
            console.error('EmailJS contact message failed:', error);
            const message = EMAILJS_PUBLIC_KEY === 'YOUR_EMAILJS_PUBLIC_KEY'
                ? 'Contact form delivery is not configured yet. Please try again later.'
                : 'Sorry, your message could not be sent. Check your connection and try again.';
            showContactStatus(message, 'msg-error');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            isSendingContactMessage = false;
        }
    }

    function showContactStatus(message, className) {
        if (!contactStatus) return;
        contactStatus.textContent = message;
        contactStatus.className = className;
        contactStatus.setAttribute('aria-live', className === 'msg-error' ? 'assertive' : 'polite');
    }

    form.addEventListener('input', event => {
        const input = event.target;
        if (!fields.includes(input)) return;

        touchedFields.add(input);
        if (authStatus) showAuthStatus('', '');
        validateField(input);

        if (input === passwordInput && confirmInput &&
            (touchedFields.has(confirmInput) || confirmInput.value)) {
            validateField(confirmInput);
        }
    });

    form.addEventListener('focusout', event => {
        const input = event.target;
        if (!fields.includes(input)) return;

        touchedFields.add(input);
        if (isContactForm && input !== passwordInput) input.value = input.value.trim();
        validateField(input);
    });
});
