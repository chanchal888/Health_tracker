document.addEventListener('DOMContentLoaded', function() {
    // Load all user data
    const user = JSON.parse(localStorage.getItem('wellnestUser')) || {};
    const profileData = JSON.parse(localStorage.getItem('wellnestProfile')) || {};
    const healthData = JSON.parse(localStorage.getItem('wellnestHealthData')) || {};
    const reminders = JSON.parse(localStorage.getItem('wellnestReminders')) || {};
    const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};

    // Initialize all forms
    initPersonalInfoForm(user, profileData);
    initHealthProfileForm(healthData);
    initRemindersForm(reminders);
    initSettingsForm(settings);

    // Setup form event listeners
    setupPersonalInfoForm();
    setupHealthProfileForm();
    setupRemindersForm();
    setupSettingsForm();

    // Setup other event listeners
    setupAvatarChange();
    setupAvatarModal();
    setupLogoutButton();
    setupProfileIconClick();
    setupNotificationTest();

    // Apply initial settings
    applyDarkMode(settings.darkMode || false);
    applyFontSize(settings.fontSize || 'medium');
});

function initPersonalInfoForm(user, profileData) {
    // Set form values
    document.getElementById('firstName').value = profileData.firstName || user.name?.split(' ')[0] || '';
    document.getElementById('lastName').value = profileData.lastName || user.name?.split(' ')[1] || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('phone').value = profileData.phone || '';
    document.getElementById('birthDate').value = profileData.birthDate || '';

    if (profileData.gender) {
        document.getElementById('gender').value = profileData.gender;
    }

    // Update profile header
    updateProfileHeader(profileData, user);

    // Set avatar if exists
    if (localStorage.getItem('wellnestAvatar')) {
        const avatar = localStorage.getItem('wellnestAvatar');
        document.getElementById('profileAvatarImg').src = avatar;
        document.getElementById('headerProfileImg').src = avatar;
    }
}

