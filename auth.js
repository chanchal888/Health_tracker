document.addEventListener('DOMContentLoaded', function() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = this.elements.email.value;
            const password = this.elements.password.value;

            // Simple validation
            if (!email || !password) {
                alert('Please fill in all fields');
                return;
            }

            // In a real app, you would send this to your backend
            // For demo purposes, we'll just store in localStorage
            const user = {
                email,
                name: email.split('@')[0], // Simple way to get a name for demo
                joined: new Date().toISOString()
            };

            localStorage.setItem('wellnestUser', JSON.stringify(user));
            window.location.href = 'dashboard.html';
        });
    }

    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const fullName = this.elements.fullName.value;
            const email = this.elements.email.value;
            const password = this.elements.password.value;
            const confirmPassword = this.elements.confirmPassword.value;

            // Validation
            if (!fullName || !email || !password || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }

            if (password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }

            if (password.length < 6) {
                alert('Password must be at least 6 characters');
                return;
            }

            // In a real app, you would send this to your backend
            // For demo purposes, we'll just store in localStorage
            const user = {
                email,
                name: fullName,
                joined: new Date().toISOString()
            };

            localStorage.setItem('wellnestUser', JSON.stringify(user));
            window.location.href = 'dashboard.html';
        });
        // Sound Toggle Functionality
        const soundToggle = document.getElementById('soundToggle');

        // Initialize sound preference
        if (localStorage.getItem('soundEnabled') === 'false') {
          soundToggle.checked = false;
          document.getElementById('soundStatus').textContent = 'Disabled';
        }

        soundToggle.addEventListener('change', () => {
          const enabled = soundToggle.checked;
          toggleReminderSound(enabled);
          document.getElementById('soundStatus').textContent = enabled ? 'Enabled' : 'Disabled';

          // Play test sound when enabling
          if (enabled) reminderSound.play();
        });
    }
});

