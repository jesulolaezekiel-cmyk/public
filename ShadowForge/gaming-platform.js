/* ShadowForge Gaming Platform - JavaScript */

// ============ CONFIGURATION ============
const CONFIG = {
    loadingDuration: 3500,
    scrollThreshold: 50,
};

// ============ DOM ELEMENTS ============
const loadingScreen = document.getElementById('loadingScreen');
const navbar = document.querySelector('.navbar');
const navMenu = document.querySelector('.nav-menu');
const menuToggle = document.getElementById('menuToggle');
const musicToggle = document.getElementById('musicToggle');
const backgroundMusic = document.getElementById('backgroundMusic');
const contactForm = document.getElementById('contactForm');
const engineSoundBtn = document.getElementById('engineSound');

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupLoadingScreen();
    setupNavigation();
    setupEventListeners();
    setupScrollAnimations();
    setupIntersectionObserver();
}

// ============ LOADING SCREEN ============
function setupLoadingScreen() {
    setTimeout(() => {
        loadingScreen.style.animation = 'fadeOutLoading 0.8s ease-in-out forwards';
        setTimeout(() => {
            loadingScreen.style.visibility = 'hidden';
        }, 800);
    }, CONFIG.loadingDuration);
}

// ============ NAVIGATION ============
function setupNavigation() {
    // Menu toggle
    menuToggle.addEventListener('click', toggleMenu);

    // Close menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            navMenu.classList.remove('active');
            menuToggle.textContent = '☰';
            
            // Smooth scroll
            const targetId = link.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    setTimeout(() => {
                        targetSection.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                }
            }
        });
    });

    // Add scroll effect to navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > CONFIG.scrollThreshold) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

function toggleMenu() {
    navMenu.classList.toggle('active');
    menuToggle.textContent = navMenu.classList.contains('active') ? '✕' : '☰';
}

// ============ EVENT LISTENERS ============
function setupEventListeners() {
    // Play Now buttons
    const playButtons = document.querySelectorAll('.play-btn, .btn-primary');
    playButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (btn.textContent.includes('Play Now')) {
                handlePlayGame(e);
            }
        });
    });

    // Explore Games button
    const exploreBtn = document.querySelector('.btn-secondary');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            const featuredSection = document.getElementById('featured');
            if (featuredSection) {
                featuredSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // Engine Sound button
    if (engineSoundBtn) {
        engineSoundBtn.addEventListener('click', playEngineSound);
    }

    // Music Toggle
    musicToggle.addEventListener('click', toggleMusic);

    // Contact Form
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }

    // Filter buttons in leaderboard
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Here you could add logic to filter leaderboard data
        });
    });

    // Category cards click effect
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            showNotification(`Exploring ${card.querySelector('h3').textContent}!`);
        });
    });
}

// ============ GAME INTERACTION ============
function handlePlayGame(e) {
    if (e.preventDefault) e.preventDefault();
    showNotification('🎮 Loading game...');
    
    setTimeout(() => {
        showNotification('✅ Game ready to play!');
    }, 1500);
}

// ============ AUDIO FUNCTIONS ============
function toggleMusic() {
    if (backgroundMusic.paused) {
        backgroundMusic.play();
        musicToggle.textContent = '🔊';
        showNotification('Music enabled');
    } else {
        backgroundMusic.pause();
        musicToggle.textContent = '🔇';
        showNotification('Music disabled');
    }
}

function playEngineSound() {
    // Create a simple engine sound effect
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Engine sound: low frequency, rising pitch
    oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.5);
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
    
    // Vibration effect if available
    if (navigator.vibrate) {
        navigator.vibrate([0, 100, 50, 100, 50, 150]);
    }
}

// ============ FORM HANDLING ============
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(contactForm);
    
    // Validate
    const name = contactForm.querySelector('input[type="text"]').value;
    const email = contactForm.querySelector('input[type="email"]').value;
    
    if (!name || !email) {
        showNotification('❌ Please fill in all fields');
        return;
    }
    
    // Show success
    showNotification('✉️ Message sent successfully!');
    
    // Reset form
    contactForm.reset();
    
    // In a real application, you would send this to a server
    console.log('Form submitted:', {
        name,
        email,
        subject: contactForm.querySelector('input[placeholder="Subject"]').value,
        message: contactForm.querySelector('textarea').value
    });
}

// ============ NOTIFICATIONS ============
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: linear-gradient(135deg, rgba(255, 0, 51, 0.9), rgba(255, 102, 136, 0.9));
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        font-weight: 700;
        z-index: 10000;
        animation: slideInUp 0.3s ease-out;
        box-shadow: 0 5px 20px rgba(255, 0, 51, 0.4);
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutDown 0.3s ease-out forwards';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ============ SCROLL ANIMATIONS ============
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-scroll');
            }
        });
    }, {
        threshold: 0.1
    });

    // Observe elements
    document.querySelectorAll('.game-card, .category-card, .news-card').forEach(el => {
        observer.observe(el);
    });
}

// ============ INTERSECTION OBSERVER ============
function setupIntersectionObserver() {
    const options = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, options);

    // Observe all sections
    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });
}

// ============ UTILITY FUNCTIONS ============

// Smooth scroll to top
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Add to favorites (mock)
function addToFavorites(gameName) {
    showNotification(`❤️ ${gameName} added to favorites!`);
}

// Share game
function shareGame(gameName) {
    if (navigator.share) {
        navigator.share({
            title: 'ShadowForge',
            text: `Check out ${gameName} on ShadowForge!`,
            url: window.location.href
        });
    } else {
        showNotification('📤 Share functionality not available');
    }
}

