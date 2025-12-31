/**
 * White Eagle Games - Modern Script
 * Uses Firebase Modular SDK (v9+)
 */

// Import Firebase SDKs (Modular)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

// --- Firebase Configuration ---
const firebaseConfig = {
    apiKey: "AIzaSyBA18TfUtU8j4S84hYIwP_iA_pmZewyarQ",
    authDomain: "eaglelauncherauth.firebaseapp.com",
    projectId: "eaglelauncherauth",
    storageBucket: "eaglelauncherauth.firebasestorage.app",
    messagingSenderId: "236995310402",
    appId: "1:236995310402:web:c4e64c3df5040f881e8edb",
    measurementId: "G-6CQJP56T57"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

// --- DOM Elements ---
const nav = document.querySelector('nav');
const mobileToggle = document.querySelector('.mobile-toggle');
const mobileMenu = document.querySelector('.mobile-menu');

// Auth DOM
const authModal = document.querySelector('#auth-modal');
const modalClose = document.querySelector('#auth-modal .modal-close');
const tabBtns = document.querySelectorAll('.tab-btn');
const authForms = document.querySelectorAll('.auth-form'); // In auth modal
const authMessage = document.querySelector('#auth-message');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');



// Panels
const guestPanel = document.getElementById('guest-panel');
const userPanel = document.getElementById('user-panel');
const logoutBtn = document.getElementById('logoutBtn');

// --- Navigation & Scroll Effects ---
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }

    revealOnScroll();
});

// Mobile Menu Toggle
mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
    });
});

// Reveal Animation
function revealOnScroll() {
    const reveals = document.querySelectorAll('.fade-in, .fade-in-up');

    reveals.forEach(el => {
        const windowHeight = window.innerHeight;
        const elementTop = el.getBoundingClientRect().top;
        const elementVisible = 100;

        if (elementTop < windowHeight - elementVisible) {
            el.classList.add('visible');
        }
    });
}
// Trigger once on load
revealOnScroll();

// Smooth Scroll for Anchors
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// --- Modal Logic ---
function openAuthModal(tabIndex = 0) {
    authModal.classList.add('visible');
    switchTab(tabIndex);
    document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
    authModal.classList.remove('visible');
    document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => {
    if (e.target === authModal) closeAuthModal();
});

// Tab Switching
function switchTab(index) {
    tabBtns.forEach(btn => btn.classList.remove('active'));
    // Only toggle forms inside the auth modal
    const formsInAuth = authModal.querySelectorAll('.auth-form');
    formsInAuth.forEach(form => form.classList.remove('active'));

    tabBtns[index].classList.add('active');
    const targetId = tabBtns[index].dataset.target;
    document.getElementById(targetId).classList.add('active');
    authMessage.textContent = '';
}

tabBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => switchTab(index));
});

// Auth Buttons Triggers
document.getElementById('loginBtn').addEventListener('click', () => openAuthModal(0));
document.getElementById('registerBtn').addEventListener('click', () => openAuthModal(1));




// --- Auth Handling (Modular) ---

// Monitor Auth State
// Monitor Auth State
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // User logged in
        guestPanel.style.display = 'none';
        userPanel.style.display = 'flex';
        closeAuthModal();

    } else {
        // User logged out
        guestPanel.style.display = 'flex';
        userPanel.style.display = 'none';
    }
});

// Login Submit
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginForm.querySelector('input[type="email"]').value;
    const password = loginForm.querySelector('input[type="password"]').value;

    authMessage.textContent = "Authenticating...";
    authMessage.className = "auth-message blink";

    signInWithEmailAndPassword(auth, email, password)
        .catch((error) => {
            authMessage.textContent = error.message;
            authMessage.className = "auth-message error";
        });
});

// Register Submit
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = registerForm.querySelector('input[type="email"]').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    const consent = document.getElementById('reg-consent').checked;

    if (password !== confirmPassword) {
        authMessage.textContent = "Passwords do not match.";
        authMessage.className = "auth-message error";
        return;
    }

    if (!consent) {
        authMessage.textContent = "You must agree to store your email.";
        authMessage.className = "auth-message error";
        return;
    }

    authMessage.textContent = "Creating Account...";
    authMessage.className = "auth-message blink";

    createUserWithEmailAndPassword(auth, email, password)
        .then(async (userCredential) => {
            const user = userCredential.user;
            const defaultNickname = "RECRUIT";
            // Store default nickname in Firestore
            await setDoc(doc(db, 'users', user.uid), {
                profile: { nickname: defaultNickname },
                createdAt: serverTimestamp(),
                emailConsent: true
            });
            // Force display update
        })
        .catch((error) => {
            authMessage.textContent = error.message;
            authMessage.className = "auth-message error";
        });
});


// Logout
logoutBtn.addEventListener('click', () => {
    signOut(auth).catch((error) => {
        console.error("Logout Error:", error);
    });
});




// --- Dynamic Interactions ---
// Game Play Button
document.querySelectorAll('.play-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const gameName = this.dataset.game;
        const launcherSection = document.getElementById('launcher');
        const launcherText = document.getElementById('launcher-text');

        launcherSection.scrollIntoView({ behavior: 'smooth' });

        launcherSection.classList.add('highlight');
        setTimeout(() => launcherSection.classList.remove('highlight'), 1000);

        launcherText.innerHTML = `Ready to play <span class="accent">${gameName}</span>? <br>Download the Eagle Launcher below to get started immediately.`;
    });
});
