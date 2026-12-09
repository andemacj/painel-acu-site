/* Comparação descritiva de uma medida. A aplicação fornece as células publicáveis. */
(() => {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[character]);
  const numeric = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:6});
  const unavailable = /SUPPR|SUPRIM|RESTRICT|INTERNAL_ONLY|BLOQUEAD|NOT_APPLICABLE|NÃO APLICÁVEL|NOT_AVAILABLE|NO_DATA|SEM DADO|INDISPON[IÍ]VEL|^N\/D$/i;
  const isPercentage = unit => /%|^\s*percent(?:ual)?\s*$/i.test(unit || '');
  const statusText = status => /SUPPR|SUPRIM/i.test(status) ? 'Suprimido' : /NOT_APPLICABLE|NÃO APLICÁVEL/i.test(status) ? 'Não aplicável' : 'Sem dado';
  const magnitude = value => numeric.format(value);

  function derive({rows = [], unit = '', period = ''} = {}) {
    const percentage = isPercentage(unit);
    const observations = rows.map(row => {
      const status = [row.statusLabel, row.availability].filter(Boolean).join(' ');
      const available = Number.isFinite(row.value) && !unavailable.test(row.statusLabel || '') && !unavailable.test(row.availability || '');
      const statusLabel = available ? (row.statusLabel || row.availability || '') : statusText(status);
      const formattedValue = available ? row.formattedValue ?? (magnitude(row.value) + (percentage ? '%' : '')) : statusLabel;
      return {...row, statusLabel, formattedValue, value:available ? row.value : null, available, period:row.period || period};
    });
    const published = observations.filter(row => row.available);
    const contracts = new Set(published.map(row => JSON.stringify([row.period, row.unit || unit, row.comparisonKey || ''])));
    const comparable = contracts.size <= 1;
    const values = published.map(row => row.value);
    const minimum = values.length ? Math.min(...values) : null;
    const maximum = values.length ? Math.max(...values) : null;
    const spread = comparable && values.length > 1 && Number.isFinite(maximum - minimum) ? maximum - minimum : null;
    // Percentuais usam a referência de 0 a 100. Demais medidas incluem zero no eixo.
    const axisStart = Math.min(0, minimum ?? 0);
    const axisEnd = percentage && axisStart === 0 && (maximum ?? 0) <= 100 ? 100 : Math.max(0, maximum ?? 0);
    const hasAxis = comparable && values.length > 0 && Number.isFinite(axisEnd - axisStart);
    const point = value => axisEnd === axisStart ? 0 : Math.max(0, Math.min(100, 100 * ((value - axisStart) / (axisEnd - axisStart))));
    return {
      rows:observations,
      availableCount:published.length,
      missingCount:observations.length - published.length,
      comparable,
      percentage,
      range:spread !== null ? {minimum, maximum, spread} : null,
      axis:hasAxis ? {minimum:axisStart, maximum:axisEnd, zero:point(0), point} : null
    };
  }

  function stat(label, value, description) {
    return `<div class="r102-compare-stat"><span>${escape(label)}</span><strong>${escape(value)}</strong>${description ? `<small>${escape(description)}</small>` : ''}</div>`;
  }

  function renderRow(row, axis) {
    const position = axis && row.available ? axis.point(row.value) : null;
    const priority = row.priority === true ? '<small class="r102-compare-priority">Território prioritário</small>' : '';
    const details = [row.showPeriod && row.period, row.note].filter(Boolean).join(' · ');
    const note = details ? `<small class="r102-compare-line-note">${escape(details)}</small>` : '';
    const fill = position === null ? '' : `<span class="r102-compare-fill" style="--r102-start:${Math.min(position, axis.zero)}%;--r102-length:${Math.abs(position - axis.zero)}%"></span>`;
    const visual = axis ? `<span class="r102-compare-track${row.available ? '' : ' is-missing'}" aria-hidden="true"><span class="r102-compare-zero" style="--r102-zero:${axis.zero}%"></span>${fill}</span>` : '';
    return `<li class="r102-compare-line${axis ? '' : ' is-values-only'}${row.available ? '' : ' is-missing'}" data-r102-comparison-row data-geography-id="${escape(row.id)}" data-value="${escape(row.value)}" data-status="${escape(row.availability || row.statusLabel)}" data-period="${escape(row.period)}"><span class="r102-compare-line-label">${escape(row.label)}${priority}</span>${visual}<span class="r102-compare-line-value"><strong>${escape(row.formattedValue)}</strong>${note}</span></li>`;
  }

  function render(options = {}) {
    const {title = 'Indicador selecionado', unit = '', period = '', scaleLabel = '', sourceLabel = '', indicatorId = ''} = options;
    const {rows, axis, range, percentage, comparable, availableCount, missingCount} = derive(options);
    const metadata = [unit, period, scaleLabel].filter(Boolean).join(' · ');
    const head = `<header class="r102-compare-readout-head"><h3>${escape(title)}</h3>${metadata ? `<p>${escape(metadata)}</p>` : ''}</header>`;
    if (!rows.length) return `<section class="r102-compare-readout" data-r102-comparison data-indicator-id="${escape(indicatorId)}" aria-label="Leitura comparativa">${head}<p class="r102-compare-empty">Selecione os territórios para visualizar seus valores neste indicador.</p></section>`;

    const formattedAt = value => rows.find(row => row.available && row.value === value).formattedValue;
    const coverage = stat('Cobertura da seleção', `${availableCount} de ${rows.length} com dado`, missingCount ? `${missingCount} sem valor disponível` : 'Todas as unidades selecionadas');
    const span = range ? stat(
      'Faixa observada',
      range.minimum === range.maximum ? formattedAt(range.minimum) : `${formattedAt(range.minimum)} a ${formattedAt(range.maximum)}`,
      `Diferença de ${magnitude(range.spread)}${percentage ? ' p.p.' : unit ? ' ' + unit : ''}`
    ) : '';
    const showPeriod = new Set(rows.map(row => row.period).filter(Boolean)).size > 1;
    const chart = rows.map(row => renderRow({...row, showPeriod}, axis)).join('');
    const axisLabel = value => magnitude(value) + (percentage ? '%' : '');
    const axisLabels = axis && axis.minimum !== axis.maximum ? `<div class="r102-compare-axis" aria-hidden="true"><span>${escape(axisLabel(axis.minimum))}</span><span>${escape(axisLabel(axis.maximum))}</span></div>` : '';
    const limits = !comparable ? 'As unidades têm referências diferentes para esta medida. Os valores aparecem individualmente.' : availableCount === 0 ? 'Nenhuma unidade selecionada tem valor disponível neste indicador.' : '';
    const source = sourceLabel ? `<p class="r102-compare-source">Fonte · ${escape(sourceLabel)}</p>` : '';
    return `<section class="r102-compare-readout" data-r102-comparison data-indicator-id="${escape(indicatorId)}" data-comparable="${comparable}" aria-label="Leitura comparativa">${head}<div class="r102-compare-readout-summary">${coverage}${span}</div>${limits ? `<p class="r102-compare-empty">${escape(limits)}</p>` : ''}<ol class="r102-compare-plot" aria-label="Valores originais por território">${chart}</ol>${axisLabels}${source}</section>`;
  }

  window.ACU_COMPARE_READOUT = Object.freeze({derive, render});
})();
