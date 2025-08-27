document.addEventListener('DOMContentLoaded', function() {
    // Load user data
    const user = JSON.parse(localStorage.getItem('wellnestUser'));
    if (user && document.querySelector('.welcome-banner h2')) {
        document.querySelector('.welcome-banner h2').textContent = `Good ${getTimeOfDay()}, ${user.name.split(' ')[0]}!`;
    }

    // Function to get time of day greeting
    function getTimeOfDay() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Morning';
        if (hour < 18) return 'Afternoon';
        return 'Evening';
    }

    // Initialize charts if Chart.js is loaded
    if (typeof Chart !== 'undefined') {
        initDashboardCharts();
    }
});

function initDashboardCharts() {
    // Health Trends Chart
    const healthCtx = document.getElementById('healthChart').getContext('2d');
    const healthChart = new Chart(healthCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
                {
                    label: 'Water (ml)',
                    data: [1500, 1800, 2000, 1700, 1900, 2100, 1600],
                    borderColor: '#2D9CDB',
                    backgroundColor: 'rgba(45, 156, 219, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Sleep (hours)',
                    data: [7, 6.5, 7.5, 6, 8, 9, 7],
                    borderColor: '#9B51E0',
                    backgroundColor: 'rgba(155, 81, 224, 0.1)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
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