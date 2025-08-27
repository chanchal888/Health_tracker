// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');

    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }

    // Sidebar Toggle
    const sidebarToggle = document.querySelector('.sidebar-toggle');

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }

    // Tab Functionality
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            const tabContainer = this.closest('.tab-container') || document;

            // Remove active class from all buttons and content
            tabContainer.querySelectorAll('.tab-btn').forEach(tb => {
                tb.classList.remove('active');
            });

            tabContainer.querySelectorAll('.tab-content').forEach(tc => {
                tc.classList.remove('active');
            });

            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            document.getElementById(tabId + '-tab').classList.add('active');
        });
    });

    // Modal Functionality
    const modalTriggers = document.querySelectorAll('[data-modal]');
    const modals = document.querySelectorAll('.modal');
    const closeModalBtns = document.querySelectorAll('.close-modal');

    // Open modal
    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            document.getElementById(modalId).classList.add('active');
        });
    });

    // Close modal
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    // Close modal when clicking outside
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    // Logout Button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            // Clear any user data from localStorage
            localStorage.removeItem('wellnestUser');
            // Redirect to login page
            window.location.href = 'login.html';
        });
    }

    // Display current date
    const currentDateEl = document.getElementById('currentDate');
    if (currentDateEl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // Check if user is logged in for protected pages
    const protectedPages = ['dashboard.html', 'medicine.html', 'health.html', 'profile.html'];
    const currentPage = window.location.pathname.split('/').pop();

    if (protectedPages.includes(currentPage)) {
        const user = localStorage.getItem('wellnestUser');
        if (!user) {
            window.location.href = 'login.html';
        }
    }

    // If on login/register page and already logged in, redirect to dashboard
    if (currentPage === 'login.html' || currentPage === 'register.html') {
        const user = localStorage.getItem('wellnestUser');
        if (user) {
            window.location.href = 'dashboard.html';
        }
    }

    // Profile icon click handler for all pages
    document.querySelectorAll('.user-profile').forEach(profileIcon => {
        profileIcon.addEventListener('click', function() {
            window.location.href = 'profile.html';
        });
    });

    // Apply saved settings to all pages
    applyGlobalSettings();

    // If on profile page, setup the settings form
    if (document.getElementById('settingsForm')) {
        setupSettingsForm();
    }
});

// Global Settings Functions
function applyGlobalSettings() {
    // Load settings from localStorage
    const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};

    // Apply dark mode
    if (settings.darkMode) {
        document.documentElement.classList.add('dark-mode');
    } else {
        document.documentElement.classList.remove('dark-mode');
    }

    // Apply font size
    applyFontSize(settings.fontSize || 'medium');
}

function applyFontSize(size) {
    switch (size) {
        case 'small':
            document.documentElement.style.fontSize = '14px';
            break;
        case 'large':
            document.documentElement.style.fontSize = '18px';
            break;
        default:
            document.documentElement.style.fontSize = '16px';
    }
}

// Settings Form Setup (only called on profile page)
function setupSettingsForm() {
    // Load current settings
    const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};

    // Set form values
    if (document.getElementById('darkModeToggle')) {
        document.getElementById('darkModeToggle').checked = settings.darkMode || false;
    }

    if (document.getElementById('fontSize')) {
        document.getElementById('fontSize').value = settings.fontSize || 'medium';
    }

    // Dark mode toggle
    if (document.getElementById('darkModeToggle')) {
        document.getElementById('darkModeToggle').addEventListener('change', function() {
            const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};
            settings.darkMode = this.checked;
            localStorage.setItem('wellnestSettings', JSON.stringify(settings));
            applyGlobalSettings();
        });
    }

    // Font size selector
    if (document.getElementById('fontSize')) {
        document.getElementById('fontSize').addEventListener('change', function() {
            const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};
            settings.fontSize = this.value;
            localStorage.setItem('wellnestSettings', JSON.stringify(settings));
            applyGlobalSettings();
        });
    }
}

// In assets/js/main.js

// Notification test
document.querySelector('.notification-bell').addEventListener('click', function() {
    const modal = document.getElementById('notificationTestModal');
    modal.style.display = 'block';

    // Play the selected reminder sound
    const reminderSettings = JSON.parse(localStorage.getItem('reminderSettings')) || {};
    if (reminderSettings.reminderSound && reminderSettings.reminderSound !== 'none') {
        AudioManager.playReminderSound(reminderSettings.reminderSound);
    }
});

// Close modal
document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', function() {
        this.closest('.modal').style.display = 'none';
    });
});

// Audio Settings Functions
function loadAudioSettings() {
    const volume = localStorage.getItem('audioVolume') || 0.7;
    const enabled = localStorage.getItem('audioEnabled') !== 'false';

    if (document.getElementById('reminderVolume')) {
        document.getElementById('reminderVolume').value = volume;
    }
    if (document.getElementById('enableAudio')) {
        document.getElementById('enableAudio').checked = enabled;
    }

    // audioPlayer would need to be defined elsewhere in your code
    if (typeof audioPlayer !== 'undefined') {
        audioPlayer.setVolume(enabled ? volume : 0);
    }
}

function saveAudioSettings() {
    const volume = document.getElementById('reminderVolume').value;
    const enabled = document.getElementById('enableAudio').checked;

    localStorage.setItem('audioVolume', volume);
    localStorage.setItem('audioEnabled', enabled);

    if (typeof audioPlayer !== 'undefined') {
        audioPlayer.setVolume(enabled ? volume : 0);
    }
}

// Initialize audio settings if on relevant page
if (document.getElementById('reminderVolume') || document.getElementById('enableAudio')) {
    loadAudioSettings();
    document.getElementById('reminderVolume').addEventListener('change', saveAudioSettings);
    document.getElementById('enableAudio').addEventListener('change', saveAudioSettings);
}

// Medicine Reminder System
class MedicineReminder {
    constructor() {
        this.reminders = JSON.parse(localStorage.getItem('medicineReminders')) || [];
    }

    showReminder(medication) {
        // Implementation for showing reminder
        console.log(`Time to take ${medication.name}!`);
    }
}

// Initialize reminder system
const medicineReminder = new MedicineReminder();

function checkReminders() {
    const medications = JSON.parse(localStorage.getItem('medications')) || [];
    const now = new Date();

    medications.forEach(med => {
        const scheduledTime = new Date(med.nextDoseTime);
        if (now >= scheduledTime && !med.takenToday) {
            medicineReminder.showReminder(med);
        }
    });
}

// Check reminders every minute if on relevant page
if (window.location.pathname.includes('medicine.html')) {
    setInterval(checkReminders, 60000);
    checkReminders(); // Initial check
}