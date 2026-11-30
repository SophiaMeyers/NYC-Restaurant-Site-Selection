
document.addEventListener("DOMContentLoaded", function () {

    const GEOJSON_URL = "data/geojson/nyc_neighborhoods_master.geojson";

    const selectA = document.getElementById("neighborhood-a");
    const selectB = document.getElementById("neighborhood-b");
    const results = document.getElementById("comparison-results");

    const categories = {
        "Demographics": [
            { field: "total_population", label: "Total population", format: "number" },
            { field: "total_households", label: "Total households", format: "number" },
            { field: "median_household_income_approx", label: "Approx. median household income", format: "currency" },
            { field: "population_density_sq_km", label: "Population density", format: "density" }
        ],
        "Restaurant Landscape": [
            { field: "restaurant_count", label: "Restaurant count", format: "number" },
            { field: "restaurants_per_sq_km", label: "Restaurants per sq. km", format: "decimal" },
            { field: "average_inspection_score", label: "Average inspection score", format: "decimal" },
            { field: "restaurants_with_scores", label: "Restaurants with inspection scores", format: "number" }
        ],
        "Outdoor Dining": [
            { field: "outdoor_business_count", label: "Licensed outdoor dining businesses", format: "number" }
        ],
        "Commercial Context": [
            { field: "bid_count", label: "Business Improvement Districts", format: "number" },
            { field: "commercial_share_nta_pct", label: "Commercial zoning share", format: "percent" },
            { field: "manufacturing_share_nta_pct", label: "Manufacturing zoning share", format: "percent" }
        ]
    };

    function formatValue(value, format) {
        if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) {
            return "Not available";
        }

        const number = Number(value);

        switch (format) {
            case "number":
                return Math.round(number).toLocaleString("en-US");
            case "currency":
                return "$" + Math.round(number).toLocaleString("en-US");
            case "density":
                return number.toLocaleString("en-US", { maximumFractionDigits: 1 }) + " people/km²";
            case "decimal":
                return number.toLocaleString("en-US", { maximumFractionDigits: 1 });
            case "percent":
                return number.toLocaleString("en-US", { maximumFractionDigits: 1 }) + "%";
            default:
                return number.toLocaleString("en-US");
        }
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[character];
        });
    }

    function populateDropdown(select, features) {
        const boroughs = {};

        features.forEach(function (feature) {
            const properties = feature.properties;
            const borough = properties.boroname || "Other";

            if (!boroughs[borough]) {
                boroughs[borough] = [];
            }

            boroughs[borough].push(properties);
        });

        Object.keys(boroughs).sort().forEach(function (borough) {
            const group = document.createElement("optgroup");
            group.label = borough;

            boroughs[borough]
                .sort((a, b) => a.ntaname.localeCompare(b.ntaname))
                .forEach(function (properties) {
                    const option = document.createElement("option");
                    option.value = properties.nta2020;
                    option.textContent = properties.ntaname;
                    group.appendChild(option);
                });

            select.appendChild(group);
        });
    }


    function renderComparisonCharts(a, b) {
        const chartMetrics = [
            { id: "chart-population", title: "Total Population", field: "total_population" },
            { id: "chart-restaurants", title: "Restaurant Count", field: "restaurant_count" },
            { id: "chart-density", title: "Restaurant Density", field: "restaurants_per_sq_km" },
            { id: "chart-outdoor", title: "Outdoor Dining Businesses", field: "outdoor_business_count" }
        ];

        chartMetrics.forEach(function (metric) {
            const values = [
                Number(a[metric.field]),
                Number(b[metric.field])
            ];

            const validValues = values.every(value => Number.isFinite(value));

            const chartElement = document.getElementById(metric.id);

            if (!chartElement) return;

            if (!validValues || typeof Plotly === "undefined") {
                chartElement.innerHTML = '<p>Chart data unavailable.</p>';
                return;
            }

            Plotly.newPlot(
                metric.id,
                [{
                    type: "bar",
                    x: [a.ntaname, b.ntaname],
                    y: values,
                    marker: {
                        color: ["#d95d2a", "#77736d"]
                    },
                    text: values.map(value => value.toLocaleString("en-US", {
                        maximumFractionDigits: 1
                    })),
                    textposition: "outside",
                    hovertemplate: "%{x}<br>%{y:,.1f}<extra></extra>"
                }],
                {
                    title: {
                        text: metric.title,
                        font: { size: 16, color: "#242424" },
                        x: 0.05,
                        xanchor: "left"
                    },
                    margin: { t: 55, r: 20, b: 65, l: 55 },
                    paper_bgcolor: "#ffffff",
                    plot_bgcolor: "#ffffff",
                    font: { color: "#454545" },
                    yaxis: {
                        rangemode: "tozero",
                        gridcolor: "#e7e4de",
                        zerolinecolor: "#c9c5bd"
                    },
                    xaxis: {
                        tickangle: -15
                    },
                    showlegend: false,
                    autosize: true
                },
                {
                    responsive: true,
                    displayModeBar: false
                }
            );
        });
    }

    function renderComparison(features) {
        const idA = selectA.value;
        const idB = selectB.value;

        if (!idA || !idB) {
            results.innerHTML = '<p class="comparison-placeholder">Select two neighborhoods to begin comparing them.</p>';
            return;
        }

        if (idA === idB) {
            results.innerHTML = '<p class="comparison-placeholder">Please select two different neighborhoods.</p>';
            return;
        }

        const featureA = features.find(f => f.properties.nta2020 === idA);
        const featureB = features.find(f => f.properties.nta2020 === idB);

        if (!featureA || !featureB) {
            results.innerHTML = '<p class="comparison-placeholder">Neighborhood data could not be found.</p>';
            return;
        }

        const a = featureA.properties;
        const b = featureB.properties;

        let html = `
            <div class="comparison-heading">
                <div>
                    <h3>${escapeHTML(a.ntaname)}</h3>
                    <p>${escapeHTML(a.boroname)}</p>
                </div>
                <div>
                    <h3>${escapeHTML(b.ntaname)}</h3>
                    <p>${escapeHTML(b.boroname)}</p>
                </div>
            </div>
            <table class="comparison-table">
                <thead>
                    <tr>
                        <th>Indicator</th>
                        <th>${escapeHTML(a.ntaname)}</th>
                        <th>${escapeHTML(b.ntaname)}</th>
                    </tr>
                </thead>
                <tbody>
        `;

        Object.entries(categories).forEach(function ([category, metrics]) {
            html += `<tr class="comparison-category"><th colspan="3">${category}</th></tr>`;

            metrics.forEach(function (metric) {
                html += `
                    <tr>
                        <td>${metric.label}</td>
                        <td>${formatValue(a[metric.field], metric.format)}</td>
                        <td>${formatValue(b[metric.field], metric.format)}</td>
                    </tr>
                `;
            });
        });

        html += `
                </tbody>
            </table>

            <h3 class="comparison-chart-heading">Visual Comparison</h3>
            <div class="comparison-chart-grid">
                <div id="chart-population" class="comparison-chart"></div>
                <div id="chart-restaurants" class="comparison-chart"></div>
                <div id="chart-density" class="comparison-chart"></div>
                <div id="chart-outdoor" class="comparison-chart"></div>
            </div>
            
        `;

        results.innerHTML = html;
        renderComparisonCharts(a, b);
    }

    fetch(GEOJSON_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not load neighborhood data.");
            }
            return response.json();
        })
        .then(data => {
            const features = data.features;

            populateDropdown(selectA, features);
            populateDropdown(selectB, features);

            selectA.addEventListener("change", () => renderComparison(features));
            selectB.addEventListener("change", () => renderComparison(features));
        })
        .catch(error => {
            console.error("Comparison page error:", error);
            results.innerHTML = '<p class="comparison-placeholder">Neighborhood data could not be loaded. Please refresh the page.</p>';
        });

});
