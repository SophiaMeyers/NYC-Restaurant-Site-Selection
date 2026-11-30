document.addEventListener("DOMContentLoaded", function () {

const GEOJSON_URL = "data/geojson/nyc_neighborhoods_master.geojson";

const indicatorLabels = {
    restaurant_count: "Restaurant count",
    restaurants_per_sq_km: "Restaurants per sq. km",
    total_population: "Total population",
    population_density_sq_km: "Population density per sq. km",
    median_household_income_approx: "Median household income (approx.)",
    outdoor_business_count: "Outdoor dining businesses",
    bid_count: "Business improvement districts",
    commercial_share_nta_pct: "Commercial zoning share",
    manufacturing_share_nta_pct: "Manufacturing zoning share"
};

const numberFormat = new Intl.NumberFormat("en-US");

function formatValue(value, field) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) {
        return "Not available";
    }

    const numericValue = Number(value);

    if (field.includes("income")) {
        return "$" + numberFormat.format(Math.round(numericValue));
    }

    if (field.includes("pct")) {
        return numericValue.toFixed(1) + "%";
    }

    if (field.includes("sq_km")) {
        return numericValue.toFixed(1);
    }

    return numberFormat.format(Math.round(numericValue));
}

function getColor(value, min, max) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) {
        return "#d9d7d0";
    }

    if (max === min) {
        return "#d95d2a";
    }

    const fraction = (Number(value) - min) / (max - min);

    if (fraction < 0.2) return "#f8d9c9";
    if (fraction < 0.4) return "#f2b99c";
    if (fraction < 0.6) return "#e9956d";
    if (fraction < 0.8) return "#df7044";
    return "#bd461e";
}

const map = L.map("neighborhood-map", {
    scrollWheelZoom: true
});

map.setView([40.7128, -74.0060], 10);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

let neighborhoodLayer;
let allFeatures = [];
let selectedFeature = null;

const boroughFilter = document.getElementById("borough-filter");
const indicatorSelect = document.getElementById("indicator-select");
const profilePanel = document.getElementById("neighborhood-panel");

function getIndicatorRange(features, field) {
    const values = features
        .map(feature => Number(feature.properties[field]))
        .filter(value => Number.isFinite(value));

    if (!values.length) return [0, 1];

    return [Math.min(...values), Math.max(...values)];
}

function styleFeature(feature, range, field) {
    const value = feature.properties[field];

    return {
        fillColor: getColor(value, range[0], range[1]),
        weight: 0.8,
        opacity: 1,
        color: "#ffffff",
        fillOpacity: 0.78
    };
}

function highlightFeature(event) {
    const layer = event.target;

    layer.setStyle({
        weight: 2.5,
        color: "#292929",
        fillOpacity: 0.95
    });

    layer.bringToFront();
}

function resetHighlight(event) {
    neighborhoodLayer.resetStyle(event.target);
}

function showProfile(properties) {
    selectedFeature = properties;

    profilePanel.innerHTML = `
        <div class="section-label">Neighborhood profile</div>
        <h3>${properties.ntaname || "Neighborhood"}</h3>
        <p class="profile-borough">${properties.boroname || ""}</p>

        <div class="profile-section">
            <div class="section-label">Demographics</div>
            <div class="profile-stat">
                <span>Population</span>
                <strong>${formatValue(properties.total_population, "total_population")}</strong>
            </div>
            <div class="profile-stat">
                <span>Households</span>
                <strong>${formatValue(properties.total_households, "total_households")}</strong>
            </div>
            <div class="profile-stat">
                <span>Median household income*</span>
                <strong>${formatValue(properties.median_household_income_approx, "income")}</strong>
            </div>
            <div class="profile-stat">
                <span>Population density</span>
                <strong>${formatValue(properties.population_density_sq_km, "density_sq_km")}</strong>
            </div>
        </div>

        <div class="profile-section">
            <div class="section-label">Restaurant landscape</div>
            <div class="profile-stat">
                <span>Restaurants</span>
                <strong>${formatValue(properties.restaurant_count, "restaurant_count")}</strong>
            </div>
            <div class="profile-stat">
                <span>Restaurant density</span>
                <strong>${formatValue(properties.restaurants_per_sq_km, "restaurants_per_sq_km")}</strong>
            </div>
            <div class="profile-stat">
                <span>Outdoor dining businesses</span>
                <strong>${formatValue(properties.outdoor_business_count, "outdoor_business_count")}</strong>
            </div>
            <div class="profile-stat">
                <span>Business improvement districts</span>
                <strong>${formatValue(properties.bid_count, "bid_count")}</strong>
            </div>
        </div>

        <div class="profile-section">
            <div class="section-label">Land use context</div>
            <div class="profile-stat">
                <span>Commercial zoning share</span>
                <strong>${formatValue(properties.commercial_share_nta_pct, "pct")}</strong>
            </div>
            <div class="profile-stat">
                <span>Manufacturing zoning share</span>
                <strong>${formatValue(properties.manufacturing_share_nta_pct, "pct")}</strong>
            </div>
        </div>
    `;
}

