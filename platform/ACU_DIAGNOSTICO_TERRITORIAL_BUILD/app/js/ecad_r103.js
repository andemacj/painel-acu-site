(() => {
  "use strict";

  const DATA = window.ACU_R103_ECAD_DATA;
  const THEME = "Renda e condições socioeconômicas";
  const LABELS = {
    cad: "Famílias cadastradas no CadÚnico",
    pbf: "Famílias beneficiárias do Bolsa Família",
    children: "Crianças de 0 a 5 anos cadastradas no CadÚnico"
  };
  const SOURCE_CATALOG = "https://www.gov.br/mds/pt-br/orgaos/SAGICAD/dados-e-ferramentas-informacionais/dados-e-ferramentas-do-cadastro-unico/";
  const number = new Intl.NumberFormat("pt-BR");
  const dateFormat = new Intl.DateTimeFormat("pt-BR", {month:"long", year:"numeric", timeZone:"UTC"});
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const entries = city => DATA.series.filter(series => series.cities[city]);
  const entry = (metricId, city) => entries(city).find(series => series.id === metricId);
  const isCount = value => Number.isSafeInteger(value) && value >= 0;
  const periodLabel = period => {
    const [year, month] = period.split("-");
    return dateFormat.format(new Date(Date.UTC(Number(year), Number(month) - 1)));
  };

  function sourceRecord(series) {
    const source = DATA.sources[series.source];
    return {
      source_id:series.source, institution:source.institution, title:source.title,
      source_title:source.title, official_url:source.url,
      government_level:source.level, source_role:"CANONICAL", reference_period:periodLabel(series.period),
      source_geography:source.geography, original_variables:series.original,
      numerator:series.label || LABELS[series.kind], denominator:"Não se aplica à contagem",
      formula_transformation:source.method, methodology:source.method, methodological_limitations:source.limits,
      publication_privacy_rule:"Tabulação pública agregada."
    };
  }

  function metric(series, city) {
    const data = series.cities[city];
    const area = data.area;
    const unit = series.kind === "children" ? "crianças" : "famílias";
    return {
      indicator_id:series.id, label:series.label || LABELS[series.kind], theme:THEME, subtheme:"Proteção social",
      unit, measure_type:"COUNT", definition:series.definition, universe:series.universe,
      period:periodLabel(series.period), source:DATA.sources[series.source].institution,
      source_id:series.source, source_ids:[series.source], lineage_id:series.source + ":" + city,
      original_variables:series.original, numerator:LABELS[series.kind], denominator:"Não se aplica à contagem",
      formula:DATA.sources[series.source].method, aggregation_rule:"Contagem publicada para o recorte indicado.",
      geographies:[...(area ? [area.level] : []), ...(isCount(data.total) ? ["MUNICIPALITY"] : []),
        ...(Object.keys(area?.program || {}).length ? ["AGENDA_CITY_TERRITORY","AGENDA_CITY_TERRITORY_COLLECTION"] : [])],
      semantic_direction:"NO_NORMATIVE_DIRECTION",
      public_map_geography_level:area?.level, public_map_visible:!!area, map_enabled:!!area,
      limitations:DATA.sources[series.source].limits
    };
  }

  function governance(metricId, city) {
    const series = entry(metricId, city);
    if (!series) return null;
    const area = series.cities[city].area;
    return {
      ...metric(series, city), menu_visible:true, recommended_geography:area?.level || "MUNICIPALITY",
      publication_mode:area ? "TERRITORIAL_CHOROPLETH" : "MUNICIPAL_CONTEXT_ONLY",
      allowed_map_scales:area ? [area.level] : [],
      program_territory_available:!!area?.program,
      coverage_by_scale:area ? {[area.level]:{
        available:Object.values(area.values).filter(isCount).length, total:area.units, message:area.coverage
      }} : {}
    };
  }

  function observation(series, geography, value, sourceGeography, method, status) {
    return {
      value:isCount(value) ? value : null, status, publication_status:status,
      ...(status === "SUPPRESSED" ? {reason_code:"SOURCE_SUPPRESSION"} : {}),
      numerator:isCount(value) ? value : null, denominator:null,
      unit:series.kind === "children" ? "crianças" : "famílias",
      period:periodLabel(series.period), period_id:series.period,
      universe:series.universe, source_id:series.source, source_ids:[series.source],
      effective_source_id:series.source, source_geography_id:sourceGeography,
      source_file:DATA.sources[series.source].title, effective_method:method,
      lineage_id:series.source + ":" + geography
    };
  }

  function apply(city, original, municipalContext) {
    const catalog = [...original.catalog];
    const sources = new Map(original.sources.map(source => [source.source_id, source]));
    const values = {...original.values};
    const geographies = new Map(original.geographies.map(geo => [geo.id,geo]));
    if (municipalContext) geographies.set(municipalContext.id, municipalContext);
    const municipality = municipalContext?.id || original.geographies.find(geo => geo.level === "MUNICIPALITY")?.id;
    for (const series of entries(city)) {
      const data = series.cities[city];
      const area = data.area;
      const add = (geography, value, sourceGeography, method, status="AVAILABLE") => {
        if (!geographies.has(geography)) throw new Error("Recorte do CadÚnico não encontrado: " + geography);
        values[geography] = {...values[geography], [series.id]:observation(series, geography, value, sourceGeography, method, status)};
      };
      catalog.push(metric(series, city));
      sources.set(series.source, sourceRecord(series));
      if (isCount(data.total)) add(municipality, data.total, data.ibge, "Total municipal publicado");
      if (!area) continue;
      for (const [geography, value] of Object.entries(area.values)) {
        if (geographies.get(geography)?.level !== area.level) throw new Error("Escala incompatível no CadÚnico: " + geography);
        add(geography, value, geography, "Contagem territorial publicada");
      }
      for (const [geography, status] of Object.entries(area.absences || {})) {
        add(geography, null, geography, status === "SUPPRESSED" ? "Publicado apenas em agrupamento de proteção" : "Sem observação própria na fonte", status);
      }
      for (const [geography, aliases] of Object.entries(area.program || {})) {
        const counts = aliases.map(id => area.values[id]);
        if (!counts.every(isCount)) throw new Error("Componentes sem contagem publicada: " + geography);
        const method = area.programMethod || (aliases.length === 1 ? "Correspondência com o distrito de residência publicado" : "Soma dos distritos que compõem o recorte ACU");
        add(geography, counts.reduce((a,b) => a+b,0), aliases.join(" + "), method);
      }
    }
    return {...original, catalog, sources:[...sources.values()], values};
  }

  function profile(metricId, city) {
    if (!entry(metricId, city)) return null;
    return {
      direction:"descriptive", family:"blue", palette:window.ACU_R75.palettes?.blue || ["#eff3ff","#bdd7e7","#6baed6","#3182bd","#08519c"],
      semantic_direction:"NO_NORMATIVE_DIRECTION", normative_use_allowed:false,
      palette_strategy:"SEQUENTIAL_BLUE", reason:"A cor representa o número de registros no recorte."
    };
  }

  function levels(city) {
    return [...new Set(entries(city).map(series => series.cities[city].area?.level).filter(Boolean))];
  }

  function districtSummary(city, metricId) {
    const series = entry(metricId, city);
    const data = series?.cities[city];
    const summary = data?.area?.summary;
    if (!summary) return "";
    return `<section class="ecad-summary" data-ecad-district-summary><h3>Recortes de São Paulo</h3><dl>
      <div><dt>Territórios ACU reunidos</dt><dd>${number.format(summary.acu)}</dd></div>
      <div><dt>Demais distritos</dt><dd>${number.format(summary.remaining)}</dd></div>
      <div><dt>Sem distrito atribuído</dt><dd>${number.format(summary.unlocated)}</dd></div>
      <div><dt>Total municipal</dt><dd>${number.format(data.total)}</dd></div>
    </dl><p>${esc(periodLabel(series.period))} · ${esc(DATA.sources[series.source].institution)}. O total municipal inclui os registros sem distrito.</p></section>`;
  }

  function contextHtml(city, cityName, geography, {embedded = false} = {}) {
    const series = entries(city);
    const municipal = kind => series.find(s => s.kind === kind && !s.cities[city].area && isCount(s.cities[city].total))
      || series.find(s => s.kind === kind && isCount(s.cities[city].total));
    const contexts = [municipal("cad"), municipal("pbf"), municipal("children")];
    const kinds = contexts[2] ? ["cad","pbf","children"] : ["cad","pbf"];
    const rows = kinds.map((kind, index) => {
      const item = contexts[index];
      return item
        ? `<div data-ecad-kind="${kind}"><dt>${esc(item.label || LABELS[kind])}</dt><dd><strong>${number.format(item.cities[city].total)}</strong><time datetime="${esc(item.period)}">${esc(periodLabel(item.period))}</time></dd></div>`
        : `<div data-ecad-kind="${kind}"><dt>${esc(LABELS[kind])}</dt><dd><strong>Sem dado verificado</strong></dd></div>`;
    }).join("");
    const sources = [...new Map(contexts.filter(Boolean).map(s => {
      const source = DATA.sources[s.source];
      return [s.source, {...source,url:s.cities[city].url || source.url}];
    })).values()];
    const links = (sources.length ? sources : [{url:SOURCE_CATALOG,title:"Ferramentas do CadÚnico · MDS"}])
      .map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join("");
    const locality = series.find(s => s.kind === "cad" && s.cities[city].area?.summary && geography?.level !== "MUNICIPALITY");
    const summary = locality?.cities[city].area.summary;
    const children = contexts[2];
    const childArea = children?.cities[city].area;
    const components = childArea?.program?.[geography?.id];
    const local = summary
      ? `<p>Em ${esc(periodLabel(locality.period))}, Brasilândia e Cidade Tiradentes reuniam <strong>${number.format(summary.acu)} famílias cadastradas</strong>, ${(100 * summary.acu / locality.cities[city].total).toLocaleString("pt-BR",{maximumFractionDigits:1})}% do total cadastrado na tabulação distrital da SMADS.</p>`
      : components ? `<p>Na RA da Pavuna, as contagens publicadas dos seis bairros somam <strong>${number.format(components.reduce((sum,id) => sum + childArea.values[id], 0))} crianças de 0 a 5 anos cadastradas</strong>, em ${esc(periodLabel(children.period))}. O IPP atribui o bairro pelo CEP da família.</p>` : "";
    const heading = embedded ? "h3" : "h2";
    const classes = embedded ? "r104-overview-group ecad-context" : "panel ecad-context";
    return `<section class="${classes}" data-ecad-context aria-label="Cadastro Único e Bolsa Família"><${heading}>Cadastro Único e Bolsa Família</${heading}><p>Contexto municipal · ${esc(cityName)}</p><dl>${rows}</dl>${local}<details><summary>Fontes e metodologia</summary><p>As contagens municipais se referem ao município inteiro. Cadastro e recebimento do benefício são medidas distintas, com o período indicado em cada valor.</p><ul>${links}</ul></details></section>`;
  }

  window.ACU_R103_ECAD = Object.freeze({apply, governance, profile, levels, districtSummary, contextHtml});
})();