function initHealthProfileForm(healthData) {
    // Set form values
    document.getElementById('height').value = healthData.height || '';
    document.getElementById('weight').value = healthData.weight || '';
    document.getElementById('emergencyContact').value = healthData.emergencyContact || '';

    // Set blood type
    if (healthData.bloodType) {
        document.querySelector(`input[name="bloodType"][value="${healthData.bloodType}"]`).checked = true;
    }

    // Set conditions
    if (healthData.conditions) {
        healthData.conditions.forEach(condition => {
            const checkbox = document.querySelector(`input[name="conditions"][value="${condition}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }

    // Set allergies
    const allergiesContainer = document.getElementById('allergiesContainer');
    if (healthData.allergies) {
        healthData.allergies.forEach(allergy => {
            addAllergyTag(allergy, allergiesContainer);
        });
    }
}

function initRemindersForm(reminders) {
    // Medicine reminders
    document.getElementById('enableMedReminders').checked = reminders.medicineEnabled || false;
    toggleReminderSettings('reminderSettings', reminders.medicineEnabled);

    if (reminders.medicineFrequency) {
        if (reminders.medicineFrequency === 'custom') {
            document.getElementById('reminderFrequency').value = 'custom';
            document.getElementById('customReminderMinutes').value = reminders.customMedicineMinutes || '';
            document.getElementById('customReminderTime').classList.remove('hidden');
        } else {
            document.getElementById('reminderFrequency').value = reminders.medicineFrequency || '120';
        }
    }

    if (reminders.medicineSound) {
        document.getElementById('reminderSound').value = reminders.medicineSound || 'chime';
    }

    // Health goals reminders
    document.getElementById('enableHealthReminders').checked = reminders.healthEnabled || false;
    toggleReminderSettings('healthReminderSettings', reminders.healthEnabled);

    if (reminders.healthTime) {
        document.getElementById('healthReminderTime').value = reminders.healthTime || '09:00';
    }

    if (reminders.healthMetrics) {
        reminders.healthMetrics.forEach(metric => {
            const checkbox = document.querySelector(`input[name="healthReminderMetrics"][value="${metric}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }

    // Weekly summary
    document.getElementById('enableWeeklySummary').checked = reminders.weeklyEnabled || false;
    toggleReminderSettings('weeklySummarySettings', reminders.weeklyEnabled);

    if (reminders.summaryDay) {
        document.getElementById('summaryDay').value = reminders.summaryDay || '6';
    }

    if (reminders.summaryTime) {
        document.getElementById('summaryTime').value = reminders.summaryTime || '18:00';
    }

    if (reminders.summarySections) {
        reminders.summarySections.forEach(section => {
            const checkbox = document.querySelector(`input[name="summarySections"][value="${section}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
}

function initSettingsForm(settings) {
    // Dark mode
    document.getElementById('darkModeToggle').checked = settings.darkMode || false;

    // Font size
    document.getElementById('fontSize').value = settings.fontSize || 'medium';
}

function setupPersonalInfoForm() {
    const form = document.getElementById('personalInfoForm');
    const cancelBtn = document.getElementById('cancelPersonalChanges');

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get form data
        const formData = {
            firstName: this.elements.firstName.value.trim(),
            lastName: this.elements.lastName.value.trim(),
            email: this.elements.email.value.trim(),
            phone: this.elements.phone.value.trim(),
            birthDate: this.elements.birthDate.value,
            gender: this.elements.gender.value
        };

        // Validate
        if (!formData.firstName || !formData.lastName || !formData.email) {
            alert('Please fill in all required fields');
            return;
        }

        // Update user data
        const user = JSON.parse(localStorage.getItem('wellnestUser')) || {};
        user.email = formData.email;
        user.name = `${formData.firstName} ${formData.lastName}`;
        localStorage.setItem('wellnestUser', JSON.stringify(user));

        // Save profile data
        localStorage.setItem('wellnestProfile', JSON.stringify(formData));

        // Update UI
        updateProfileHeader(formData, user);

        // Show success
        showSuccessMessage('Personal information updated successfully!');
    });

    cancelBtn.addEventListener('click', function() {
        const user = JSON.parse(localStorage.getItem('wellnestUser')) || {};
        const profileData = JSON.parse(localStorage.getItem('wellnestProfile')) || {};
        initPersonalInfoForm(user, profileData);
    });
}

function setupHealthProfileForm() {
    const form = document.getElementById('healthProfileForm');
    const cancelBtn = document.getElementById('cancelHealthChanges');
    const allergyInput = document.getElementById('allergyInput');
    const allergiesContainer = document.getElementById('allergiesContainer');

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get form data
        const formData = {
            height: this.elements.height.value,
            weight: this.elements.weight.value,
            bloodType: document.querySelector('input[name="bloodType"]:checked')?.value || '',
            emergencyContact: this.elements.emergencyContact.value.trim(),
            conditions: Array.from(document.querySelectorAll('input[name="conditions"]:checked')).map(el => el.value),
            allergies: Array.from(document.querySelectorAll('#allergiesContainer .tag')).map(tag =>
                tag.textContent.trim().replace('×', '').trim()
            )
        };

        // Save health data
        localStorage.setItem('wellnestHealthData', JSON.stringify(formData));

        // Show success
        showSuccessMessage('Health profile updated successfully!');
    });

    cancelBtn.addEventListener('click', function() {
        const healthData = JSON.parse(localStorage.getItem('wellnestHealthData')) || {};
        initHealthProfileForm(healthData);
    });

    // Allergy input handling
    allergyInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && this.value.trim()) {
            e.preventDefault();
            addAllergyTag(this.value.trim(), allergiesContainer);
            this.value = '';
        }
    });

    // Allergy tag removal
    allergiesContainer.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-tag')) {
            e.target.parentElement.remove();
        }
    });
}

function setupRemindersForm() {
    const form = document.getElementById('remindersForm');
    const cancelBtn = document.getElementById('cancelRemindersChanges');
    const enableMedReminders = document.getElementById('enableMedReminders');
    const enableHealthReminders = document.getElementById('enableHealthReminders');
    const enableWeeklySummary = document.getElementById('enableWeeklySummary');
    const reminderFrequency = document.getElementById('reminderFrequency');

    // Toggle reminder settings based on checkbox state
    enableMedReminders.addEventListener('change', function() {
        toggleReminderSettings('reminderSettings', this.checked);
    });

    enableHealthReminders.addEventListener('change', function() {
        toggleReminderSettings('healthReminderSettings', this.checked);
    });

    enableWeeklySummary.addEventListener('change', function() {
        toggleReminderSettings('weeklySummarySettings', this.checked);
    });

    // Show custom time field when custom is selected
    reminderFrequency.addEventListener('change', function() {
        const customTimeField = document.getElementById('customReminderTime');
        if (this.value === 'custom') {
            customTimeField.classList.remove('hidden');
        } else {
            customTimeField.classList.add('hidden');
        }
    });

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get form data
        const formData = {
            medicineEnabled: enableMedReminders.checked,
            healthEnabled: enableHealthReminders.checked,
            weeklyEnabled: enableWeeklySummary.checked
        };

        // Medicine reminders
        if (formData.medicineEnabled) {
            formData.medicineFrequency = reminderFrequency.value;
            if (reminderFrequency.value === 'custom') {
                formData.customMedicineMinutes = document.getElementById('customReminderMinutes').value;
            }
            formData.medicineSound = document.getElementById('reminderSound').value;
        }

        // Health goals reminders
        if (formData.healthEnabled) {
            formData.healthTime = document.getElementById('healthReminderTime').value;
            formData.healthMetrics = Array.from(document.querySelectorAll('input[name="healthReminderMetrics"]:checked')).map(el => el.value);
        }

        // Weekly summary
        if (formData.weeklyEnabled) {
            formData.summaryDay = document.getElementById('summaryDay').value;
            formData.summaryTime = document.getElementById('summaryTime').value;
            formData.summarySections = Array.from(document.querySelectorAll('input[name="summarySections"]:checked')).map(el => el.value);
        }

        // Save reminders data
        localStorage.setItem('wellnestReminders', JSON.stringify(formData));

        // Show success
        showSuccessMessage('Reminder settings updated successfully!');

        // Schedule reminders if enabled
        if (formData.medicineEnabled) {
            scheduleMedicineReminders();
        }
    });

    cancelBtn.addEventListener('click', function() {
        const reminders = JSON.parse(localStorage.getItem('wellnestReminders')) || {};
        initRemindersForm(reminders);
    });
}

function setupSettingsForm() {
    // Dark mode toggle
    document.getElementById('darkModeToggle').addEventListener('change', function() {
        const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};
        settings.darkMode = this.checked;
        localStorage.setItem('wellnestSettings', JSON.stringify(settings));
        applyDarkMode(this.checked);
    });

    // Font size selector
    document.getElementById('fontSize').addEventListener('change', function() {
        const settings = JSON.parse(localStorage.getItem('wellnestSettings')) || {};
        settings.fontSize = this.value;
        localStorage.setItem('wellnestSettings', JSON.stringify(settings));
        applyFontSize(this.value);
    });

    // Export data button
    document.getElementById('exportDataBtn').addEventListener('click', function() {
        exportUserData();
    });

    // Delete account button
    document.getElementById('deleteAccountBtn').addEventListener('click', function() {
        if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
            localStorage.clear();
            window.location.href = 'index.html';
        }
    });
}

function setupAvatarChange() {
    const changeAvatarBtn = document.querySelector('.change-avatar');
    const avatarModal = document.getElementById('avatarModal');

    changeAvatarBtn.addEventListener('click', function() {
        avatarModal.classList.add('active');
    });
}

function setupAvatarModal() {
    const modal = document.getElementById('avatarModal');
    const closeButtons = document.querySelectorAll('#avatarModal .close-modal');
    const avatarOptions = document.querySelectorAll('.avatar-option:not(.upload-option)');
    const avatarUpload = document.getElementById('avatarUpload');
    const saveAvatarBtn = document.getElementById('saveAvatarBtn');
    const avatarPreview = document.querySelector('.avatar-preview');
    const uploadedAvatar = document.getElementById('uploadedAvatar');

    let selectedAvatar = localStorage.getItem('wellnestAvatar') || 'https://randomuser.me/api/portraits/men/32.jpg';
    let uploadedAvatarData = null;

    // Close modal
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            modal.classList.remove('active');
            avatarPreview.style.display = 'none';
            avatarUpload.value = '';
        });
    });

    // Close when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
            avatarPreview.style.display = 'none';
            avatarUpload.value = '';
        }
    });

    // Select avatar option
    avatarOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            document.querySelectorAll('.avatar-option').forEach(opt => {
                opt.classList.remove('selected');
            });

            // Add selected class to clicked option
            this.classList.add('selected');

            // Set selected avatar
            selectedAvatar = this.getAttribute('data-avatar');
            avatarPreview.style.display = 'none';
            uploadedAvatarData = null;
        });
    });

    // Handle avatar upload
    avatarUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();

            reader.onload = function(event) {
                // Show preview
                uploadedAvatar.src = event.target.result;
                avatarPreview.style.display = 'block';

                // Set uploaded avatar
                uploadedAvatarData = event.target.result;

                // Remove selection from other options
                document.querySelectorAll('.avatar-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
            };

            reader.readAsDataURL(file);
        }
    });

    // Save avatar
    saveAvatarBtn.addEventListener('click', function() {
        const avatarToSave = uploadedAvatarData || selectedAvatar;

        // Save to localStorage
        localStorage.setItem('wellnestAvatar', avatarToSave);

        // Update all avatar images on the page
        document.querySelectorAll('.user-profile img, .profile-avatar img').forEach(img => {
            img.src = avatarToSave;
        });

        // Close modal
        modal.classList.remove('active');
        avatarPreview.style.display = 'none';
        avatarUpload.value = '';

        // Show success message
        showSuccessMessage('Profile picture updated successfully!');
    });

    // Initialize with saved avatar if exists
    if (localStorage.getItem('wellnestAvatar')) {
        const savedAvatar = localStorage.getItem('wellnestAvatar');
        document.querySelectorAll('.user-profile img, .profile-avatar img').forEach(img => {
            img.src = savedAvatar;
        });

        // Select the corresponding option if it's a preset
        const matchingOption = document.querySelector(`.avatar-option[data-avatar="${savedAvatar}"]`);
        if (matchingOption) {
            matchingOption.classList.add('selected');
        } else {
            // If it's a custom avatar, show it in preview
            uploadedAvatar.src = savedAvatar;
            avatarPreview.style.display = 'block';
            uploadedAvatarData = savedAvatar;
        }
    }
}

function setupProfileIconClick() {
    // Make profile icon clickable to navigate to profile page
    document.querySelectorAll('.user-profile').forEach(icon => {
        icon.addEventListener('click', function() {
            window.location.href = 'profile.html';
        });
    });
}

function setupNotificationTest() {
    // For demonstration purposes - in a real app, this would be handled by a service worker
    const notificationModal = document.getElementById('notificationTestModal');
    const reminderAudio = document.getElementById('reminderAudio');

    // Check if we should show a reminder
    checkForScheduledReminders();

    // Snooze button
    document.getElementById('snoozeReminder').addEventListener('click', function() {
        notificationModal.classList.remove('active');
        reminderAudio.pause();
        // In a real app, you would schedule a new reminder for 10 minutes later
        setTimeout(() => {
            showReminderNotification();
        }, 600000); // 10 minutes
    });

    // Dismiss button
    document.getElementById('dismissReminder').addEventListener('click', function() {
        notificationModal.classList.remove('active');
        reminderAudio.pause();
        // In a real app, you would mark the medication as taken
    });
}

function checkForScheduledReminders() {
    // In a real app, this would check the scheduled reminders
    // For demo purposes, we'll just simulate it
    const reminders = JSON.parse(localStorage.getItem('wellnestReminders')) || {};
    if (reminders.medicineEnabled) {
        // Simulate a reminder after 5 seconds for demo
        setTimeout(() => {
            showReminderNotification();
        }, 5000);
    }
}

function showReminderNotification() {
    const notificationModal = document.getElementById('notificationTestModal');
    const reminderAudio = document.getElementById('reminderAudio');
    const reminders = JSON.parse(localStorage.getItem('wellnestReminders')) || {};

    notificationModal.classList.add('active');

    // Play sound if enabled
    if (reminders.medicineSound && reminders.medicineSound !== 'none') {
        reminderAudio.src = `assets/sounds/${reminders.medicineSound}.mp3`;
        reminderAudio.play().catch(e => console.log('Audio play failed:', e));
    }
}

function scheduleMedicineReminders() {
    // In a real app, this would schedule notifications using the Notification API
    // For this demo, we'll just store the reminder settings
    console.log('Medicine reminders would be scheduled here based on user settings');
}

function toggleReminderSettings(settingsId, enabled) {
    const settingsElement = document.getElementById(settingsId);
    if (enabled) {
        settingsElement.classList.remove('hidden');
    } else {
        settingsElement.classList.add('hidden');
    }
}

function applyDarkMode(enabled) {
    if (enabled) {
        document.documentElement.classList.add('dark-mode');
    } else {
        document.documentElement.classList.remove('dark-mode');
    }
}

function applyFontSize(size) {
    switch (size) {
        case 'small': document.documentElement.style.fontSize = '14px'; break;
        case 'large': document.documentElement.style.fontSize = '18px'; break;
        default: document.documentElement.style.fontSize = '16px';
    }
}

function updateProfileHeader(profileData, user) {
    const fullName = `${profileData.firstName || ''} ${profileData.lastName || ''}`.trim();
    if (fullName) {
        document.getElementById('profileName').textContent = fullName;
    }

    if (user.joined) {
        const joinDate = new Date(user.joined);
        document.querySelector('.member-since').textContent = `Member since ${joinDate.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        })}`;
    }
}

function addAllergyTag(allergy, container) {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.innerHTML = `
        ${allergy}
        <span class="remove-tag">&times;</span>
    `;

    const input = container.querySelector('input');
    container.insertBefore(tag, input);
}

function exportUserData() {
    // In a real app, this would gather all user data and create a downloadable file
    const user = JSON.parse(localStorage.getItem('wellnestUser')) || {};
    const profileData = JSON.parse(localStorage.getItem('wellnestProfile')) || {};
    const healthData = JSON.parse(localStorage.getItem('wellnestHealthData')) || {};
    const reminders = JSON.parse(localStorage.getItem('wellnestReminders')) || {};

    const allData = {
        user,
        profile: profileData,
        health: healthData,
        reminders
    };

    // Create a blob and download link
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wellnest-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showSuccessMessage('Data exported successfully!');
}

function showSuccessMessage(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success';
    alertDiv.textContent = message;

    const container = document.querySelector('.content-container');
    container.insertBefore(alertDiv, container.firstChild);

    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}