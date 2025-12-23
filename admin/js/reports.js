// Admin Reports JavaScript
// Note: API_BASE_URL and getAuthHeaders are in config.js

document.addEventListener('DOMContentLoaded', async () => {
    console.log('Reports page loading...');
    
    const adminName = localStorage.getItem('adminName');
    if (adminName) {
        document.getElementById('adminName').textContent = adminName;
    }
    
    await loadReports();
});

// Load Reports Data
async function loadReports() {
    console.log('Loading reports...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/reports`, {
            headers: getAuthHeaders()
        });
        
        console.log('Reports response status:', response.status);
        
        const reports = await response.json();
        console.log('Reports data:', reports);
        
        if (response.ok) {
            displayReports(reports);
            console.log('Reports loaded successfully');
        } else {
            console.error('Failed to load reports:', reports);
        }
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

// Display Reports
function displayReports(reports) {
    // Overall Statistics
    document.getElementById('totalBookings').textContent = reports.totalBookings || 0;
    document.getElementById('completedBookings').textContent = reports.completedBookings || 0;
    document.getElementById('cancelledBookings').textContent = reports.cancelledBookings || 0;
    document.getElementById('totalRevenue').textContent = `₹${reports.totalRevenue || 0}`;
    
    // Service-wise Breakdown
    displayServiceBreakdown(reports.serviceBreakdown || []);
    
    // Peak Hours
    displayPeakHours(reports.peakHours || []);
    
    // Provider Utilization
    displayProviderUtilization(reports.providerUtilization || []);
}

// Display Service Breakdown
function displayServiceBreakdown(services) {
    console.log('Displaying service breakdown:', services.length);
    
    const tbody = document.getElementById('serviceBreakdownBody');
    tbody.innerHTML = '';
    
    if (services.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No data available</td></tr>';
        return;
    }
    
    services.forEach(service => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${service.serviceName}</td>
            <td>${service.totalBookings}</td>
            <td>${service.completedBookings}</td>
            <td>₹${service.revenue}</td>
        `;
        tbody.appendChild(row);
    });
}

// Display Peak Hours
function displayPeakHours(hours) {
    console.log('Displaying peak hours:', hours.length);
    
    const tbody = document.getElementById('peakHoursBody');
    tbody.innerHTML = '';
    
    if (hours.length === 0) {
        tbody.innerHTML = '<tr><td colspan="2" class="no-data">No data available</td></tr>';
        return;
    }
    
    hours.forEach(hour => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${hour.timeSlot}</td>
            <td>${hour.bookingCount}</td>
        `;
        tbody.appendChild(row);
    });
}

// Display Provider Utilization
function displayProviderUtilization(providers) {
    console.log('Displaying provider utilization:', providers.length);
    
    const tbody = document.getElementById('providerUtilizationBody');
    tbody.innerHTML = '';
    
    if (providers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No data available</td></tr>';
        return;
    }
    
    providers.forEach(provider => {
        const utilizationPercent = ((provider.bookedSlots / provider.availableSlots) * 100).toFixed(1);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${provider.providerName}</td>
            <td>${provider.totalBookings}</td>
            <td>${provider.bookedSlots}/${provider.availableSlots}</td>
            <td>
                <div class="utilization-bar">
                    <div class="utilization-fill" style="width: ${utilizationPercent}%"></div>
                </div>
                <span>${utilizationPercent}%</span>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Export Report
function exportReport() {
    // This would typically generate and download a CSV or PDF
    alert('Export functionality to be implemented with backend support');
}