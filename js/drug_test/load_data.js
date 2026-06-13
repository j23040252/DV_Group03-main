// Load drug data and handle dashboard rendering
d3.csv("./data/drug_data.csv", d => ({
    year: +d.YEAR,                                        // Convert YEAR to a number
    jurisdiction: d.JURISDICTION,                         // Keep JURISDICTION as a string
    totalConducted: +d.Total_Conducted,                   // Convert Total_Conducted to a number
    positiveDrugCount: +d.Positive_Drug_Count,            // Convert Positive_Drug_Count to a number
    percentPositive: +d["% positive drug test results"]   // Convert percentage to a number using bracket notation
})).then(data => {
    console.log(data);

    const renderCharts = filters => {
        // Filter based on Year and Jurisdiction selection
        const filtered = data.filter(d => {
            return (filters.year === 'All' || filters.year === 'all' || +filters.year === d.year)
                && (filters.jurisdiction === 'All' || filters.jurisdiction === 'all' || filters.jurisdiction === d.jurisdiction);
        });

        // Create benchmark historical data (ignores year selection)
        const comparisonData = data.filter(d => {
            return (filters.jurisdiction === 'All' || filters.jurisdiction === 'all' || filters.jurisdiction === d.jurisdiction);
        });

        // Direct drug test chart rendering function calls
        drawKPIs(filtered, comparisonData);
        drawTotalDrugBar(filtered);
        drawPositiveDrugLine(filtered);
        drawDrugTrendLine(filtered);
    };

    // Initial render
    renderCharts({ year: 'All', jurisdiction: 'All' });

    // Wire filters directly
    initFilters(data, filters => {
        renderCharts(filters);
    });
    
}).catch(error => {
    console.error("Error loading the CSV file:", error);
});