//document.addEventListener('DOMContentLoaded', function() {
//    // Add Medicine Button
//    const addMedicineBtn = document.getElementById('addMedicineBtn');
//    const addMedicineModal = document.getElementById('addMedicineModal');
//
//    if (addMedicineBtn && addMedicineModal) {
//        addMedicineBtn.addEventListener('click', function() {
//            addMedicineModal.classList.add('active');
//        });
//    }
//
//    // Schedule Options Toggle
//    const scheduleOptions = document.querySelectorAll('input[name="schedule"]');
//    const customTimesField = document.querySelector('.custom-times');
//
//    scheduleOptions.forEach(option => {
//        option.addEventListener('change', function() {
//            if (this.value === 'custom' && this.checked) {
//                customTimesField.classList.remove('hidden');
//            } else {
//                customTimesField.classList.add('hidden');
//            }
//        });
//    });
//
//    // Add Medicine Form
//    const addMedicineForm = document.getElementById('addMedicineForm');
//    if (addMedicineForm) {
//        addMedicineForm.addEventListener('submit', function(e) {
//            e.preventDefault();
//
//            const name = this.elements.medicineName.value;
//            const dosage = this.elements.medicineDosage.value;
//            const form = this.elements.medicineForm.value;
//            const notes = this.elements.medicineNotes.value;
//
//            // Get schedule
//            let schedule = [];
//            document.querySelectorAll('input[name="schedule"]:checked').forEach(option => {
//                if (option.value !== 'custom') {
//                    schedule.push(option.value);
//                }
//            });
//
//            // Get custom times if enabled
//            const customTimes = this.elements.customTimes.value;
//            if (customTimes && document.querySelector('input[name="schedule"][value="custom"]:checked')) {
//                schedule = customTimes.split(',').map(time => time.trim());
//            }
//
//            // Validate
//            if (!name || !dosage || schedule.length === 0) {
//                alert('Please fill in all required fields');
//                return;
//            }
//
//            // In a real app, you would save this to your database
//            // For demo, we'll just show an alert
//            alert(`Medicine "${name}" added successfully!`);
//
//            // Close modal
//            this.closest('.modal').classList.remove('active');
//
//            // Reset form
//            this.reset();
//            customTimesField.classList.add('hidden');
//        });
//    }
//
//    // Initialize charts if Chart.js is loaded
//    if (typeof Chart !== 'undefined') {
//        initMedicineCharts();
//    }
//});
//
//function initMedicineCharts() {
//    // Adherence Chart
//    const adherenceCtx = document.getElementById('adherenceChart').getContext('2d');
//    const adherenceChart = new Chart(adherenceCtx, {
//        type: 'bar',
//        data: {
//            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
//            datasets: [{
//                label: 'Adherence Rate',
//                data: [85, 92, 88, 95],
//                backgroundColor: '#2D9CDB',
//                borderRadius: 4
//            }]
//        },
//        options: {
//            responsive: true,
//            scales: {
//                y: {
//                    beginAtZero: true,
//                    max: 100,
//                    ticks: {
//                        callback: function(value) {
//                            return value + '%';
//                        }
//                    }
//                }
//            },
//            plugins: {
//                tooltip: {
//                    callbacks: {
//                        label: function(context) {
//                            return context.parsed.y + '%';
//                        }
//                    }
//                }
//            }
//        }
//    });
//}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize medicine data
    let medicines = JSON.parse(localStorage.getItem('wellnestMedicines')) || [];

    // DOM elements
    const addMedicineBtn = document.getElementById('addMedicineBtn');
    const addMedicineModal = document.getElementById('addMedicineModal');
    const addMedicineForm = document.getElementById('addMedicineForm');
    const confirmDeleteModal = document.getElementById('confirmDeleteModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const scheduleOptions = document.querySelectorAll('input[name="schedule"]');
    const customTimesField = document.querySelector('.custom-times');

    // Variables for tracking deletion
    let medicineToDelete = null;

    // Initialize the page
    renderMedicines();

    // Event listeners
    addMedicineBtn.addEventListener('click', openAddMedicineModal);
    addMedicineForm.addEventListener('submit', handleAddMedicine);
    confirmDeleteBtn.addEventListener('click', confirmDeleteMedicine);

    // Schedule options toggle
    scheduleOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.value === 'custom' && this.checked) {
                customTimesField.classList.remove('hidden');
            } else {
                customTimesField.classList.add('hidden');
            }
        });
    });

    // Close modal buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.classList.remove('active');
        });
    });

    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    // Tab functionality
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');

            // Remove active class from all buttons and content
            document.querySelectorAll('.tab-btn').forEach(tb => {
                tb.classList.remove('active');
            });

            document.querySelectorAll('.tab-content').forEach(tc => {
                tc.classList.remove('active');
            });

            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            document.getElementById(tabId + '-tab').classList.add('active');
        });
    });

    // Functions
    function openAddMedicineModal() {
        addMedicineForm.reset();
        customTimesField.classList.add('hidden');
        addMedicineModal.classList.add('active');
    }

    function handleAddMedicine(e) {
        e.preventDefault();

        // Get form data
        const formData = {
            id: Date.now().toString(),
            name: this.elements.medicineName.value.trim(),
            dosage: this.elements.medicineDosage.value.trim(),
            form: this.elements.medicineForm.value,
            notes: this.elements.medicineNotes.value.trim(),
            schedule: [],
            createdAt: new Date().toISOString(),
            isActive: true
        };

        // Get schedule
        const customChecked = document.querySelector('input[name="schedule"][value="custom"]:checked');

        if (customChecked) {
            const customTimes = this.elements.customTimes.value;
            if (customTimes) {
                formData.schedule = customTimes.split(',').map(time => time.trim());
            }
        } else {
            document.querySelectorAll('input[name="schedule"]:checked:not([value="custom"])').forEach(option => {
                formData.schedule.push(option.value);
            });
        }

        // Validate
        if (!formData.name || !formData.dosage || !formData.form || formData.schedule.length === 0) {
            alert('Please fill in all required fields');
            return;
        }

        // Add to medicines array
        medicines.push(formData);

        // Save to localStorage
        localStorage.setItem('wellnestMedicines', JSON.stringify(medicines));

        // Update UI
        renderMedicines();

        // Close modal and show success
        addMedicineModal.classList.remove('active');
        showSuccessMessage(`${formData.name} added successfully!`);
    }

    function renderMedicines() {
        // Today's tab
        renderTodayMedicines();

        // All medications tab
        renderAllMedicines();

        // History tab
        renderHistory();
    }

    function renderTodayMedicines() {
        const todayTab = document.getElementById('today-tab');
        if (!todayTab) return;

        // Clear existing content
        todayTab.innerHTML = '';

        // Group medicines by time segment
        const morningMeds = [];
        const afternoonMeds = [];
        const eveningMeds = [];

        medicines.filter(med => med.isActive).forEach(medicine => {
            medicine.schedule.forEach(time => {
                if (time === 'morning') morningMeds.push(medicine);
                else if (time === 'afternoon') afternoonMeds.push(medicine);
                else if (time === 'evening') eveningMeds.push(medicine);
                // Custom times would be handled differently in a real app
            });
        });

        // Render time segments
        if (morningMeds.length > 0) {
            renderTimeSegment('Morning', morningMeds, todayTab);
        }

        if (afternoonMeds.length > 0) {
            renderTimeSegment('Afternoon', afternoonMeds, todayTab);
        }

        if (eveningMeds.length > 0) {
            renderTimeSegment('Evening', eveningMeds, todayTab);
        }

        if (morningMeds.length === 0 && afternoonMeds.length === 0 && eveningMeds.length === 0) {
            todayTab.innerHTML = '<p class="no-medications">No medications scheduled for today</p>';
        }
    }

    function renderTimeSegment(time, medications, container) {
        const segment = document.createElement('div');
        segment.className = `time-segment ${time.toLowerCase()}`;

        const heading = document.createElement('h2');
        heading.textContent = time;
        segment.appendChild(heading);

        const list = document.createElement('div');
        list.className = 'medication-list';

        medications.forEach(med => {
            const item = document.createElement('div');
            item.className = 'medication-item';

            item.innerHTML = `
                <div class="medication-info">
                    <h3>${med.name}</h3>
                    <p>${med.dosage} • ${formatForm(med.form)}</p>
                    <div class="medication-meta">
                        ${med.schedule.map(s => `<span>${formatSchedule(s)}</span>`).join('')}
                    </div>
                    <span class="status-badge active">Active</span>
                </div>
                <div class="medication-actions">
                    <button class="btn btn-icon edit-medicine" data-id="${med.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-icon delete-medicine" data-id="${med.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;

            list.appendChild(item);
        });

        segment.appendChild(list);
        container.appendChild(segment);

        // Add event listeners to action buttons
        segment.querySelectorAll('.edit-medicine').forEach(btn => {
            btn.addEventListener('click', function() {
                // Edit functionality would go here
                alert('Edit functionality would be implemented here');
            });
        });

        segment.querySelectorAll('.delete-medicine').forEach(btn => {
            btn.addEventListener('click', function() {
                medicineToDelete = this.getAttribute('data-id');
                confirmDeleteModal.classList.add('active');
            });
        });
    }

    function renderAllMedicines() {
        const allTab = document.getElementById('all-tab');
        if (!allTab) return;

        allTab.innerHTML = '';

        if (medicines.length === 0) {
            allTab.innerHTML = '<p class="no-medications">No medications added yet</p>';
            return;
        }

        const list = document.createElement('div');
        list.className = 'medication-list';

        medicines.forEach(med => {
            const item = document.createElement('div');
            item.className = 'medication-item';

            item.innerHTML = `
                <div class="medication-info">
                    <h3>${med.name}</h3>
                    <p>${med.dosage} • ${formatForm(med.form)}</p>
                    <div class="medication-meta">
                        ${med.schedule.map(s => `<span>${formatSchedule(s)}</span>`).join('')}
                    </div>
                    <span class="status-badge ${med.isActive ? 'active' : 'completed'}">
                        ${med.isActive ? 'Active' : 'Inactive'}
                    </span>
                </div>
                <div class="medication-actions">
                    <button class="btn btn-icon edit-medicine" data-id="${med.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-icon delete-medicine" data-id="${med.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;

            list.appendChild(item);
        });

        allTab.appendChild(list);

        // Add event listeners to action buttons
        allTab.querySelectorAll('.edit-medicine').forEach(btn => {
            btn.addEventListener('click', function() {
                // Edit functionality would go here
                alert('Edit functionality would be implemented here');
            });
        });

        allTab.querySelectorAll('.delete-medicine').forEach(btn => {
            btn.addEventListener('click', function() {
                medicineToDelete = this.getAttribute('data-id');
                confirmDeleteModal.classList.add('active');
            });
        });
    }

    function renderHistory() {
        // History tab implementation would go here
        document.getElementById('history-tab').innerHTML = `
            <div class="history-stats">
                <div class="stat-card">
                    <h3>Adherence Rate</h3>
                    <p class="stat-value">${calculateAdherence()}%</p>
                </div>
                <div class="stat-card">
                    <h3>Total Doses</h3>
                    <p class="stat-value">${medicines.length}</p>
                </div>
                <div class="stat-card">
                    <h3>Active Medications</h3>
                    <p class="stat-value">${medicines.filter(m => m.isActive).length}</p>
                </div>
            </div>
            <div class="history-chart">
                <canvas id="adherenceChart"></canvas>
            </div>
        `;

        // Initialize chart if Chart.js is available
        if (typeof Chart !== 'undefined') {
            initAdherenceChart();
        }
    }

    function confirmDeleteMedicine() {
        if (!medicineToDelete) return;

        // Remove medicine from array
        medicines = medicines.filter(med => med.id !== medicineToDelete);

        // Save to localStorage
        localStorage.setItem('wellnestMedicines', JSON.stringify(medicines));

        // Update UI
        renderMedicines();

        // Close modal and show success
        confirmDeleteModal.classList.remove('active');
        showSuccessMessage('Medicine deleted successfully!');

        // Reset deletion tracking
        medicineToDelete = null;
    }

    function calculateAdherence() {
        if (medicines.length === 0) return 0;

        // This is a simplified calculation
        // In a real app, you would track actual doses taken
        const activeMeds = medicines.filter(m => m.isActive).length;
        return Math.round((activeMeds / medicines.length) * 100);
    }

    function formatForm(form) {
        const forms = {
            'tablet': 'Tablet',
            'capsule': 'Capsule',
            'liquid': 'Liquid',
            'injection': 'Injection',
            'other': 'Other'
        };
        return forms[form] || form;
    }

    function formatSchedule(schedule) {
        const schedules = {
            'morning': 'Morning',
            'afternoon': 'Afternoon',
            'evening': 'Evening'
        };
        return schedules[schedule] || schedule;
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

    function initAdherenceChart() {
        const ctx = document.getElementById('adherenceChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Last Week', 'Last Month', 'Last 3 Months'],
                datasets: [{
                    label: 'Adherence Rate',
                    data: [85, 78, 82],
                    backgroundColor: '#2D9CDB',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.parsed.y + '%';
                            }
                        }
                    }
                }
            }
        });
    }
});