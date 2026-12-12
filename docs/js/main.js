document.addEventListener('DOMContentLoaded', () => {
    // Player data for the registry
    const players = [
        {
            id: 'player-one',
            name: 'Player One',
            title: 'Full-Stack Developer',
            level: 5,
            xp: 1850,
            xpToNext: 2000,
            quests: 12,
            skills: 6,
            avatar: 'P1',
            url: 'profiles/player-one.html',
        },
        {
            id: 'player-two',
            name: 'Player Two',
            title: 'Frontend Developer',
            level: 3,
            xp: 950,
            xpToNext: 1500,
            quests: 7,
            skills: 5,
            avatar: 'P2',
            url: 'profiles/player-two.html',
        },
        {
            id: 'player-three',
            name: 'Player Three',
            title: 'DevOps Engineer',
            level: 8,
            xp: 3400,
            xpToNext: 4500,
            quests: 24,
            skills: 7,
            avatar: 'P3',
            url: 'profiles/player-three.html',
        },
        {
            id: 'player-four',
            name: 'Player Four',
            title: 'Mobile Developer',
            level: 2,
            xp: 400,
            xpToNext: 750,
            quests: 3,
            skills: 4,
            avatar: 'P4',
            url: 'profiles/player-four.html',
        },
        {
            id: 'player-five',
            name: 'Player Five',
            title: 'Data Engineer',
            level: 6,
            xp: 2200,
            xpToNext: 3000,
            quests: 18,
            skills: 6,
            avatar: 'P5',
            url: 'profiles/player-five.html',
        },
    ];

    // DOM elements
    const playerGrid = document.getElementById('player-grid');
    const playerList = document.getElementById('player-list');
    const registryCount = document.getElementById('registry-count');

    // Mobile menu toggle
    const menuToggle = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        document.querySelectorAll('.nav-links a').forEach((link) => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    // Populate player registry
    function populateRegistry() {
        if (registryCount) {
            registryCount.textContent = players.length;
        }

        if (playerGrid) {
            players.forEach((player) => {
                const card = document.createElement('a');
                card.href = player.url;
                card.className = 'player-card';
                card.innerHTML = `
                    <div class="player-avatar-small">${player.avatar}</div>
                    <h3>${player.name}</h3>
                    <p>${player.title}</p>
                    <div class="player-stats">
                        <span>Lv.${player.level}</span>
                        <span>${player.xp} XP</span>
                        <span>${player.quests} Quests</span>
                    </div>
                `;
                playerGrid.appendChild(card);
            });
        }

        if (playerList) {
            players.forEach((player) => {
                const item = document.createElement('a');
                item.href = player.url;
                item.className = 'player-list-item';
                item.innerHTML = `
                    <div class="avatar-frame">${player.avatar}</div>
                    <div class="player-info">
                        <h3>${player.name}</h3>
                        <p>${player.title}</p>
                        <span class="player-level">Level ${player.level} • ${player.xp} XP</span>
                    </div>
                    <span class="arrow">→</span>
                `;
                playerList.appendChild(item);
            });
        }
    }

    // Only populate if we're on the registry page
    if (playerGrid || playerList) {
        populateRegistry();
    }

    // Game state for individual profile pages
    const state = {
        level: 1,
        xp: 0,
        xpToNext: 1000,
        questsCompleted: 0,
        skillsMastered: 0,
        completedQuests: new Set(),
    };

    // Profile page DOM elements
    const levelEl = document.getElementById('player-level');
    const xpEl = document.getElementById('player-xp');
    const xpMaxEl = document.getElementById('player-xp-max');
    const nameEl = document.getElementById('player-name');
    const displayNameEl = document.getElementById('display-name');
    const questsStatEl = document.getElementById('stat-quests');
    const skillsStatEl = document.getElementById('stat-skills');

    // Update HUD display
    function updateHUD() {
        if (!levelEl) return;
        levelEl.textContent = state.level;
        xpEl.textContent = state.xp;
        xpMaxEl.textContent = `/ ${state.xpToNext}`;
        if (questsStatEl) questsStatEl.textContent = state.questsCompleted;
        if (skillsStatEl) skillsStatEl.textContent = state.skillsMastered;
    }

    // Add XP and handle level ups
    function addXP(amount) {
        state.xp += amount;
        let leveledUp = false;

        while (state.xp >= state.xpToNext) {
            state.xp -= state.xpToNext;
            state.level += 1;
            state.xpToNext = Math.floor(state.xpToNext * 1.5);
            leveledUp = true;
        }

        if (leveledUp) {
            showLevelUp();
        }

        updateHUD();
    }

    // Show level up notification
    function showLevelUp() {
        const notification = document.createElement('div');
        notification.className = 'level-up-notification';
        notification.innerHTML = `
            <div class="level-up-content">
                <h2>LEVEL UP!</h2>
                <p>You are now Level ${state.level}</p>
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }

    // Quest card click handlers
    document.querySelectorAll('.quest-card').forEach((card) => {
        const xp = parseInt(card.getAttribute('data-xp'), 10);
        const questId = card.querySelector('h3').textContent;

        card.addEventListener('click', () => {
            if (state.completedQuests.has(questId)) return;

            state.completedQuests.add(questId);
            state.questsCompleted += 1;
            addXP(xp);

            // Mark card as completed
            card.classList.add('completed');
            const badge = card.querySelector('.quest-badge');
            if (badge) {
                badge.textContent = 'COMPLETED';
                badge.style.background = 'var(--success)';
                badge.style.color = 'var(--bg-dark)';
            }

            // Show XP gain
            showXPGain(xp, card);
        });
    });

    // Show XP gain floating text
    function showXPGain(amount, element) {
        const xpText = document.createElement('div');
        xpText.className = 'xp-gain';
        xpText.textContent = `+${amount} XP`;
        xpText.style.position = 'absolute';
        xpText.style.left = '50%';
        xpText.style.top = '20%';
        xpText.style.transform = 'translate(-50%, -50%)';
        xpText.style.color = 'var(--success)';
        xpText.style.fontFamily = 'Courier New, monospace';
        xpText.style.fontWeight = '700';
        xpText.style.fontSize = '1.25rem';
        xpText.style.textShadow = '0 0 10px var(--success)';
        xpText.style.pointerEvents = 'none';
        xpText.style.zIndex = '10';

        element.style.position = 'relative';
        element.appendChild(xpText);

        let opacity = 1;
        let top = 20;
        const anim = setInterval(() => {
            opacity -= 0.05;
            top -= 1;
            xpText.style.opacity = opacity;
            xpText.style.top = `${top}%`;
            if (opacity <= 0) {
                clearInterval(anim);
                xpText.remove();
            }
        }, 50);
    }

    // Animate skill bars on scroll
    const observerOptions = { threshold: 0.5 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const progress = entry.target.querySelector('.skill-progress');
                if (progress) {
                    const width = progress.style.width;
                    progress.style.width = '0%';
                    setTimeout(() => {
                        progress.style.width = width;
                    }, 100);
                }
                state.skillsMastered = document.querySelectorAll('.skill-item').length;
                updateHUD();
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.skill-item').forEach((item) => {
        observer.observe(item);
    });

    // Contact form submission
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const name = formData.get('name');

            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'TRANSMISSION SENT';
            btn.style.background = 'var(--success)';
            btn.style.color = 'var(--bg-dark)';

            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = 'var(--primary)';
                btn.style.color = 'var(--bg-dark)';
                contactForm.reset();
            }, 2000);

            alert(`Transmission received, ${name}! Awaiting response...`);
        });
    }

    // Initialize
    updateHUD();
});