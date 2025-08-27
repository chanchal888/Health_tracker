// Shared chart configurations and utilities

// Function to initialize all charts on a page
function initAllCharts() {
    if (typeof Chart === 'undefined') return;

    // Check which charts exist on the page and initialize them
    if (document.getElementById('healthChart')) {
        initDashboardCharts();
    }

    if (document.getElementById('adherenceChart')) {
        initMedicineCharts();
    }

    if (document.getElementById('healthTrendChart')) {
        initHealthCharts();
    }
}

// Dark mode support for charts
function getChartColors(darkMode = false) {
    return {
        textColor: darkMode ? '#FFFFFF' : '#333333',
        gridColor: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        tooltipBg: darkMode ? '#1E1E1E' : '#FFFFFF'
    };
}

// Update charts when dark mode changes
document.addEventListener('DOMContentLoaded', function() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            // Reinitialize all charts when dark mode changes
            initAllCharts();
        });
    }
});