function drawMap() {
    const borough = boroughFilter.value;
    const field = indicatorSelect.value;

    const filteredFeatures = allFeatures.filter(feature =>
        borough === "All" || feature.properties.boroname === borough
    );

    const range = getIndicatorRange(filteredFeatures, field);

    if (neighborhoodLayer) {
        map.removeLayer(neighborhoodLayer);
    }

    neighborhoodLayer = L.geoJSON(filteredFeatures, {
        style: feature => styleFeature(feature, range, field),

        onEachFeature: (feature, layer) => {
            const properties = feature.properties;
            const value = formatValue(properties[field], field);

            layer.bindTooltip(
                `<strong>${properties.ntaname}</strong><br>${indicatorLabels[field]}: ${value}`
            );

            layer.on({
                mouseover: highlightFeature,
                mouseout: resetHighlight,
                click: () => showProfile(properties)
            });
        }
    }).addTo(map);

    if (filteredFeatures.length) {
        map.fitBounds(neighborhoodLayer.getBounds(), {
            padding: [10, 10]
        });
    }

    if (selectedFeature && borough !== "All" &&
        selectedFeature.boroname !== borough) {
        selectedFeature = null;
        profilePanel.innerHTML = `
            <div class="panel-placeholder">
                <div class="section-label">Neighborhood profile</div>
                <h3>Select a neighborhood</h3>
                <p>Choose a neighborhood on the map to view its characteristics.</p>
            </div>
        `;
    }

    updateLegend(field, range);
}

function updateLegend(field, range) {
    const existing = document.getElementById("map-legend");
    if (existing) existing.remove();

    const legend = L.control({position: "bottomright"});

    legend.onAdd = function() {
        const div = L.DomUtil.create("div", "map-legend");

        div.innerHTML = `
            <strong>${indicatorLabels[field]}</strong>
            <div class="legend-gradient"></div>
            <div class="legend-values">
                <span>${formatValue(range[0], field)}</span>
                <span>${formatValue(range[1], field)}</span>
            </div>
            <div class="legend-missing">Gray = no data</div>
        `;

        return div;
    };

    legend.addTo(map);
    document.querySelector(".leaflet-control-container .leaflet-bottom.leaflet-right .leaflet-control:last-child").id = "map-legend";
}

boroughFilter.addEventListener("change", drawMap);
indicatorSelect.addEventListener("change", drawMap);

fetch(GEOJSON_URL)
    .then(response => {
        if (!response.ok) {
            throw new Error(`Unable to load neighborhood data: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        allFeatures = data.features;

        drawMap();

        console.log(`Loaded ${allFeatures.length} NYC neighborhoods.`);
    })
    .catch(error => {
        console.error(error);

        profilePanel.innerHTML = `
            <h3>Unable to load neighborhood data</h3>
            <p>Check that the GeoJSON file is included in the published website.</p>
            <p>${error.message}</p>
        `;
    });


});
