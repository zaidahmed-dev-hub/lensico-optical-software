document.addEventListener('DOMContentLoaded', () => {
    // Set default dates
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), 0, 1); // Start of year
    
    document.getElementById('fromDate').value = firstDay.toISOString().split('T')[0];
    document.getElementById('toDate').value = today.toISOString().split('T')[0];
});

function performSearch() {
    const query = document.getElementById('searchInput').value;
    
    if(query === "") {
        alert("Please enter a name, phone, or invoice number.");
        return;
    }

    // Logic to fetch data from DB will go here
    // Currently showing dummy alert
    alert("Searching for: " + query);
    
    // Example: Populate table (Dummy logic)
    const tbody = document.getElementById('resultsBody');
    tbody.innerHTML = `
        <tr>
            <td colspan="7" class="no-data">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Searching database...</p>
            </td>
        </tr>
    `;
}