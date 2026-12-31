INSTALL spatial; LOAD spatial;
INSTALL httpfs; LOAD httpfs;
SET s3_region = 'us-west-2';

-- Verified Overture Maps December 2026 release (64-bit DOUBLE bbox columns)
-- Core Delhi Showcase Bounding Box (Connaught Place, India Gate, Old Delhi, South Delhi)
-- Expand to (76.95, 28.40, 77.52, 28.78) when generating full Noida + Gurugram NCR chunks.
COPY (
  SELECT
    id,
    subtype,
    class,
    COALESCE(height, num_floors * 3.2) AS est_height,
    num_floors,
    facade_color,
    facade_material,
    roof_shape,
    roof_color,
    ST_AsGeoJSON(geometry) AS geom_json
  FROM read_parquet(
    's3://overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building/*',
    hive_partitioning = 1
  )
  WHERE bbox.xmin BETWEEN 77.185 AND 77.265
    AND bbox.ymin BETWEEN 28.545 AND 28.665
) TO 'pipeline/raw_buildings.geojson' (FORMAT GDAL, DRIVER 'GeoJSON');

COPY (
  SELECT
    id,
    building_id,
    height,
    min_height,
    num_floors,
    roof_shape,
    ST_AsGeoJSON(geometry) AS geom_json
  FROM read_parquet(
    's3://overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building_part/*',
    hive_partitioning = 1
  )
  WHERE bbox.xmin BETWEEN 77.185 AND 77.265
    AND bbox.ymin BETWEEN 28.545 AND 28.665
) TO 'pipeline/raw_building_parts.geojson' (FORMAT GDAL, DRIVER 'GeoJSON');

COPY (
  SELECT
    id,
    class AS road_class,
    names.primary AS road_name,
    road_flags,
    ST_AsGeoJSON(geometry) AS geom_json
  FROM read_parquet(
    's3://overturemaps-us-west-2/release/2026-12-16.0/theme=transportation/type=segment/*',
    hive_partitioning = 1
  )
  WHERE subtype = 'road'
    AND bbox.xmin BETWEEN 77.185 AND 77.265
    AND bbox.ymin BETWEEN 28.545 AND 28.665
) TO 'pipeline/raw_roads.geojson' (FORMAT GDAL, DRIVER 'GeoJSON');
