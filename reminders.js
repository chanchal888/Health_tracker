class ReminderSystem {
    constructor() {
        this.reminders = JSON.parse(localStorage.getItem('wellnest_reminders')) || [];
        this.notificationPermission = Notification.permission;
        this.audio = new Audio();
        this.volume = parseFloat(localStorage.getItem('wellnest_reminder_volume') || '0.7');
        this.soundEnabled = localStorage.getItem('wellnest_reminder_sound_enabled') !== 'false';
        this.init();
    }

    init() {
        this.loadSettings();
        setInterval(() => this.checkReminders(), 60000);
        this.checkReminders();

        if (this.notificationPermission !== 'granted' && this.notificationPermission !== 'denied') {
            Notification.requestPermission().then(permission => {
                this.notificationPermission = permission;
            });
        }

        // Initialize volume control if it exists
        const volumeControl = document.getElementById('reminderVolume');
        if (volumeControl) {
            volumeControl.value = this.volume;
            volumeControl.addEventListener('input', (e) => {
                this.setVolume(e.target.value);
            });
        }

        // Initialize sound toggle if it exists
        const soundToggle = document.getElementById('enableAudio');
        if (soundToggle) {
            soundToggle.checked = this.soundEnabled;
            soundToggle.addEventListener('change', (e) => {
                this.toggleSound(e.target.checked);
            });
        }
    }

    loadSettings() {
        // Load dark mode
        if (localStorage.getItem('wellnest_dark_mode') === 'true') {
            document.body.classList.add('dark-mode');
            if (document.getElementById('darkModeToggle')) {
                document.getElementById('darkModeToggle').checked = true;
            }
        }

        // Load font size
        const fontSize = localStorage.getItem('wellnest_font_size') || 'medium';
        document.body.classList.add(`font-${fontSize}`);
        if (document.getElementById('fontSize')) {
            document.getElementById('fontSize').value = fontSize;
        }
    }

    checkReminders() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        this.reminders.forEach(reminder => {
            if (!reminder.completed && !reminder.snoozed) {
                const [hours, minutes] = reminder.time.split(':');
                const reminderTime = parseInt(hours) * 60 + parseInt(minutes);
                const timeDiff = reminderTime - currentTime;

                if (timeDiff === 0 || (timeDiff > 0 && timeDiff <= reminder.notifyBefore)) {
                    this.showReminder(reminder);
                }
            }
        });
    }

    showReminder(reminder) {
        // Don't show if already shown in the last minute
        if (reminder.lastShown && (Date.now() - new Date(reminder.lastShown).getTime()) < 60000) {
            return;
        }

        // Show in-app notification
        this.showInAppNotification(reminder);

        // Show browser notification
        if (this.notificationPermission === 'granted') {
            new Notification(`Time to take ${reminder.medicineName}`, {
                body: `Dosage: ${reminder.dosage}\nInstructions: ${reminder.instructions}`,
                icon: 'assets/images/icons/medicine-icon.png'
            });
        }

        // Play sound
        if (this.soundEnabled) {
            this.audio.src = `assets/sounds/${reminder.sound || 'chime.mp3'}`;
            this.audio.volume = this.volume;
            this.audio.play().catch(e => console.log('Audio playback failed:', e));
        }

        // Update last shown time
        reminder.lastShown = new Date().toISOString();
        localStorage.setItem('wellnest_reminders', JSON.stringify(this.reminders));
    }

    showInAppNotification(reminder) {
        const notification = document.createElement('div');
        notification.className = 'in-app-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-header">
                    <div class="notification-icon">
                        <i class="fas fa-pills"></i>
                    </div>
                    <div class="notification-text">
                        <h3>Time to take ${reminder.medicineName}</h3>
                        <p>Scheduled for ${reminder.time}</p>
                    </div>
                </div>
                <div class="notification-details">
                    <div class="notification-detail-item">
                        <span class="notification-detail-label">Dosage:</span>
                        <span class="notification-detail-value">${reminder.dosage}</span>
                    </div>
                    <div class="notification-detail-item">
                        <span class="notification-detail-label">Instructions:</span>
                        <span class="notification-detail-value">${reminder.instructions || 'None'}</span>
                    </div>
                </div>
                <div class="notification-actions">
                    <button class="btn btn-outline snooze-btn">Snooze (10 min)</button>
                    <button class="btn btn-primary dismiss-btn">Taken</button>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        notification.querySelector('.snooze-btn').addEventListener('click', () => {
            this.snoozeReminder(reminder.id);
            notification.remove();
        });

        notification.querySelector('.dismiss-btn').addEventListener('click', () => {
            this.dismissReminder(reminder.id);
            notification.remove();
        });

        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.remove();
            }
        }, 300000);
    }

    snoozeReminder(id) {
        const reminder = this.reminders.find(r => r.id === id);
        if (reminder) {
            reminder.snoozed = true;
            localStorage.setItem('wellnest_reminders', JSON.stringify(this.reminders));

            setTimeout(() => {
                reminder.snoozed = false;
                localStorage.setItem('wellnest_reminders', JSON.stringify(this.reminders));
                this.checkReminders();
            }, 600000);
        }
    }

    dismissReminder(id) {
        const reminder = this.reminders.find(r => r.id === id);
        if (reminder) {
            reminder.completed = true;
            reminder.completedAt = new Date().toISOString();
            localStorage.setItem('wellnest_reminders', JSON.stringify(this.reminders));
        }
    }

    setVolume(volume) {
        this.volume = parseFloat(volume);
        localStorage.setItem('wellnest_reminder_volume', volume);
    }

    toggleSound(enabled) {
        this.soundEnabled = enabled;
        localStorage.setItem('wellnest_reminder_sound_enabled', enabled);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const reminderSystem = new ReminderSystem();

    // Dark mode toggle
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', (e) => {
            document.body.classList.toggle('dark-mode', e.target.checked);
            localStorage.setItem('wellnest_dark_mode', e.target.checked);
        });
    }

    // Font size selector
    const fontSizeSelect = document.getElementById('fontSize');
    if (fontSizeSelect) {
        fontSizeSelect.addEventListener('change', (e) => {
            document.body.classList.remove('font-small', 'font-medium', 'font-large');
            document.body.classList.add(`font-${e.target.value}`);
            localStorage.setItem('wellnest_font_size', e.target.value);
        });
    }
    // assets/js/reminders.js