// Rating system
function rateGame(gameName, rating) {
    showNotification(`⭐ ${gameName} rated ${rating}/5 stars!`);
}

// ============ KEYBOARD SHORTCUTS ============
document.addEventListener('keydown', (e) => {
    // ESC key - close mobile menu
    if (e.key === 'Escape') {
        if (navMenu.classList.contains('active')) {
            toggleMenu();
        }
    }

    // M key - toggle music
    if (e.key.toLowerCase() === 'm' && e.ctrlKey) {
        e.preventDefault();
        toggleMusic();
    }

    // / key - focus search
    if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-box input');
        if (searchInput) searchInput.focus();
    }
});

// ============ DYNAMIC CONTENT FUNCTIONS ============

// Search functionality
const searchBox = document.querySelector('.search-box input');
if (searchBox) {
    searchBox.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        // Filter game cards
        const gameCards = document.querySelectorAll('.game-card');
        gameCards.forEach(card => {
            const gameName = card.querySelector('.game-info h3').textContent.toLowerCase();
            if (gameName.includes(searchTerm) || searchTerm === '') {
                card.style.display = '';
                card.classList.add('fade-in-scroll');
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// ============ PERFORMANCE OPTIMIZATION ============

// Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ============ PARTICLE EFFECTS ============

function createParticle(x, y) {
    const particle = document.createElement('div');
    particle.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        width: 8px;
        height: 8px;
        background: #ff0033;
        border-radius: 50%;
        pointer-events: none;
        z-index: 9000;
        animation: particleFloat 2s ease-out forwards;
        box-shadow: 0 0 10px #ff0033;
    `;
    
    document.body.appendChild(particle);
    
    setTimeout(() => particle.remove(), 2000);
}

// Click particle effect
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                createParticle(
                    e.clientX + (Math.random() - 0.5) * 50,
                    e.clientY + (Math.random() - 0.5) * 50
                );
            }, i * 30);
        }
    }
});

// ============ LEADERBOARD ANIMATION ============

function animateLeaderboardNumbers() {
    const scores = document.querySelectorAll('.score-col');
    scores.forEach(score => {
        const finalValue = parseInt(score.textContent.replace(/,/g, ''));
        let currentValue = 0;
        const increment = finalValue / 30; // Animate over 30 frames
        const interval = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                score.textContent = finalValue.toLocaleString();
                clearInterval(interval);
            } else {
                score.textContent = Math.floor(currentValue).toLocaleString();
            }
        }, 30);
    });
}

// Trigger when leaderboard is visible
const leaderboardSection = document.getElementById('leaderboard');
if (leaderboardSection) {
    const leaderboardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateLeaderboardNumbers();
                leaderboardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    leaderboardObserver.observe(leaderboardSection);
}

// ============ MOUSE FOLLOW EFFECT (Optional) ============

document.addEventListener('mousemove', (e) => {
    // Create subtle glow effect on hero
    const hero = document.querySelector('.hero');
    if (hero && e.clientY < hero.offsetHeight) {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        hero.style.backgroundPosition = `${x}% ${y}%`;
    }
});

// ============ RESPONSIVE UTILITIES ============

// Check if mobile
function isMobile() {
    return window.innerWidth <= 768;
}

// Handle window resize
window.addEventListener('resize', () => {
    if (!isMobile() && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        menuToggle.textContent = '☰';
    }
});

// ============ PAGE VISIBILITY ============

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause music when tab is hidden
        if (!backgroundMusic.paused) {
            backgroundMusic.pause();
        }
    } else {
        // Resume can be triggered by user
    }
});

// ============ PERFORMANCE METRICS ============

function logPerformance() {
    if (window.performance && window.performance.timing) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`Page Load Time: ${pageLoadTime}ms`);
    }
}

// Log performance on load
window.addEventListener('load', logPerformance);

// ============ SERVICE WORKER (Optional) ============

if ('serviceWorker' in navigator) {
    // Service worker registration can be added here
    // navigator.serviceWorker.register('sw.js');
}

// ============ CONSOLE MESSAGES ============

console.log('%c⚡ ShadowForge Gaming Platform', 'font-size: 20px; font-weight: bold; color: #ff0033;');
console.log('%cBuild Date: ' + new Date().toLocaleDateString(), 'color: #999;');
console.log('%cPress M to toggle music | / to search | ESC to close menu', 'color: #888;');

// ============ EASTER EGGS ============

let konamiIndex = 0;
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiIndex = (konamiCode[konamiIndex] === e.key) ? konamiIndex + 1 : 0;
    if (konamiIndex === konamiCode.length) {
        activateEasterEgg();
    }
});

function activateEasterEgg() {
    document.body.style.filter = 'invert(1)';
    showNotification('🎮 CHEAT CODE ACTIVATED: NEON MODE!');
    setTimeout(() => {
        document.body.style.filter = 'invert(0)';
    }, 3000);
}

// ============ ANIMATION KEYFRAMES (Dynamic) ============

// Add animation styles dynamically if needed
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @keyframes slideOutDown {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(20px);
        }
    }

    @keyframes particleFloat {
        to {
            opacity: 0;
            transform: translateY(-100px) translateX(50px);
        }
    }

    .animate-in {
        animation: fadeIn 0.8s ease-out;
    }
`;
document.head.appendChild(style);

// ============ INITIALIZATION COMPLETE ============
console.log('✅ ShadowForge platform loaded successfully!');
