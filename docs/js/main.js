document.addEventListener('DOMContentLoaded', () => {
    // View routing - Updated for game-themed views
    const views = ['home', 'register', 'login', 'profile', 'quests', 'skills', 'about'];
    let currentView = 'home';

    function showView(viewName) {
        if (!views.includes(viewName)) return;
        
        // Hide all views
        views.forEach(v => {
            const view = document.getElementById(`view-${v}`);
            if (view) {
                view.classList.remove('active');
                view.hidden = true;
            }
        });
        
        // Show target view
        const targetView = document.getElementById(`view-${viewName}`);
        if (targetView) {
            targetView.hidden = false;
            // Force reflow for transition
            targetView.offsetHeight;
            targetView.classList.add('active');
        }
        
        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.view === viewName);
        });
        
        // Close mobile menu
        const navLinks = document.getElementById('nav-links');
        const menuToggle = document.getElementById('menu-toggle');
        if (navLinks) navLinks.classList.remove('active');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
        
        currentView = viewName;
        
        // Update URL hash without scrolling
        history.replaceState(null, '', `#${viewName}`);
        
        // Special handling for profile/quests/skills views
        if (viewName === 'profile') {
            renderProfile();
        } else if (viewName === 'quests') {
            renderQuests();
        } else if (viewName === 'skills') {
            renderSkills();
        }
    }

    // Handle nav link clicks
    document.querySelectorAll('.nav-link[data-view]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const view = link.dataset.view;
            showView(view);
        });
    });

    // Handle view links in forms (footer links)
    document.querySelectorAll('a[data-view]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const view = link.dataset.view;
            showView(view);
        });
    });

    // Handle hash changes (browser back/forward)
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.slice(1);
        if (views.includes(hash)) {
            showView(hash);
        }
    });

    // Initial view from hash
    const initialHash = window.location.hash.slice(1);
    if (views.includes(initialHash)) {
        showView(initialHash);
    } else {
        showView('home');
    }

    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', !isExpanded);
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-link').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Close menu on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.focus();
            }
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

    // Update UI based on login state
    function updateAuthUI() {
        const btnLogin = document.getElementById('btn-login');
        const btnLogout = document.getElementById('btn-logout');
        const hudPlayer = document.getElementById('hud-player');
        const hudPlayerName = document.getElementById('hud-player-name');
        const hudLogout = document.getElementById('hud-logout');
        const navLinks = document.getElementById('nav-links');

        if (currentUser) {
            if (document.getElementById('btn-login')) document.getElementById('btn-login').style.display = 'none';
            if (document.getElementById('btn-logout')) {
                document.getElementById('btn-logout').style.display = 'inline-flex';
                document.getElementById('btn-logout').hidden = false;
            }
            if (hudPlayer) {
                hudPlayer.style.display = 'flex';
                if (document.getElementById('hud-player-name')) {
                    document.getElementById('hud-player-name').textContent = currentUser.name;
                }
            }
            if (hudLogout) hudLogout.style.display = 'flex';
            if (document.getElementById('nav-links')) document.getElementById('nav-links').classList.remove('active');
        } else {
            if (document.getElementById('btn-login')) document.getElementById('btn-login').style.display = 'inline-flex';
            if (document.getElementById('btn-logout')) {
                document.getElementById('btn-logout').style.display = 'none';
                document.getElementById('btn-logout').hidden = true;
            }
            if (document.getElementById('hud-player')) document.getElementById('hud-player').style.display = 'none';
            if (document.getElementById('hud-logout')) document.getElementById('hud-logout').style.display = 'none';
        }
    }

    // Update HUD stats
    function updateHUD() {
        if (!currentUser) return;
        
        const levelEl = document.getElementById('hud-level');
        const xpBar = document.getElementById('hud-xp-bar');
        const xpText = document.getElementById('hud-xp-text');
        
        if (levelEl) levelEl.textContent = currentUser.level || 1;
        
        const xp = currentUser.xp || 0;
        const xpToNext = getXPForLevel(currentUser.level || 1);
        const percent = Math.min(100, (xp / xpToNext) * 100);
        
        if (xpBar) xpBar.style.width = `${percent}%`;
        if (xpText) xpText.textContent = `${xp} / ${xpToNext}`;
    }

    // XP calculation
    function getXPForLevel(level) {
        return 1000 * Math.pow(1.5, level - 1);
    }

    // Add XP and check for level up
    function addXP(amount) {
        if (!currentUser) return;
        
        currentUser.xp = (currentUser.xp || 0) + amount;
        let leveledUp = false;
        
        while (currentUser.xp >= getXPForLevel(currentUser.level || 1)) {
            currentUser.xp -= getXPForLevel(currentUser.level || 1);
            currentUser.level = (currentUser.level || 1) + 1;
            leveledUp = true;
        }
        
        if (leveledUp) {
            showLevelUp(currentUser.level);
        }
        
        saveUsers(getUsers()); // Save updated user data
        updateHUD();
    }

    // Show level up modal
    function showLevelUp(newLevel) {
        const modal = document.getElementById('level-up-modal');
        const levelEl = document.getElementById('level-up-level');
        const closeBtn = document.getElementById('level-up-close');
        
        if (levelEl) levelEl.textContent = newLevel;
        if (modal) {
            modal.hidden = false;
            modal.classList.add('active');
        }
        
        if (closeBtn) {
            closeBtn.onclick = () => {
                const modal = document.getElementById('level-up-modal');
                if (modal) {
                    modal.classList.remove('active');
                    setTimeout(() => modal.hidden = true, 300);
                }
            };
        }
    }

    // Render profile
    function renderProfile() {
        const container = document.getElementById('profile-content');
        const empty = document.getElementById('profile-not-logged-in');

        if (!container || !empty) return;

        if (currentUser) {
            empty.style.display = 'none';
            empty.hidden = true;
            container.style.display = 'block';
            container.hidden = false;

            const users = getUsers();
            const user = users[currentUser.email] || currentUser;

            container.innerHTML = `
                <div class="profile-avatar" aria-hidden="true">
                    <div class="avatar-placeholder">${escapeHtml((user.name || currentUser.email).charAt(0).toUpperCase())}</div>
                </div>
                <div class="profile-info">
                    <h2>${escapeHtml(user.name || currentUser.email)}</h2>
                    <div class="title">${escapeHtml(user.title || '')}</div>
                    <div class="bio">${escapeHtml(user.bio || '')}</div>
                </div>
                <div class="profile-stats">
                    <div class="profile-stat">
                        <span class="profile-stat-value">${currentUser.level || 1}</span>
                        <span class="profile-stat-label">LEVEL</span>
                    </div>
                    <div class="profile-stat">
                        <span class="profile-stat-value">${currentUser.xp || 0}</span>
                        <span class="profile-stat-label">XP</span>
                    </div>
                    <div class="profile-stat">
                        <span class="profile-stat-value">${currentUser.quests || 0}</span>
                        <span class="profile-stat-label">QUESTS</span>
                    </div>
                    <div class="profile-stat">
                        <span class="profile-stat-value">${currentUser.skills || 0}</span>
                        <span class="profile-stat-label">SKILLS</span>
                    </div>
                </div>
                <div class="profile-actions">
                    <button id="btn-profile-logout" class="btn secondary" type="button">LOGOUT</button>
                </div>
            `;

            const logoutBtn = document.getElementById('btn-profile-logout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', logout);
            }
        } else {
            const container = document.getElementById('profile-content');
            const empty = document.getElementById('profile-not-logged-in');
            if (container) {
                container.style.display = 'none';
                container.hidden = true;
            }
            if (empty) {
                empty.style.display = 'block';
                empty.hidden = false;
            }
        }
    }

    // Render quests
    function renderQuests() {
        const container = document.getElementById('quests-content');
        const empty = document.getElementById('quests-empty');
        
        if (!container || !empty) return;
        
        if (!currentUser) {
            container.style.display = 'none';
            container.hidden = true;
            empty.style.display = 'block';
            empty.hidden = false;
            return;
        }
        
        const users = getUsers();
        const user = users[currentUser.email] || currentUser;
        const quests = user.questList || getDefaultQuests();
        
        if (quests.length === 0) {
            container.style.display = 'none';
            container.hidden = true;
            empty.style.display = 'block';
            empty.hidden = false;
            return;
        }
        
        empty.style.display = 'none';
        empty.hidden = true;
        container.style.display = 'grid';
        container.hidden = false;
        
        container.innerHTML = quests.map(quest => `
            <article class="quest-card ${quest.completed ? 'completed' : ''}" data-quest-id="${quest.id}">
                <div class="quest-badge">${quest.completed ? 'COMPLETED' : 'ACTIVE'}</div>
                <h3>${escapeHtml(quest.title)}</h3>
                <p>${escapeHtml(quest.description)}</p>
                <div class="quest-reward">
                    <span class="reward-icon">⚡</span>
                    <span class="reward-xp">+${quest.xp} XP</span>
                </div>
                <div class="quest-tags">
                    ${quest.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join('')}
                </div>
            </article>
        `).join('');
        
        // Add click handlers for quest completion
        container.querySelectorAll('.quest-card:not(.completed)').forEach(card => {
            card.addEventListener('click', () => completeQuest(card.dataset.questId));
        });
    }

    // Default quests for new users
    function getDefaultQuests() {
        return [
            { id: 'q1', title: 'First Steps', description: 'Create your player profile and enter the portal', xp: 100, tags: ['Profile', 'Tutorial'], completed: false },
            { id: 'q2', title: 'Code Warrior', description: 'Complete your first project showcase', xp: 250, tags: ['Project', 'Code'], completed: false },
            { id: 'q3', title: 'Skill Master', description: 'Add 5 skills to your skill tree', xp: 200, tags: ['Skills', 'Growth'], completed: false },
            { id: 'q4', title: 'Quest Hunter', description: 'Complete 3 quests', xp: 300, tags: ['Quests', 'Achievement'], completed: false },
            { id: 'q5', title: 'Level 5', description: 'Reach level 5', xp: 500, tags: ['Level', 'Milestone'], completed: false },
        ];
    }

    // Complete a quest
    function completeQuest(questId) {
        if (!currentUser) return;
        
        const users = getUsers();
        const user = users[currentUser.email];
        if (!user) return;
        
        const quests = user.questList || getDefaultQuests();
        const quest = quests.find(q => q.id === questId);
        
        if (!quest || quest.completed) return;
        
        quest.completed = true;
        currentUser.quests = (currentUser.quests || 0) + 1;
        addXP(quest.xp);
        
        // Save updated quest list
        user.questList = quests;
        users[currentUser.email] = { ...user, ...currentUser, passwordHash: user.passwordHash };
        saveUsers(users);
        
        // Re-render quests
        renderQuests();
        updateHUD();
    }

    // Render skills
    function renderSkills() {
        const container = document.getElementById('skills-content');
        const empty = document.getElementById('skills-empty');
        
        if (!container || !empty) return;
        
        if (!currentUser) {
            container.style.display = 'none';
            container.hidden = true;
            empty.style.display = 'block';
            empty.hidden = false;
            return;
        }
        
        const users = getUsers();
        const user = users[currentUser.email] || currentUser;
        const skills = user.skillTree || getDefaultSkills();
        
        if (skills.length === 0) {
            container.style.display = 'none';
            container.hidden = true;
            empty.style.display = 'block';
            empty.hidden = false;
            return;
        }
        
        empty.style.display = 'none';
        empty.hidden = true;
        container.style.display = 'flex';
        container.hidden = false;
        
        container.innerHTML = skills.map(skill => `
            <article class="skill-node">
                <div class="skill-header">
                    <span class="skill-name">${escapeHtml(skill.name)}</span>
                    <span class="skill-level">LV. ${skill.level}</span>
                </div>
                <div class="skill-bar">
                    <div class="skill-progress" style="width: ${skill.progress}%"></div>
                </div>
                <div class="skill-xp">${skill.xp} XP</div>
            </article>
        `).join('');
    }

    // Default skills for new users
    function getDefaultSkills() {
        return [
            { name: 'HTML/CSS', level: 1, progress: 20, xp: 100 },
            { name: 'JavaScript', level: 1, progress: 15, xp: 80 },
            { name: 'React', level: 1, progress: 10, xp: 50 },
            { name: 'Node.js', level: 1, progress: 5, xp: 30 },
            { name: 'Git', level: 1, progress: 25, xp: 120 },
        ];
    }

    // Simple HTML escape for XSS prevention
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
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
        updateHUD();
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
        updateHUD();
        renderProfile();
    }

    // Client-side validation helpers
    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function validatePassword(password) {
        return password.length >= 8;
    }

    function showFieldError(inputId, message) {
        const input = document.getElementById(inputId);
        const errorEl = document.getElementById(`${inputId}-error`);
        if (input) {
            input.setAttribute('aria-invalid', 'true');
        }
        if (errorEl) {
            errorEl.textContent = message;
        }
    }

    function clearFieldError(inputId) {
        const input = document.getElementById(inputId);
        const errorEl = document.getElementById(`${inputId}-error`);
        if (input) {
            input.removeAttribute('aria-invalid');
        }
        if (errorEl) {
            errorEl.textContent = '';
        }
    }

    function showFormMessage(messageEl, message, type) {
        messageEl.textContent = message;
        messageEl.className = `message ${type}`;
    }

    // Registration form
    const registerForm = document.getElementById('register-form');
    const registerMessage = document.getElementById('register-message');

    if (registerForm) {
        // Real-time validation
        ['reg-name', 'reg-title', 'reg-avatar', 'reg-bio', 'reg-email', 'reg-password'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('blur', () => validateRegisterField(id));
                input.addEventListener('input', () => clearFieldError(id));
            }
        });

        function validateRegisterField(id) {
            const input = document.getElementById(id);
            if (!input) return true;

            const value = input.value.trim();
            let isValid = true;
            let message = '';

            switch (id) {
                case 'reg-name':
                    if (!value) {
                        message = 'Name is required';
                        isValid = false;
                    } else if (value.length > 20) {
                        message = 'Name must be 20 characters or less';
                        isValid = false;
                    }
                    break;
                case 'reg-title':
                    if (!value) {
                        message = 'Title is required';
                        isValid = false;
                    } else if (value.length > 40) {
                        message = 'Title must be 40 characters or less';
                        isValid = false;
                    }
                    break;
                case 'reg-avatar':
                    if (!value) {
                        message = 'Avatar initials required';
                        isValid = false;
                    } else if (value.length > 2) {
                        message = 'Max 2 characters';
                        isValid = false;
                    }
                    break;
                case 'reg-bio':
                    if (!value) {
                        message = 'Bio is required';
                        isValid = false;
                    } else if (value.length > 300) {
                        message = 'Bio must be 300 characters or less';
                        isValid = false;
                    }
                    break;
                case 'reg-email':
                    if (!value) {
                        message = 'Email is required';
                        isValid = false;
                    } else if (!validateEmail(value)) {
                        message = 'Please enter a valid email address';
                        isValid = false;
                    }
                    break;
                case 'reg-password':
                    if (!value) {
                        message = 'Password is required';
                        isValid = false;
                    } else if (!validatePassword(value)) {
                        message = 'Password must be at least 8 characters';
                        isValid = false;
                    }
                    break;
            }

            if (!isValid) {
                showFieldError(id, message);
            } else {
                clearFieldError(id);
            }
            return isValid;
        }

        registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                registerMessage.textContent = '';
                registerMessage.className = 'message';

                // Validate all fields
                const fields = ['reg-name', 'reg-title', 'reg-avatar', 'reg-bio', 'reg-email', 'reg-password'];
                const allValid = fields.map(validateRegisterField).every(v => v);

                if (!allValid) {
                    showFormMessage(registerMessage, 'Please fix the errors above', 'error');
                    return;
                }

                const formData = new FormData(registerForm);
                const name = formData.get('name').trim();
                const title = formData.get('title').trim();
                const avatar = formData.get('avatar').trim().toUpperCase();
                const bio = formData.get('bio').trim();
                const email = formData.get('email').trim().toLowerCase();
                const password = formData.get('password');

                const users = getUsers();

                if (users[email]) {
                    showFieldError('reg-email', 'An account with this email already exists');
                    showFormMessage(registerMessage, 'Please fix the errors above', 'error');
                    return;
                }

                const passwordHash = await hashPassword(password);

                users[email] = {
                    name,
                    title,
                    avatar,
                    bio,
                    email,
                    passwordHash,
                    level: 1,
                    xp: 0,
                    quests: 0,
                    skills: 0,
                    questList: getDefaultQuests(),
                    skillTree: getDefaultSkills(),
                    createdAt: new Date().toISOString(),
                };

                saveUsers(users);

                registerForm.reset();
                showFormMessage(registerMessage, 'Profile created! Please log in.', 'success');
            });
    }

    // Login form
    const loginForm = document.getElementById('login-form');
    const loginMessage = document.getElementById('login-message');

    if (loginForm) {
        ['login-email', 'login-password'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => clearFieldError(id));
            }
        });

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            loginMessage.textContent = '';
            loginMessage.className = 'message';

            const formData = new FormData(loginForm);
            const email = formData.get('email').trim().toLowerCase();
            const password = formData.get('password');

            let isValid = true;

            if (!email) {
                showFieldError('login-email', 'Email is required');
                isValid = false;
            } else if (!validateEmail(email)) {
                showFieldError('login-email', 'Please enter a valid email address');
                isValid = false;
            } else {
                clearFieldError('login-email');
            }

            if (!password) {
                showFieldError('login-password', 'Password is required');
                isValid = false;
            } else {
                clearFieldError('login-password');
            }

            if (!isValid) {
                showFormMessage(loginMessage, 'Please fix the errors above', 'error');
                return;
            }

            try {
                await login(email, password);
                loginForm.reset();
            } catch (error) {
                showFormMessage(loginMessage, error.message, 'error');
            }
        });
    }

    // Logout button in nav
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', logout);
    }

    // Level up modal close
    const levelUpClose = document.getElementById('level-up-close');
    if (levelUpClose) {
        levelUpClose.addEventListener('click', () => {
            const modal = document.getElementById('level-up-modal');
            if (modal) {
                modal.classList.remove('active');
                setTimeout(() => modal.hidden = true, 300);
            }
        });
    }

    // Initialize
    restoreSession();
    updateAuthUI();
    updateHUD();
    renderProfile();
});