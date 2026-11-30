# NYC Restaurant Site Selection

**A neighborhood-level decision-support tool for exploring restaurant location opportunities across New York City.**

[Open the interactive website](https://sophiameyers.github.io/NYC-Restaurant-Site-Selection/)

## Project Overview

Choosing a location for a restaurant involves more than identifying a busy street or a neighborhood with relatively few competitors. Population characteristics, existing restaurant activity, outdoor dining, commercial land use, and neighborhood business organizations can all provide useful context.

This project combines demographic, restaurant, outdoor dining, business improvement district (BID), and zoning data to create an interactive tool for exploring and comparing New York City neighborhoods.

The goal is to help prospective restaurant owners investigate neighborhood characteristics in relation to different restaurant concepts. Rather than predicting business success or assigning a single suitability score, the tool presents indicators that users can interpret according to their own priorities.

## Research Questions

- How do New York City neighborhoods differ in their demographic and economic characteristics?
- How is existing restaurant activity distributed across neighborhoods?
- How do outdoor dining activity, business improvement districts, and zoning context vary geographically?
- How can these indicators help users compare neighborhoods when considering different restaurant concepts?

## Interactive Website

The website includes four main sections:

- **Home:** Introduces the project and its purpose.
- **Explore:** Displays an interactive map of NYC neighborhoods. Users can filter by borough, select different indicators, and click neighborhoods to inspect their profiles.
- **Compare:** Allows users to select two neighborhoods and compare demographic, restaurant, outdoor dining, and commercial-context indicators through tables and charts.
- **Methodology:** Documents the data sources, analytical procedures, indicator definitions, and limitations.

## Data Sources

The analysis integrates several sources of publicly available data:

1. **U.S. Census Bureau – American Community Survey (ACS):** Demographic and socioeconomic indicators, including population, households, median household income, rent, and age.
2. **NYC restaurant inspection data:** Restaurant inspection records, scores, grades, and cuisine information.
3. **NYC outdoor dining data:** Sidewalk and roadway dining license records.
4. **NYC Business Improvement District data:** BID boundaries used to examine neighborhood-level BID presence and coverage.
5. **NYC Department of City Planning zoning data:** Zoning districts summarized into broad land-use context categories.
6. **NYC neighborhood boundaries:** Neighborhood Tabulation Areas (NTAs), used as the common geographic unit for the analysis.

## Methodology

The project uses Python and geospatial analysis to combine datasets that were originally collected at different geographic scales and in different formats.

The workflow includes:

1. Collecting and organizing data from public datasets and the Census API.
2. Cleaning records, standardizing geographic identifiers, and preparing datasets for analysis.
3. Processing spatial data using GeoPandas and other Python geospatial libraries.
4. Joining and intersecting datasets with NYC Neighborhood Tabulation Area boundaries.
5. Calculating neighborhood-level demographic, restaurant, outdoor dining, BID, and zoning indicators.
6. Exporting the integrated neighborhood dataset as GeoJSON for use in the interactive website.
7. Building interactive maps and neighborhood comparisons using Leaflet and Plotly within a Quarto website.

## Technology

- Python
- pandas and NumPy
- GeoPandas and Shapely
- Jupyter Notebook
- Quarto
- JavaScript
- Leaflet
- Plotly
- GitHub Pages

## Repository Structure

```text
NYC-Restaurant-Site-Selection/
├── assets/
│   ├── css/
│   └── js/
├── data/
│   ├── raw/
│   ├── processed/
│   └── geojson/
├── docs/
├── notebooks/
├── _quarto.yml
├── index.qmd
├── explore.qmd
├── compare.qmd
├── methodology.qmd
└── README.md
```

The `docs/` directory contains the rendered website published through GitHub Pages. The notebooks and data directories contain the project workflow and supporting datasets.

## Limitations

The indicators provide neighborhood-level context and should not be interpreted as a definitive measure of restaurant site suitability.

- Neighborhood-level demographic estimates are approximate because ACS census tract data were aggregated to NTA boundaries.
- Restaurant inspection records do not represent customer satisfaction or overall restaurant quality. Inspection scores reflect violations, and data coverage varies across neighborhoods.
- Outdoor dining licenses indicate licensed locations, not necessarily currently operating outdoor dining spaces.
- BID presence and zoning categories provide additional context but do not establish property-level feasibility.
- Neighborhood-level zoning summaries are not legal determinations of whether a specific property can be used for a restaurant.
- The analysis does not account for all factors affecting restaurant success, such as commercial rent, property availability, foot traffic, lease terms, or operating costs.

## Intended Use

This tool is intended for exploratory analysis and preliminary neighborhood comparison. It helps users identify patterns, examine trade-offs, and investigate areas for further research. It does not replace property-level due diligence, zoning review, or market research.

## Author

Sophia Meyers  
M.S. Urban Spatial Analytics  
University of Pennsylvania, Weitzman School of Design
