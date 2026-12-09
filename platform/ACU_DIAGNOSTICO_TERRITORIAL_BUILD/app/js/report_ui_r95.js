/* Separate report workspace. Every render/export rechecks the current selection. */
(()=>{'use strict';
 let owner=null,token=0,current=null,timer=null,returnTo=null,pending=false;
 const byId=id=>document.getElementById(id);
 function invalidate(message='A seleção mudou. Gere o relatório para o recorte atual.'){
  token++;current=null;pending=false;clearInterval(timer);timer=null;
  const d=byId('r95-report-dialog');if(d?.open)d.close();if(d)d.remove();
  const status=document.querySelector('[data-r95-status]');if(status)status.textContent=message;
 }
 function prepare(o){invalidate('');owner=o;}
 function launcher(){return '<section class="r95-launcher" aria-label="Relatório integrado"><div><strong>Diagnóstico integrado</strong><p>Relacione as evidências de todas as áreas do recorte.</p></div><button type="button" class="r95-primary" data-r95-generate>Gerar relatório integrado <span aria-hidden="true">↗</span></button><span class="r95-status" data-r95-status role="status"></span></section>';}
 function key(o){return ACU_R95_EVIDENCE.stable(ACU_R95_EVIDENCE.selection(o));}
 function assertCurrent(){if(!current||current.owner!==owner||current.key!==key(owner)){invalidate();throw Error('Relatório de seleção anterior invalidado. Gere novamente.');}ACU_R95_GENERATOR.validate(current.pack,current.report);return current;}
 function download(text,name,type){const blob=new Blob([text],{type}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function exportCurrent(kind){try{const {pack,report}=assertCurrent(),stem='acu-integrado-'+pack.analysis_context.city_id+'-'+pack.analysis_context.focal_geography.geography_id;
  if(kind==='evidence')download(JSON.stringify(pack,null,2)+'\n',stem+'-evidencias.json','application/json');
  else if(kind==='structured')download(JSON.stringify(report,null,2)+'\n',stem+'-achados.json','application/json');
  else if(kind==='html')download(ACU_R95_GENERATOR.render(pack,report,{standalone:true}),stem+'.html','text/html;charset=utf-8');
 }catch(e){const s=document.querySelector('[data-r95-status]');if(s)s.textContent=e.message;}}
 async function generate(){
  const previous=byId('r95-report-dialog');if(previous){if(previous.open)previous.close();previous.remove();}
  const o=owner,requestToken=++token,selectionKey=key(o);returnTo=document.activeElement;current=null;pending=true;
  const status=document.querySelector('[data-r95-status]');if(status)status.textContent='Organizando evidências e verificando referências…';
  clearInterval(timer);timer=setInterval(()=>{if(owner!==o||key(o)!==selectionKey)invalidate();},200);
  try{
   // Yield to navigation and allow cancellation before and after extraction.
   await new Promise(r=>setTimeout(r,30));if(token!==requestToken||key(o)!==selectionKey)return null;
   const pack=ACU_R95_EVIDENCE.extract(o);await new Promise(r=>setTimeout(r,30));
   if(token!==requestToken||key(o)!==selectionKey)return null;
   const report=ACU_R95_GENERATOR.generate(pack);ACU_R95_GENERATOR.validate(pack,report);
   if(token!==requestToken||key(o)!==selectionKey)return null;
   current={pack,report,owner:o,key:selectionKey};pending=false;
   const d=document.createElement('dialog');d.id='r95-report-dialog';d.className='r95-dialog';d.setAttribute('aria-labelledby','r95-workspace-title');
   d.innerHTML='<header class="r95-toolbar"><div><h2 id="r95-workspace-title">Relatório integrado</h2><p>Síntese estruturada · sem IA conectada</p></div><button type="button" data-r95-close aria-label="Fechar relatório integrado">Fechar ×</button></header><nav class="r95-exports" aria-label="Exportar e conferir"><button data-r101-pense-jump>PeNSE · quadro completo ↓</button><button data-r95-export="html">Salvar relatório HTML</button><button data-r95-export="evidence">Pacote de evidências JSON</button><button data-r95-export="structured">Matriz de achados JSON</button><a href="governance/r95/ACU_Prompt_Diagnostico_Integrado_v1.txt" download>Protocolo analítico ↓</a><button data-r95-return hidden>← Voltar à leitura</button></nav><div class="r95-report-scroll" tabindex="0">'+ACU_R95_GENERATOR.render(pack,report)+'</div>';
   let lastReference=null;
   document.body.append(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-r101-pense-jump],[data-r95-close],[data-r95-export],[data-r95-ref],[data-r95-calc],[data-r95-return],[data-r101-pense-method]');if(!b)return;if(b.hasAttribute('data-r101-pense-jump')){const target=d.querySelector('.r101-pense-report h3');target.tabIndex=-1;target.focus();target.scrollIntoView({block:'start'});}if(b.hasAttribute('data-r95-close'))d.close();if(b.dataset.r95Export)exportCurrent(b.dataset.r95Export);if(b.hasAttribute('data-r95-return')){lastReference?.focus();lastReference?.scrollIntoView({block:'center'});b.hidden=true;}if(b.dataset.r95Ref||b.dataset.r95Calc||b.dataset.r101PenseMethod){e.preventDefault();assertCurrent();lastReference=b;d.querySelector('[data-r95-return]').hidden=false;const id=b.dataset.r95Ref?'r95-'+b.dataset.r95Ref:b.dataset.r95Calc?'r95-calc-'+b.dataset.r95Calc:b.dataset.r101PenseMethod,target=byId(id);if(target){for(let d=target;d;d=d.parentElement?.closest("details")){if(d.tagName==="DETAILS")d.open=true;}target.tabIndex=-1;target.focus();target.scrollIntoView({block:'start'});}}});
   d.addEventListener('close',()=>{clearInterval(timer);timer=null;returnTo?.isConnected&&returnTo.focus();});d.showModal();d.querySelector('[data-r95-close]').focus();if(status)status.textContent='Relatório pronto para revisão. Todas as áreas elegíveis foram consideradas.';return {pack,report};
  }catch(e){if(requestToken===token){pending=false;current=null;clearInterval(timer);timer=null;if(status)status.textContent='Não foi possível concluir: '+e.message;}throw e;}
 }
 function mount(root,o){owner=o;root.querySelector('[data-r95-generate]')?.addEventListener('click',()=>generate().catch(()=>{}));}
 // City/module changes may precede the next Assistant render while assets load.
 document.addEventListener('change',e=>{if(e.target.matches('#city-select,#territory-select,#theme-select,#indicator-select'))invalidate();},true);
 window.addEventListener('hashchange',()=>{if(current&&current.key!==key(owner)||pending&&owner?.cfg.integratedSelection().city_id!==owner.cfg.city)invalidate();});
 window.ACU_R95_REPORT={prepare,launcher,mount,generate,invalidate,exportCurrent,snapshot:()=>current?{pack:current.pack,report:current.report}:null,assertCurrent};
})();
