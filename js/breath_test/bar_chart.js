const drawPercentBreathBar = (data) => {
    const container = d3.select("#percent-breath-bar");
    container.html(""); // Clear previous

    if (data.length === 0) return;

    // Calculate percentage by jurisdiction (sum of positive / sum of total)
    const aggregated = d3.rollups(
        data,
        v => {
            const totalCond = d3.sum(v, d => d.totalConducted || 0);
            const totalPos = d3.sum(v, d => d.positiveBreathCount || 0);
            return totalCond > 0 ? (totalPos / totalCond) * 100 : 0;
        },
        d => d.jurisdiction
    ).map(([jurisdiction, percent]) => ({ jurisdiction, percent }))
     .sort((a, b) => d3.descending(a.percent, b.percent));

    // Setup chart dimensions based on container width or defaults
    const containerWidth = container.node().getBoundingClientRect().width || width;
    const currentInnerWidth = containerWidth - margin.left - margin.right;
    const w = Math.max(currentInnerWidth, 400);

    const svg = container
        .append("svg")
        .attr("viewBox", `0 0 ${containerWidth} ${height}`)
        .attr("width", "100%")
        .attr("height", height);

    const chart = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Define Local Scales
    const xScale = d3.scaleLinear()
        .domain([0, d3.max(aggregated, d => d.percent)])
        .range([0, w])
        .nice();

    const yScale = d3.scaleBand()
        .domain(aggregated.map(d => d.jurisdiction))
        .range([0, innerHeight])
        .padding(0.2);

    // X Axis
    chart.append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale).ticks(5).tickFormat(d => d + "%"))
        .selectAll("text")
        .style("font-size", "12px");

    // Y Axis
    chart.append("g")
        .call(d3.axisLeft(yScale))
        .selectAll("text")
        .style("font-size", "12px");

    // Bars
    chart.selectAll(".bar")
        .data(aggregated)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", 0)
        .attr("y", d => yScale(d.jurisdiction))
        .attr("height", yScale.bandwidth())
        .attr("width", d => xScale(d.percent))
        .attr("fill", "#FF8C00"); 

    // Labels
    chart.selectAll(".label")
        .data(aggregated)
        .enter()
        .append("text")
        .attr("class", "label")
        .attr("x", d => xScale(d.percent) + 5)
        .attr("y", d => yScale(d.jurisdiction) + yScale.bandwidth() / 2 + 4)
        .text(d => d.percent.toFixed(2) + "%")
        .style("font-size", "11px")
        .attr("fill", "#333");
};