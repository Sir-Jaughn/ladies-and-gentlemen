# Map sources

The separately licensed political vector layer in period.mjs is an adaptation of [Historical Basemaps](https://github.com/aourednik/historical-basemaps), by André Ourednik and contributors. It is distributed under GPL version 3. See LICENSE.txt. The editable coordinates are expressed in a 1200 × 510 cylindrical grid. Longitude = x × 0.3 − 180 and latitude = 84 − y × 0.3.

The October 1932 play map uses the [1930 layer](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_1930.geojson) with [1938 outlines](https://github.com/aourednik/historical-basemaps/blob/master/geojson/world_1938.geojson) for Ireland, Britain and Saudi Arabia. It has approximate generalized boundaries, period name corrections and fictional branch routing. Some territories are grouped and disputed boundaries remain approximate. This is a campaign reference, unsuitable for determining sovereignty or exact borders.

Land, modern reference lines and city coordinates use [Natural Earth](https://www.naturalearthdata.com/) at 1:110m, public domain, with additional hand-placed offices. Modern labels aid searching. Branches, directors, events, transport links, equipment, prices and all supernatural material are original fiction.

The Antarctic coastline in `south.mjs` comes from the public-domain [Natural Earth 1:110m land polygons](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson). It uses the same projection as the original coast. The canvas now extends south to y = 580 at the pole. Zone classifications are part of the fictional setting. Island and regional markers are illustrative points with no surveyed boundaries.

## Relief, settlements and daylight

The geographic base in `relief.webp` combines Natural Earth’s [50m shaded relief with water](https://naturalearth.s3.amazonaws.com/50m_raster/HYP_50M_SR_W.zip) and [50m rivers and lake centerlines](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_rivers_lake_centerlines.geojson). The globe extends from 90° N to 90° S. The reader crops the top six degrees to align with the historical layer.

The 7,342 entries in `towns.mjs` come from [10m populated places, simplified attributes](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_populated_places_simple.geojson). Population rank approximates the relative brightness of settlements. These modern references do not describe actual energy use or historical populations. All three Natural Earth datasets are public domain.

For an optional offline rebuild, install Sharp in a development environment and run `node tools/prepare-atlas.cjs HYP_50M_SR_W.tif ne_50m_rivers_lake_centerlines.geojson ne_10m_populated_places_simple.geojson` from the repository root with paths to those three inputs. Both readers ship the processed files.

The sun position uses [NOAA’s approximate equations for solar position](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF). The clock reads UTC from the device. The map applies a gradual artistic twilight and uses no geolocation or live vehicle feeds. Crossings, flights, radio pulses and Antarctic reports are fictional.
