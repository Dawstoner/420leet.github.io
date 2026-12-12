document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    // Simple hash function for password (SHA-256 via Web Crypto API)
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hash = await crypto.subtle.digest('SHA-256', data);
        const array = Array.from(new Uint8Array(hash));
        return array.map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    // Session state
    let currentUser = null;

    // Get all users from localStorage
    function getUsers() {
        try {
            const stored = localStorage.getItem('420leet_users');
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            return {};
        }
    }

    // Save all users to localStorage
    function saveUsers(users) {
        try {
            localStorage.setItem('420leet_users', JSON.stringify(users));
        } catch (e) {
            console.error('Failed to save users to localStorage', e);
        }
    }

    // Get user count
    function getUserCount() {
        return Object.keys(getUsers()).length;
    }

    // Update UI based on login state
    function updateAuthUI() {
        const btnLogin = document.getElementById('btn-login');
        const btnLogout = document.getElementById('btn-logout');
        const navLinks = document.getElementById('nav-links');

        if (currentUser) {
            if (btnLogin) btnLogin.style.display = 'none';
            if (btnLogout) btnLogout.style.display = 'inline-flex';
            if (navLinks) navLinks.classList.remove('active');
        } else {
            if (btnLogin) btnLogin.style.display = 'inline-flex';
            if (btnLogout) btnLogout.style.display = 'none';
        }
    }

    // Render profile
    function renderProfile() {
        const container = document.getElementById('profile-content');
        const empty = document.getElementById('profile-not-logged-in');

        if (!container || !empty) return;

        if (currentUser) {
            empty.style.display = 'none';
            container.style.display = 'block';

            const users = getUsers();
            const user = users[currentUser.email] || currentUser;

            container.innerHTML = `
                <div class="profile-avatar">
                    <div class="avatar-placeholder">${(user.name || currentUser.email).charAt(0).toUpperCase()}</div>
                </div>
                <div class="profile-info">
                    <h2>${user.name || currentUser.email}</h2>
                    <div class="title">${user.title || ''}</div>
                    <div class="bio">${user.bio || ''}</div>
                </div>
                <div class="profile-stats">
                    <div class="profile-stat">
                        <span class="profile-stat-value">${user.level || 1}</span>
                        <span class="profile-stat-label">Level</span>
                    </div>
                    <div class="profile-stat">
                        <span class="profile-stat-value">${user.xp || 0}</span>
                        <span class="profile-stat-label">XP</span>
                    </div>
                    <div class="profile-stat">
                        <span class="profile-stat-value">${user.quests || 0}</span>
                        <span class="profile-stat-label">Quests</span>
                    </div>
                    <div class="profile-stat">
                        <span class="profile-stat-value">${user.skills || 0}</span>
                        <span class="profile-stat-label">Skills</span>
                    </div>
                </div>
                <div class="profile-actions">
                    <button id="btn-profile-logout" class="btn secondary">Logout</button>
                </div>
            `;

            const logoutBtn = document.getElementById('btn-profile-logout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', logout);
            }
        } else {
            container.style.display = 'none';
            empty.style.display = 'block';
        }
    }

    // Login
    async function login(email, password) {
        const users = getUsers();
        const user = users[email];

        if (!user) {
            throw new Error('User not found');
        }

        const passwordHash = await hashPassword(password);
        if (user.passwordHash !== passwordHash) {
            throw new Error('Invalid password');
        }

        currentUser = { ...user, passwordHash: undefined };
        localStorage.setItem('420leet_current_user', email);
        updateAuthUI();
        renderProfile();
        return currentUser;
    }

    // Logout
    function logout() {
        currentUser = null;
        localStorage.removeItem('420leet_current_user');
        updateAuthUI();
        renderProfile();
    }

    // Restore session
    function restoreSession() {
        try {
            const storedEmail = localStorage.getItem('420leet_current_user');
            if (storedEmail) {
                const users = getUsers();
                const user = users[storedEmail];
                if (user) {
                    currentUser = { ...user, passwordHash: undefined };
                }
            }
        } catch (e) {
            console.error('Failed to restore session', e);
        }
        updateAuthUI();
        renderProfile();
    }

    // Registration form
    const registerForm = document.getElementById('register-form');
    const registerMessage = document.getElementById('register-message');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            registerMessage.textContent = '';
            registerMessage.className = 'message';

            const formData = new FormData(registerForm);
            const name = formData.get('name');
            const email = formData.get('email');
            const password = formData.get('password');

            const users = getUsers();

            if (users[email]) {
                registerMessage.textContent = 'An account with this email already exists.';
                registerMessage.className = 'message error';
                return;
            }

            const passwordHash = await hashPassword(password);

            users[email] = {
                name,
                email,
                passwordHash,
                level: 1,
                xp: 0,
                quests: 0,
                skills: 0,
                createdAt: new Date().toISOString(),
            };

            saveUsers(users);

            registerForm.reset();
            registerMessage.textContent = 'Account created successfully. Please log in.';
            registerMessage.className = 'message success';
        });
    }

    // Login form
    const loginForm = document.getElementById('login-form');
    const loginMessage = document.getElementById('login-message');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            loginMessage.textContent = '';
            loginMessage.className = 'message';

            const formData = new FormData(loginForm);
            const email = formData.get('email');
            const password = formData.get('password');

            try {
                await login(email, password);
                loginForm.reset();
            } catch (error) {
                loginMessage.textContent = error.message;
                loginMessage.className = 'message error';
            }
        });
    }

    // Logout button in nav
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', logout);
    }

    // Initialize
    restoreSession();
    updateAuthUI();
    renderProfile();
});