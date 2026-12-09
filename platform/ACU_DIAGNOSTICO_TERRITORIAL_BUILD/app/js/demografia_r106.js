(() => {
  "use strict";

  const {sources, observations} = window.ACU_R106_DEMOGRAFIA_DATA;

  function apply(city, data, municipalContext) {
    const additions = observations[city];
    if (!additions) return data;

    const values = {...data.values};
    const sourceRecords = new Map(data.sources.map(source => [source.source_id, source]));
    const geographies = new Map(data.geographies.map(geo => [geo.id, geo]));
    if (municipalContext) geographies.set(municipalContext.id, municipalContext);
    const catalog = new Map(data.catalog.map(metric => [metric.indicator_id, metric]));

    for (const {geoId, level, sourceGeoId, sourceId, counts} of additions) {
      const source = sources[sourceId];
      if (geographies.get(geoId)?.level !== level || source?.source_geography !== level) {
        throw new Error("Recorte incompatível para a demografia de " + geoId);
      }
      sourceRecords.set(sourceId, {source_id:sourceId, ...source});
      const cells = {...values[geoId]};
      for (const [id, value] of Object.entries(counts)) {
        if (Number.isFinite(cells[id]?.value)) continue;
        const metric = catalog.get(id);
        if (!metric || !Number.isSafeInteger(value) || value < 0) {
          throw new Error("Contagem demográfica inválida: " + id + " · " + geoId);
        }
        cells[id] = {
          value, status:"AVAILABLE", publication_status:"AVAILABLE",
          numerator:value, denominator:null, unit:"pessoas", period:"2022", period_id:"2022",
          universe:metric.universe||"População residente", source_id:sourceId, source_ids:[sourceId], effective_source_id:sourceId,
          source_geography_id:sourceGeoId, effective_method:source.methodology,
          lineage_id:`${sourceId}:${sourceGeoId}:${id}`
        };
      }
      values[geoId] = cells;
    }
    return {...data, sources:[...sourceRecords.values()], values};
  }

  window.ACU_R106_DEMOGRAFIA = Object.freeze({apply});
})();
