const drawBreathTrendLine = (data) => {
    const container = d3.select("#breath-trend-line");
    container.html("");

    if (data.length === 0) return;

    // Aggregate by year
    const totalsByYear = d3.rollups(
        data,
        v => d3.sum(v, d => d.positiveBreathCount || 0),
        d => d.year
    ).map(([year, total]) => ({ year, total }))
     .sort((a, b) => d3.ascending(a.year, b.year));

    if (totalsByYear.length < 2) {
        container.html("<p>Not enough data points over time to display a trend line.</p>");
        return;
    }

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

    const xScale = d3.scalePoint()
        .domain(totalsByYear.map(d => d.year))
        .range([0, w])
        .padding(0.5);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(totalsByYear, d => d.total)])
        .range([innerHeight, 0])
        .nice();

    // X Axis
    chart.append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(d3.axisBottom(xScale))
        .selectAll("text")
        .style("font-size", "12px");

    // Y Axis
    chart.append("g")
        .call(d3.axisLeft(yScale).ticks(6))
        .selectAll("text")
        .style("font-size", "12px");

    // Line generator
    const line = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.total))
        .curve(d3.curveMonotoneX);

    // Path
    chart.append("path")
        .datum(totalsByYear)
        .attr("fill", "none")
        .attr("stroke", "#D32F2F")
        .attr("stroke-width", 3)
        .attr("d", line);

    // Points
    chart.selectAll(".point")
        .data(totalsByYear)
        .enter()
        .append("circle")
        .attr("class", "point")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.total))
        .attr("r", 5)
        .attr("fill", "#D32F2F");

    // Labels
    chart.selectAll(".label")
        .data(totalsByYear)
        .enter()
        .append("text")
        .attr("class", "label")
        .attr("x", d => xScale(d.year))
        .attr("y", d => yScale(d.total) - 10)
        .attr("text-anchor", "middle")
        .text(d => d3.format(",")(d.total))
        .style("font-size", "11px");
};