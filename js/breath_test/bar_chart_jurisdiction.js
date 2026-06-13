const drawJurisdictionBreathBar = (data) => {
    const container = d3.select("#jurisdiction-breath-bar");
    if (container.empty()) {
        console.warn("Jurisdiction breath bar container not found");
        return;
    }
    container.html(""); // Clear previous

    if (data.length === 0) return;

    // Rollup total conducted by jurisdiction
    const totals = d3.rollups(
        data,
        v => d3.sum(v, d => d.totalConducted || 0),
        d => d.jurisdiction
    ).map(([jurisdiction, total]) => ({ jurisdiction, total }))
     .sort((a, b) => d3.descending(a.total, b.total));

    // Setup chart dimensions based on container width or defaults
    const containerWidth = container.node().getBoundingClientRect().width || width;
    const currentInnerWidth = containerWidth - margin.left - margin.right;
    
    // Ensure min width
    const w = Math.max(currentInnerWidth, 400);

    const svg = container
        .append("svg")
        .attr("viewBox", `0 0 ${containerWidth} ${height}`)
        .attr("width", "100%")
        .attr("height", height);

    const chart = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Define Local Scales to avoid global collision
    const xScale = d3.scaleLinear()
        .domain([0, d3.max(totals, d => d.total)])
        .range([0, w])
        .nice();

    const yScale = d3.scaleBand()
        .domain(totals.map(d => d.jurisdiction))
        .range([0, innerHeight])
        .padding(0.2);

    // X Axis
    chart.append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale).ticks(5).tickFormat(d3.format(".2s")))
        .selectAll("text")
        .style("font-size", "12px");

    // Y Axis
    chart.append("g")
        .call(d3.axisLeft(yScale))
        .selectAll("text")
        .style("font-size", "12px");

    // Bars
    chart.selectAll(".bar")
        .data(totals)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", 0)
        .attr("y", d => yScale(d.jurisdiction))
        .attr("height", yScale.bandwidth())
        .attr("width", d => xScale(d.total))
        .attr("fill", "#004B87"); 

    // Labels
    chart.selectAll(".label")
        .data(totals)
        .enter()
        .append("text")
        .attr("class", "label")
        .attr("x", d => xScale(d.total) + 5)
        .attr("y", d => yScale(d.jurisdiction) + yScale.bandwidth() / 2 + 4)
        .text(d => d3.format(",")(d.total))
        .style("font-size", "11px")
        .attr("fill", "#333");
};