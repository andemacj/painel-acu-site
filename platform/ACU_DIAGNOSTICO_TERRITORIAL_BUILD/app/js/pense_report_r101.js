/* Full PeNSE report catalogue, backed exclusively by the existing evidence pack. */
(() => {
  'use strict';
  const scopes = ['capital', 'state', 'region', 'brazil'];
  const scopeOf = e => ({CAPITAL:'capital', MUNICIPALITY:'capital', UF:'state', STATE:'state', REGION:'region', BRAZIL:'brazil', COUNTRY:'brazil', PAIS:'brazil'}[String(e.effective_geography.unit_type).toUpperCase()]);
  const E = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const n = x => x.toLocaleString('pt-BR', {maximumFractionDigits:1});
  const available = e => !!(e?.publication_eligible && e.analysis_eligibility === 'eligible' && Number.isFinite(e.value));

  function build(pack) {
    const dictionary = pack.indicator_dictionary.filter(d => d.indicator_family === 'pense').sort((a,b) => (a.theme || '').localeCompare(b.theme || '', 'pt-BR') || a.label.localeCompare(b.label, 'pt-BR'));
    const rows = dictionary.map(d => {
      const evidence = pack.evidence_pack.filter(e => e.indicator_id === d.indicator_id);
      const periods = [...new Set(evidence.map(e => e.reference_period))].sort((a,b) => a.localeCompare(b, 'pt-BR', {numeric:true}));
      const period = periods.at(-1) || null;
      const current = evidence.filter(e => e.reference_period === period);
      const cells = Object.fromEntries(scopes.map(scope => {
        const e = current.find(e => scopeOf(e) === scope);
        return [scope, e ? {availability_evidence_id:e.evidence_id, evidence_id:available(e) ? e.evidence_id : null, availability_status:e.availability_status, analysis_eligibility:e.analysis_eligibility} : {availability_evidence_id:null, evidence_id:null, availability_status:'not_provided', analysis_eligibility:'not_assessed'}];
      }));
      return {indicator_id:d.indicator_id, label:d.label, theme:d.theme || 'Outros temas da PeNSE', reference_period:period, reference_population:d.reference_population, eligibility_conditions:d.eligibility_conditions, cells, evidence_ids:scopes.map(s => cells[s].evidence_id).filter(Boolean)};
    });
    return {title:'PeNSE · todos os indicadores do acervo', scope:'Todos os indicadores PeNSE já incorporados ao painel; sem nova coleta ou extrapolação territorial.', city_id:pack.analysis_context.city_id, focal_geography_id:pack.analysis_context.focal_geography.geography_id, indicator_ids:rows.map(r => r.indicator_id), rows};
  }

  function validate(pack, section) {
    const expected = build(pack);
    if (JSON.stringify(section) !== JSON.stringify(expected)) throw Error('A seção PeNSE está incompleta ou diverge da seleção, da fonte ou da disponibilidade.');
    return true;
  }

  function render(pack, section) {
    validate(pack, section);
    const index = new Map(pack.evidence_pack.map(e => [e.evidence_id, e]));
    const dictionary = new Map(pack.indicator_dictionary.map(d => [d.indicator_id, d]));
    const groups = new Map();
    section.rows.forEach(r => { if (!groups.has(r.theme)) groups.set(r.theme, []); groups.get(r.theme).push(r); });
    const scopeName = scope => {
      const e = section.rows.map(r => index.get(r.cells[scope].availability_evidence_id)).find(Boolean);
      return e?.effective_geography.name || ({capital:pack.analysis_context.city_name, state:pack.analysis_context.state_code, region:pack.analysis_context.region.label, brazil:'Brasil'}[scope]);
    };
    const states = {available:'Sem resultado publicável', not_provided:'Indisponível', suppressed:'Suprimido', not_applicable:'Não aplicável', load_error:'Erro de carregamento'};
    const methodId = r => 'r101-pense-' + r.indicator_id;
    const cell = c => {
      const e = index.get(c.evidence_id);
      if (!available(e)) return '<span class="r101-pense-missing">' + E(states[c.availability_status] || 'Sem resultado publicável') + '</span>';
      const p = e.precision;
      return '<a href="#' + encodeURIComponent('r95-' + e.evidence_id) + '" data-r95-ref="' + E(e.evidence_id) + '">' + E(n(e.value)) + '%</a>' + (p?.lower_bound != null && p?.upper_bound != null ? '<small>IC95% ' + E(n(p.lower_bound)) + '–' + E(n(p.upper_bound)) + '</small>' : '') + (p?.coefficient_of_variation != null ? '<small>CV ' + E(n(p.coefficient_of_variation)) + '%</small>' : '');
    };
    const methods = r => {
      const d = dictionary.get(r.indicator_id);
      const observations = scopes.map(s => index.get(r.cells[s].availability_evidence_id)).filter(Boolean);
      const sources = new Map(observations.flatMap(e => e.sources).map(s => [s.source_id, s]));
      return '<details id="' + E(methodId(r)) + '" class="r101-pense-method"><summary>Definição, condições e fontes · ' + E(r.label) + '</summary><p>' + E(d.definition) + '</p><p><strong>Universo:</strong> ' + E(r.reference_population || 'Conforme a definição da fonte') + '</p><p>' + E(r.eligibility_conditions.join('; ')) + '</p><p><strong>Base:</strong> ' + E(d.denominator_definition || 'Não há denominador numérico publicado neste agregado; não reconstruir contagens.') + '</p>' + d.interpretation_limits.map(t => '<p>' + E(t) + '</p>').join('') + '<p>Fonte: ' + [...sources.values()].map(s => s.public_url ? '<a href="' + E(s.public_url) + '" target="_blank" rel="noopener noreferrer">' + E(s.title) + '</a>' : E(s.title)).join('; ') + '</p></details>';
    };
    return '<section class="r95-section r101-pense-report" id="r101-pense-report" aria-label="Todos os indicadores PeNSE"><h3>PeNSE · todos os indicadores do acervo</h3><p>Este quadro reúne os ' + E(section.rows.length) + ' indicadores da PeNSE disponíveis no painel, inclusive os grupos recolhidos na tela. Os resultados descrevem escolares elegíveis de cada pergunta; não estimam a situação dos moradores do território selecionado.</p><p>As colunas mantêm capital, UF, região de inserção e Brasil. Universos condicionais, intervalos de confiança e coeficientes de variação (CV) acompanham os valores disponíveis. Uma ausência ou supressão permanece identificada, sem substituição por zero ou por um valor de outra escala.</p><p class="r101-pense-scroll-hint">Em telas menores, deslize cada quadro para os lados para consultar os demais recortes.</p>' + [...groups].map(([theme, rows]) => '<section class="r101-pense-theme"><h4>' + E(theme) + '</h4><div class="r95-table-wrap"><table class="r101-pense-table"><caption>' + E(theme) + ' · PeNSE ' + E([...new Set(rows.map(r => r.reference_period))].join(', ')) + '</caption><thead><tr><th scope="col">Indicador e universo</th>' + scopes.map(s => '<th scope="col">' + E(scopeName(s)) + '<small>' + E({capital:'Capital', state:'UF', region:'Região', brazil:'Brasil'}[s]) + '</small></th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr data-r101-pense-row="' + E(r.indicator_id) + '"><th scope="row"><a href="#' + E(methodId(r)) + '" data-r101-pense-method="' + E(methodId(r)) + '">' + E(r.label) + '</a><small>' + E(r.reference_population || 'Conforme a definição da fonte') + '</small><small>' + E(r.eligibility_conditions.join('; ')) + '</small></th>' + scopes.map(s => '<td data-r101-pense-scope="' + s + '">' + cell(r.cells[s]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></section>').join('') + '<details class="r101-pense-definitions"><summary>Definições e fontes de todos os indicadores PeNSE</summary>' + section.rows.map(methods).join('') + '</details></section>';
  }

  window.ACU_R101_PENSE_REPORT = {build, validate, render, scopeOf};
})();
