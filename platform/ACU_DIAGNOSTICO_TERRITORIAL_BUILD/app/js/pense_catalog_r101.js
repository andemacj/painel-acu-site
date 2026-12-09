/* Add only missing city/indicator pairs; keep every R100 observation and its policy. */
(() => {
  'use strict';
  const D = ACU_R101_PENSE_CATALOG_DATA;
  const origins = {...ACU_R75_SURVEYS.cities, ...ACU_R81_CONTEXT_DATA.cities};
  for (const [city, additions] of Object.entries(D.city_additions)) {
    const dataset = origins[city];
    if (!dataset) throw Error('Cidade PeNSE sem configuração: ' + city);
    const existing = new Set(dataset.pense.map(r => r.indicator_id));
    if (additions.some(r => existing.has(r.indicator_id))) throw Error('A ampliação PeNSE substituiria uma observação existente.');
    dataset.pense = [...dataset.pense, ...additions];
    if (new Set(dataset.pense.map(r => r.indicator_id)).size !== D.indicator_ids.length) throw Error('Catálogo PeNSE incompleto: ' + city);
  }
})();
