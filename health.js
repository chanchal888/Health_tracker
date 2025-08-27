document.addEventListener('DOMContentLoaded', function() {
    // Initialize health logs from localStorage
    let healthLogs = JSON.parse(localStorage.getItem('wellnestHealthLogs')) || [];

    // DOM Elements
    const addHealthLogBtn = document.getElementById('addHealthLogBtn');
    const addHealthLogModal = document.getElementById('addHealthLogModal');
    const logCategorySelect = document.getElementById('logCategory');
    const logUnit = document.getElementById('logUnit');
    const addHealthLogForm = document.getElementById('addHealthLogForm');
    const logCategoryFilter = document.getElementById('logCategoryFilter');
    const logDateFilter = document.getElementById('logDateFilter');
    const trendMetric = document.getElementById('trendMetric');
    const trendPeriod = document.getElementById('trendPeriod');

    // Chart variable
    let healthTrendChart;

    // Constants
    const CATEGORY_CONFIG = {
        water: { unit: 'ml', icon: 'fa-tint', target: 2000 },
        sleep: { unit: 'hours', icon: 'fa-bed', target: 8 },
        steps: { unit: 'steps', icon: 'fa-walking', target: 10000 },
        calories: { unit: 'kcal', icon: 'fa-fire', target: 2200 }
    };

    // Event Listeners
    function setupEventListeners() {
        // Add Health Log Button
        if (addHealthLogBtn && addHealthLogModal) {
            addHealthLogBtn.addEventListener('click', function() {
                addHealthLogModal.classList.add('active');
            });
        }

        // Category Change Handler
        if (logCategorySelect && logUnit) {
            logCategorySelect.addEventListener('change', function() {
                const category = this.value;
                logUnit.textContent = CATEGORY_CONFIG[category]?.unit || '';
            });
        }

        // Add Health Log Form
        if (addHealthLogForm) {
            addHealthLogForm.addEventListener('submit', handleAddHealthLog);
        }

        // Health Card Quick Actions - This replaces the original increment/decrement code
        document.querySelectorAll('.health-card-actions .btn-icon').forEach(btn => {
            btn.addEventListener('click', handleQuickAction);
        });

        // Filter Logs
        if (logCategoryFilter) {
            logCategoryFilter.addEventListener('change', updateLogList);
        }
        if (logDateFilter) {
            logDateFilter.addEventListener('change', updateLogList);
        }

        // Chart Filters
        if (trendMetric) {
            trendMetric.addEventListener('change', updateTrendChart);
        }
        if (trendPeriod) {
            trendPeriod.addEventListener('change', updateTrendChart);
        }
    }

    // Event Handlers
    function handleAddHealthLog(e) {
        e.preventDefault();

        const category = this.elements.logCategory.value;
        const value = parseFloat(this.elements.logValue.value);
        const time = this.elements.logTime.value;
        const notes = this.elements.logNotes.value;
        const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

        // Validate
        if (!category || isNaN(value)) {
            alert('Please fill in all required fields with valid values');
            return;
        }

        // Create new log entry
        const newLog = {
            id: Date.now(),
            category,
            value,
            unit: CATEGORY_CONFIG[category].unit,
            time,
            date,
            notes,
            createdAt: new Date().toISOString()
        };

        // Add to logs array and update UI
        healthLogs.push(newLog);
        saveAndUpdate();

        // Close modal and reset form
        this.closest('.modal').classList.remove('active');
        this.reset();
    }

    // This is the enhanced version of your original increment/decrement functionality
    function handleQuickAction() {
        const card = this.closest('.health-card');
        const category = Object.keys(CATEGORY_CONFIG).find(c => card.classList.contains(c));

        if (!category) return;

        const isIncrement = this.querySelector('i').classList.contains('fa-plus');
        const changeAmount = isIncrement ?
            (category === 'water' ? 250 :
             category === 'sleep' ? 0.5 :
             category === 'steps' ? 500 : 100) :
            (category === 'water' ? -250 :
             category === 'sleep' ? -0.5 :
             category === 'steps' ? -500 : -100);

        // Create a log entry for this change
        const newLog = {
            id: Date.now(),
            category,
            value: changeAmount,
            unit: CATEGORY_CONFIG[category].unit,
            time: new Date().toTimeString().substring(0, 5),
            date: new Date().toISOString().split('T')[0],
            notes: isIncrement ? 'Added via quick log' : 'Removed via quick log',
            createdAt: new Date().toISOString()
        };

        healthLogs.push(newLog);
        saveAndUpdate();
    }

    // Data Management
    function saveAndUpdate() {
        localStorage.setItem('wellnestHealthLogs', JSON.stringify(healthLogs));
        updateHealthCards();
        updateLogList();
        updateTrendChart();
    }

    // UI Updates
    function updateHealthCards() {
        const today = new Date().toISOString().split('T')[0];
        const todayLogs = healthLogs.filter(log => log.date === today);

        // Calculate totals for each category
        const totals = Object.keys(CATEGORY_CONFIG).reduce((acc, category) => {
            acc[category] = todayLogs
                .filter(log => log.category === category)
                .reduce((sum, log) => sum + log.value, 0);
            return acc;
        }, {});

        // Update each card
        document.querySelectorAll('.health-card').forEach(card => {
            const category = Object.keys(CATEGORY_CONFIG).find(c => card.classList.contains(c));
            if (!category) return;

            const currentValue = totals[category] || 0;
            const targetValue = CATEGORY_CONFIG[category].target;
            const percentage = Math.min((currentValue / targetValue) * 100, 100);

            const currentValueEl = card.querySelector('.current-value');
            const targetValueEl = card.querySelector('.target-value');
            const progressBar = card.querySelector('.progress-bar');

            currentValueEl.textContent =
                category === 'steps' || category === 'calories' ?
                Math.round(currentValue) :
                currentValue % 1 === 0 ? currentValue : currentValue.toFixed(1);

            targetValueEl.textContent =
                `/ ${targetValue}${category === 'steps' ? '' : category === 'calories' ? ' kcal' : category === 'water' ? 'ml' : 'h'}`;

            progressBar.style.width = `${percentage}%`;
        });
    }

    function updateLogList() {
        const categoryFilter = logCategoryFilter?.value || 'all';
        const dateFilter = logDateFilter?.value;

        let filteredLogs = [...healthLogs];

        // Apply filters
        if (categoryFilter !== 'all') {
            filteredLogs = filteredLogs.filter(log => log.category === categoryFilter);
        }

        if (dateFilter) {
            filteredLogs = filteredLogs.filter(log => log.date === dateFilter);
        }

        // Sort by date/time (newest first)
        filteredLogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        // Update UI
        const logList = document.querySelector('.health-log-list');
        if (!logList) return;

        logList.innerHTML = '';

        if (filteredLogs.length === 0) {
            logList.innerHTML = '<p class="no-logs">No logs found</p>';
            return;
        }

        filteredLogs.forEach(log => {
            const config = CATEGORY_CONFIG[log.category] || {};
            const logItem = document.createElement('div');
            logItem.className = `log-item ${log.category}`;
            logItem.innerHTML = `
                <div class="log-icon">
                    <i class="fas ${config.icon || 'fa-question'}"></i>
                </div>
                <div class="log-details">
                    <h3>${log.category.charAt(0).toUpperCase() + log.category.slice(1)}</h3>
                    <p>${log.notes || 'No notes'}</p>
                    <span class="log-time">${log.time} • ${new Date(log.date).toLocaleDateString()}</span>
                </div>
                <div class="log-value">
                    ${log.value > 0 ? '+' : ''}${log.value}${log.unit}
                </div>
            `;
            logList.appendChild(logItem);
        });
    }

    // Chart Functions
    function initHealthCharts() {
        const trendCtx = document.getElementById('healthTrendChart')?.getContext('2d');
        if (!trendCtx) return;

        healthTrendChart = new Chart(trendCtx, {
            type: 'line',
            data: getChartData(),
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function updateTrendChart() {
        if (!healthTrendChart) return;
        healthTrendChart.data = getChartData();
        healthTrendChart.update();
    }

    function getChartData() {
        const metric = trendMetric?.value || 'water';
        const period = trendPeriod?.value || 'week';

        // Calculate date range
        const endDate = new Date();
        let startDate = new Date();

        switch (period) {
            case 'week': startDate.setDate(endDate.getDate() - 7); break;
            case 'month': startDate.setDate(endDate.getDate() - 30); break;
            case '3months': startDate.setDate(endDate.getDate() - 90); break;
            default: startDate.setDate(endDate.getDate() - 7);
        }

        // Filter and group logs
        const filteredLogs = healthLogs.filter(log => {
            const logDate = new Date(log.date);
            return log.category === metric && logDate >= startDate && logDate <= endDate;
        });

        const dailyTotals = filteredLogs.reduce((acc, log) => {
            acc[log.date] = (acc[log.date] || 0) + log.value;
            return acc;
        }, {});

        const sortedDates = Object.keys(dailyTotals).sort();

        // Chart configuration
        const chartConfig = {
            water: { label: 'Water Intake (ml)', color: '#2D9CDB' },
            sleep: { label: 'Sleep (hours)', color: '#9B51E0' },
            steps: { label: 'Steps', color: '#27AE60' },
            calories: { label: 'Calories (kcal)', color: '#F2994A' }
        };

        const config = chartConfig[metric] || chartConfig.water;

        return {
            labels: sortedDates.length > 0
                ? sortedDates.map(date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
                : ['No data'],
            datasets: [{
                label: sortedDates.length > 0 ? config.label : 'No data available',
                data: sortedDates.length > 0 ? sortedDates.map(date => dailyTotals[date]) : [0],
                borderColor: sortedDates.length > 0 ? config.color : '#cccccc',
                backgroundColor: `${sortedDates.length > 0 ? config.color : '#cccccc'}20`,
                tension: 0.3,
                fill: true
            }]
        };
    }

    // Initialize
    setupEventListeners();
    updateHealthCards();
    updateLogList();

    if (typeof Chart !== 'undefined') {
        initHealthCharts();
    }
});