document.addEventListener('DOMContentLoaded', function() {
    // Load saved reminder settings
    loadReminderSettings();

    // Set up event listeners for the reminders form
    const remindersForm = document.getElementById('remindersForm');
    if (remindersForm) {
        remindersForm.addEventListener('submit', saveReminderSettings);
    }

    // Toggle reminder settings sections
    document.getElementById('enableMedReminders').addEventListener('change', function() {
        document.getElementById('reminderSettings').classList.toggle('hidden', !this.checked);
    });

    document.getElementById('enableHealthReminders').addEventListener('change', function() {
        document.getElementById('healthReminderSettings').classList.toggle('hidden', !this.checked);
    });

    document.getElementById('enableWeeklySummary').addEventListener('change', function() {
        document.getElementById('weeklySummarySettings').classList.toggle('hidden', !this.checked);
    });

    // Handle custom reminder time
    document.getElementById('reminderFrequency').addEventListener('change', function() {
        document.getElementById('customReminderTime').classList.toggle('hidden', this.value !== 'custom');
    });
});

function loadReminderSettings() {
    const settings = JSON.parse(localStorage.getItem('reminderSettings')) || {};

    // Medicine reminders
    if (settings.enableMedReminders !== undefined) {
        document.getElementById('enableMedReminders').checked = settings.enableMedReminders;
        document.getElementById('reminderSettings').classList.toggle('hidden', !settings.enableMedReminders);

        if (settings.reminderFrequency) {
            document.getElementById('reminderFrequency').value = settings.reminderFrequency;
            document.getElementById('customReminderTime').classList.toggle('hidden', settings.reminderFrequency !== 'custom');
        }

        if (settings.customReminderMinutes) {
            document.getElementById('customReminderMinutes').value = settings.customReminderMinutes;
        }

        if (settings.reminderSound) {
            document.getElementById('reminderSound').value = settings.reminderSound;
        }
    }

    // Health reminders
    if (settings.enableHealthReminders !== undefined) {
        document.getElementById('enableHealthReminders').checked = settings.enableHealthReminders;
        document.getElementById('healthReminderSettings').classList.toggle('hidden', !settings.enableHealthReminders);

        if (settings.healthReminderTime) {
            document.getElementById('healthReminderTime').value = settings.healthReminderTime;
        }

        if (settings.healthReminderMetrics) {
            settings.healthReminderMetrics.forEach(value => {
                const checkbox = document.querySelector(`input[name="healthReminderMetrics"][value="${value}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }

    // Weekly summary
    if (settings.enableWeeklySummary !== undefined) {
        document.getElementById('enableWeeklySummary').checked = settings.enableWeeklySummary;
        document.getElementById('weeklySummarySettings').classList.toggle('hidden', !settings.enableWeeklySummary);

        if (settings.summaryDay) {
            document.getElementById('summaryDay').value = settings.summaryDay;
        }

        if (settings.summaryTime) {
            document.getElementById('summaryTime').value = settings.summaryTime;
        }

        if (settings.summarySections) {
            settings.summarySections.forEach(value => {
                const checkbox = document.querySelector(`input[name="summarySections"][value="${value}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }
}

function saveReminderSettings(e) {
    e.preventDefault();

    const settings = {
        enableMedReminders: document.getElementById('enableMedReminders').checked,
        reminderFrequency: document.getElementById('reminderFrequency').value,
        customReminderMinutes: document.getElementById('reminderFrequency').value === 'custom'
            ? document.getElementById('customReminderMinutes').value
            : null,
        reminderSound: document.getElementById('reminderSound').value,

        enableHealthReminders: document.getElementById('enableHealthReminders').checked,
        healthReminderTime: document.getElementById('healthReminderTime').value,
        healthReminderMetrics: Array.from(document.querySelectorAll('input[name="healthReminderMetrics"]:checked'))
            .map(el => el.value),

        enableWeeklySummary: document.getElementById('enableWeeklySummary').checked,
        summaryDay: document.getElementById('summaryDay').value,
        summaryTime: document.getElementById('summaryTime').value,
        summarySections: Array.from(document.querySelectorAll('input[name="summarySections"]:checked'))
            .map(el => el.value)
    };

    localStorage.setItem('reminderSettings', JSON.stringify(settings));
    alert('Reminder settings saved successfully!');

    // Play the selected sound if enabled
    if (settings.enableMedReminders && settings.reminderSound !== 'none') {
        AudioManager.playReminderSound(settings.reminderSound);
    }

    const btn = document.querySelector('.volume-toggle-btn');
let isMuted = false;

btn.addEventListener('click', () => {
  isMuted = !isMuted;
  btn.textContent = isMuted ? '🔇' : '🔊'; // Change icon
  // Add your volume mute/unmute logic here
});

}
});