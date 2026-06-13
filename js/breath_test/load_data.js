// Load breath test data and handle dashboard rendering
d3.csv("./data/breath_data.csv", d => ({
    year: +d.YEAR,                                          
    jurisdiction: d.JURISDICTION,                           
    totalConducted: +d.Total_Conducted,                     
    positiveBreathCount: +d.Positive_Breath_Count,          
    percentPositive: +d["% positive breath test results"],
    fines: +d["Sum(FINES)"],
    arrests: +d["Sum(ARRESTS)"],
    charges: +d["Sum(CHARGES)"]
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

        drawKPIs(filtered, comparisonData);
        drawJurisdictionBreathBar(filtered);
        drawBreathTrendLine(filtered);
        drawPercentBreathBar(filtered);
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