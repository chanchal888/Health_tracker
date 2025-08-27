// assets/js/audio.js

// Audio player for reminders
const audioPlayer = new Audio();
let isAudioEnabled = true;
let audioVolume = 0.7;

// Sound files mapping
const soundFiles = {
    'chime': 'assets/audio/AUD-20250504-WA0004.mp3',
    'bell': 'assets/audio/AUD-20250504-WA0005.mp3',
    'alarm': 'assets/audio/AUD-20250504-WA0006.mp3',
    'none': null
};

// Initialize audio settings from localStorage
function initAudioSettings() {
    const savedAudioEnabled = localStorage.getItem('audioEnabled');
    const savedVolume = localStorage.getItem('audioVolume');

    if (savedAudioEnabled !== null) {
        isAudioEnabled = savedAudioEnabled === 'true';
        document.getElementById('enableAudio').checked = isAudioEnabled;
    }

    if (savedVolume !== null) {
        audioVolume = parseFloat(savedVolume);
        document.getElementById('reminderVolume').value = audioVolume;
    }

    audioPlayer.volume = audioVolume;
}

// Play the selected reminder sound
function playReminderSound(soundKey) {
    if (!isAudioEnabled || soundKey === 'none') return;

    const soundFile = soundFiles[soundKey];
    if (!soundFile) return;

    audioPlayer.src = soundFile;
    audioPlayer.play().catch(error => {
        console.error("Audio playback failed:", error);
        // Show a message to interact with the page first
        alert("Please click anywhere on the page first to enable audio playback");
    });
}

// Test the selected reminder sound
function testReminderSound() {
    const selectedSound = document.getElementById('reminderSound').value;
    playReminderSound(selectedSound);
}

// Save audio settings
function saveAudioSettings() {
    isAudioEnabled = document.getElementById('enableAudio').checked;
    audioVolume = parseFloat(document.getElementById('reminderVolume').value);

    localStorage.setItem('audioEnabled', isAudioEnabled);
    localStorage.setItem('audioVolume', audioVolume);

    audioPlayer.volume = audioVolume;
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initAudioSettings();

    // Add event listeners for audio controls
    document.getElementById('enableAudio').addEventListener('change', saveAudioSettings);
    document.getElementById('reminderVolume').addEventListener('input', saveAudioSettings);

    // Add test sound button if it doesn't exist
    const soundSelect = document.getElementById('reminderSound');
    if (soundSelect && !soundSelect.nextElementSibling.classList.contains('test-sound-btn')) {
        const testBtn = document.createElement('button');
        testBtn.textContent = 'Test Sound';
        testBtn.className = 'btn btn-outline test-sound-btn';
        testBtn.style.marginLeft = '10px';
        testBtn.addEventListener('click', testReminderSound);
        soundSelect.parentNode.insertBefore(testBtn, soundSelect.nextSibling);
    }
});

// Export functions for use in other files
window.AudioManager = {
    playReminderSound,
    isAudioEnabled: () => isAudioEnabled,
    getAudioVolume: () => audioVolume
};