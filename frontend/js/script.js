document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forgotForm = document.getElementById('forgot-form');
    const logoutBtn = document.getElementById('logout-btn');
    const statusBanner = document.getElementById('status-banner');

    // Utility function to show a status banner
    const showBanner = (message, type) => {
        if (!statusBanner || !message) return;

        statusBanner.innerHTML = '';
        statusBanner.className = `status-banner ${type} px-4 py-2 rounded-xl mb-6 text-sm flex justify-between items-center transition-opacity duration-300`;
        statusBanner.style.display = 'flex';
        statusBanner.style.opacity = '1';

        const messageSpan = document.createElement('span');
        messageSpan.textContent = message;
        messageSpan.style.color = type === 'error' ? '#d32f2f' : '#155724';
        statusBanner.appendChild(messageSpan);

        const dismissBtn = document.createElement('button');
        dismissBtn.textContent = 'Dismiss';
        dismissBtn.style.marginLeft = '10px';
        dismissBtn.style.background = 'transparent';
        dismissBtn.style.border = 'none';
        dismissBtn.style.cursor = 'pointer';
        dismissBtn.style.color = type === 'error' ? '#d32f2f' : '#155724';
        dismissBtn.addEventListener('click', () => {
            statusBanner.style.opacity = '0';
            setTimeout(() => { statusBanner.style.display = 'none'; }, 300);
        });
        statusBanner.appendChild(dismissBtn);

        // Automatically dismiss the banner after 5 seconds
        setTimeout(() => {
            statusBanner.style.opacity = '0';
            setTimeout(() => { statusBanner.style.display = 'none'; }, 300);
        }, 5000);
    };

    const validateRequired = (input) => {
        const errorMessage = input.nextElementSibling;
        if (input.value.trim() === '') {
            input.classList.add('invalid');
            if (errorMessage) {
                errorMessage.textContent = 'This field is required.';
                errorMessage.classList.remove('hidden');
            }
            return false;
        } else {
            input.classList.remove('invalid');
            if (errorMessage) errorMessage.classList.add('hidden');
            return true;
        }
    };

    const validateEmail = (input) => {
        const errorMessage = input.nextElementSibling;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(input.value.trim())) {
            input.classList.add('invalid');
            if (errorMessage) {
                errorMessage.textContent = 'Invalid email format.';
                errorMessage.classList.remove('hidden');
            }
            return false;
        } else {
            input.classList.remove('invalid');
            if (errorMessage) errorMessage.classList.add('hidden');
            return true;
        }
    };

    const validatePassword = (passwordInput, confirmInput) => {
        const passwordErrorMessage = passwordInput.nextElementSibling;
        const confirmErrorMessage = confirmInput.nextElementSibling;
        let valid = true;

        if (passwordInput.value.length < 6) {
            passwordInput.classList.add('invalid');
            passwordErrorMessage.textContent = 'Password must be at least 6 characters.';
            passwordErrorMessage.classList.remove('hidden');
            valid = false;
        } else {
            passwordInput.classList.remove('invalid');
            passwordErrorMessage.classList.add('hidden');
        }

        if (passwordInput.value !== confirmInput.value) {
            confirmInput.classList.add('invalid');
            confirmErrorMessage.textContent = 'Passwords do not match.';
            confirmErrorMessage.classList.remove('hidden');
            valid = false;
        } else {
            confirmInput.classList.remove('invalid');
            confirmErrorMessage.classList.add('hidden');
        }

        return valid;
    };

    // Registration form submission
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('reg-username').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;

            const isUsernameValid = validateRequired(document.getElementById('reg-username'));
            const isEmailValid = validateEmail(document.getElementById('reg-email'));
            const isPasswordValid = validatePassword(document.getElementById('reg-password'), document.getElementById('reg-confirm-password'));

            if (!isUsernameValid || !isEmailValid || !isPasswordValid) {
                showBanner('Please correct the validation errors.', 'error');
                return;
            }

            try {
                const response = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password }),
                });

                const data = await response.json();
                if (response.ok) {
                    const successMessage = data.message || "Registration successful! You will be redirected to the login page shortly.";
                    showBanner(successMessage, 'success');

                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 5000); // Wait for the banner to be visible for 5 seconds before redirecting
                } else {
                    showBanner(data.message || 'Registration failed. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Registration failed:', error);
                showBanner('Registration failed. Please check your internet connection and try again.', 'error');
            }
        });
    }

    // Login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const isUsernameValid = validateRequired(document.getElementById('login-username'));
            const isPasswordValid = validateRequired(document.getElementById('login-password'));
            if (!isUsernameValid || !isPasswordValid) return;

            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password }),
                });

                const data = await response.json();
                if (response.ok) {
                    showBanner(data.message, 'success');
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1500);
                } else {
                    showBanner(data.message || 'Invalid username or password.', 'error');
                }
            } catch (error) {
                console.error('Login failed:', error);
                showBanner('Login failed. Please try again.', 'error');
            }
        });
    }

    // Forgot password form
    if (forgotForm) {
        forgotForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('forgot-email').value.trim();
            if (!validateEmail(document.getElementById('forgot-email'))) return;

            try {
                const response = await fetch('/api/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                });

                const data = await response.json();
                if (response.ok) {
                    showBanner(data.message, 'success');
                } else {
                    showBanner(data.message || 'Email not found.', 'error');
                }
            } catch (error) {
                console.error('Forgot password request failed:', error);
                showBanner('Password reset request failed. Please try again.', 'error');
            }
        });
    }

    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            document.cookie = 'token=; Max-Age=0; path=/;';
            window.location.href = 'login.html';
        });
    }

    // Dashboard
    if (document.body.id === 'dashboard-body') {
        const fetchDashboardData = async () => {
            try {
                const response = await fetch('/api/dashboard');
                const data = await response.json();

                if (response.ok) {
                    document.getElementById('welcome-message').textContent = `Hello, ${data.user.username}!`;

                    const ctx = document.getElementById('weight-chart').getContext('2d');
                    new Chart(ctx, {
                        type: 'line',
                        data: {
                            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                            datasets: [{
                                label: 'Weight (lbs)',
                                data: data.data.weight,
                                borderColor: '#2f4c97',
                                backgroundColor: 'rgba(47, 76, 151, 0.1)',
                                tension: 0.3,
                                fill: true
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                                x: { grid: { display: false } },
                                y: { beginAtZero: false, grid: { color: '#e2e8f0' } }
                            }
                        }
                    });
                } else {
                    showBanner(data.message, 'error');
                    setTimeout(() => { window.location.href = 'login.html'; }, 1500);
                }
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
                showBanner('Failed to load dashboard. Please log in again.', 'error');
                setTimeout(() => { window.location.href = 'login.html'; }, 1500);
            }
        };

        fetchDashboardData();
    }
});
