let data, topic = 'web', year = '2026';
const colors = ['#006ba6','#d74816','#258064','#7956b0','#b28100','#bd3973','#4b6b7f'];
const selected = new Map();
const $ = id => document.getElementById(id);
const fmt = n => n === null || n === undefined ? 'N/A' : `${Number(n.toFixed(2))}%`;
const short = n => `${n.toFixed(1)}%`;
const meta = {
 web: { title:'Web technologies: reported usage', description:'React overtakes jQuery. Next.js and FastAPI gain ground. Select a technology to show or hide its line.', note:'Node.js enters the web category in 2022; earlier values are omitted for comparability. Other gaps mean not listed, not zero usage. React.js is labeled React throughout.', insightTitle:'The largest decline is in jQuery.', insight:'From 43.3% in 2020 to 19.7% in 2026, a fall of 23.6 percentage points. React leads the frontend frameworks throughout 2021–2026.' },
 databases: { title:'Databases: reported usage', description:'PostgreSQL passes MySQL in 2023. SQLite rises, while the NoSQL picture is mixed. Select a database to show or hide its line.', note:'All Respondents to the database question. Developers can use several databases, so these percentages do not sum to 100%.', insightTitle:'PostgreSQL becomes the most used database.', insight:'It rises by 21.8 percentage points from 2020 to 2026. SQLite reaches second place in 2026; Redis gains while MongoDB declines from its 2022 peak.' },
 ai: { title:'AI: adoption and trust take different paths', description:'Current AI use rises sharply from 2023 to 2025. Trust in output accuracy declines in 2025. Each metric has its own question-specific respondent base.', note:'No comparable dedicated AI-use series for 2020–2022. Trust combines “highly” and “somewhat”; distrust combines both negative categories. These are separate questions with different respondent bases. 2026 uses changed questions and is shown separately below.' }
};

function series() {
 if(topic === 'ai') return [
  {name:'Currently using AI',values:data.ai.currentUse,color:colors[0]},
  {name:'Trust accuracy',values:data.ai.trust,color:colors[2]},
  {name:'Distrust accuracy',values:data.ai.distrust,color:colors[1]}
 ];
 return Object.keys(data[topic]['2026']).map((name,i)=>({name,color:colors[i],values:Object.fromEntries(data.years.map(y=>[y,data[topic][y][name]]))}));
}
function active(name){return selected.get(topic+name)!==false;}
function draw() {
 const lines=series().filter(s=>active(s.name));
 const W=Math.max(560,$('chart').clientWidth),H=340,L=45,R=30,T=20,B=42, max=topic==='ai'?100:60;
 const x=y=>L+(Number(y)-2020)/6*(W-L-R), y=v=>H-B-v/max*(H-T-B);
 let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="svg-title svg-desc"><title id="svg-title">${meta[topic].title}</title><desc id="svg-desc">Percent of respondents by year, 2020 through 2026. Exact numbers and source links are available in the table below. Gaps represent unavailable or incomparable values.</desc>`;
 for(let v=0;v<=max;v+=max===100?20:15)svg+=`<line x1="${L}" y1="${y(v)}" x2="${W-R}" y2="${y(v)}" stroke="#d9e0e5"/><text x="${L-10}" y="${y(v)+4}" text-anchor="end" fill="#51616b" font-size="13">${v}%</text>`;
 data.years.forEach(v=>svg+=`<text x="${x(v)}" y="${H-12}" text-anchor="middle" fill="#51616b" font-size="13">${v}</text>`);
 if(topic==='ai'){
  svg+=`<rect x="${x(2026)-25}" y="${T}" width="50" height="${H-T-B}" fill="#e9edf0"/><text transform="translate(${x(2026)+5},${H/2}) rotate(-90)" text-anchor="middle" fill="#51616b" font-size="12">2026: new question</text>`;
 }
 lines.forEach(s=>{
  let d='',open=false;
  data.years.forEach(yr=>{const v=s.values[yr];if(v===undefined||v===null){open=false;return;}d+=`${open?'L':'M'}${x(yr)},${y(v)} `;open=true;});
  svg+=`<path d="${d}" fill="none" stroke="${s.color}" stroke-width="3" stroke-linejoin="round"/>`;
  data.years.forEach(yr=>{const v=s.values[yr];if(v===undefined||v===null)return;const label=`${s.name} · ${yr}: ${fmt(v)}`;svg+=`<circle cx="${x(yr)}" cy="${y(v)}" r="5" fill="${s.color}" stroke="#fff" stroke-width="2" tabindex="0" aria-label="${label}" data-tip="${label}"><title>${label}</title></circle>`;});
 });
 svg+='</svg>';$('chart').innerHTML=svg;
 $('chart').querySelectorAll('[data-tip]').forEach(point=>{
  const show=()=>{$('tooltip').textContent=point.dataset.tip;$('tooltip').classList.add('visible');};
  const hide=()=>$('tooltip').classList.remove('visible');
  point.addEventListener('mouseenter',show);point.addEventListener('focus',show);point.addEventListener('mouseleave',hide);point.addEventListener('blur',hide);
 });
}
function renderLegend(){
 $('legend').innerHTML=series().map(s=>`<button type="button" aria-pressed="${active(s.name)}" data-series="${s.name}" style="--c:${s.color}"><span class="swatch" aria-hidden="true"></span>${s.name}</button>`).join('');
 $('legend').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
  selected.set(topic+b.dataset.series,!active(b.dataset.series));
  b.setAttribute('aria-pressed',active(b.dataset.series));draw();
 }));
}
function table(){
 if(topic==='ai'){
  const rows=[['Currently using AI','currentUse'],['Planning to use AI','planning'],['Favorable sentiment','favorable'],['Trust accuracy','trust'],['Distrust accuracy','distrust']];
  $('data-table').innerHTML=`<table><caption>Published percentages; combined categories where noted in the methodology. N/A = no comparable figure.</caption><thead><tr><th scope="col">Metric</th>${data.years.map(y=>`<th scope="col">${y}</th>`).join('')}</tr></thead><tbody>${rows.map(([name,key])=>`<tr><th scope="row">${name}</th>${data.years.map(y=>`<td>${fmt(data.ai[key][y])}</td>`).join('')}</tr>`).join('')}</tbody></table><p>2026 figures above are excluded from the continuous series because the questions changed.</p><p>Sources: ${Object.entries(data.ai.sources).map(([y,url])=>`<a href="${url}">${y} AI results</a>`).join(' · ')}</p>`;
 } else {
  const names=Object.keys(data[topic]['2026']);
  $('data-table').innerHTML=`<table><caption>Published percentages, preserving original precision. N/A = not listed or not comparable within this category.</caption><thead><tr><th scope="col">Technology</th>${data.years.map(y=>`<th scope="col">${y}</th>`).join('')}</tr></thead><tbody>${names.map(n=>`<tr><th scope="row">${n}</th>${data.years.map(y=>`<td>${fmt(data[topic][y][n])}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">Source</th>${data.years.map(y=>`<td><a href="${data.sources[y]}">${y} survey</a></td>`).join('')}</tr></tfoot></table>`;
 }
}
function snapshot(){
 if(topic==='ai'){
  $('snapshot').style.display='block';
  $('snapshot').innerHTML=`<div class="ai-special"><h4>2026: a broader AI question</h4><p>AI tools or agents used in a role at work · n = 17,464 · selections overlap.</p><div class="ai-cards"><div class="ai-card"><b>82.8%</b><span>Any AI use<br>100 − 17.2% nonusers</span></div><div class="ai-card"><b>65.9%</b><span>Coding assistants<br>or coding agents</span></div><div class="ai-card"><b>26.2%</b><span>Agents / automated<br>workflows</span></div></div><p style="margin-top:16px">Changed trust categories: <b>48.0%</b> trust output when easily verifiable; <b>6.6%</b> trust it including important work decisions (n = 14,304). These figures are not continuations of the accuracy-trust series. <a href="${data.ai.sources['2026']}">2026 source</a></p></div>`;
  return;
 }
 $('snapshot').style.display='';
 $('snapshot').innerHTML=`<div><h4><label for="snapshot-year">Year snapshot</label><select id="snapshot-year">${data.years.map(y=>`<option ${String(y)===year?'selected':''}>${y}</option>`).join('')}</select></h4><div id="bars"></div></div><div class="insight"><strong>${meta[topic].insightTitle}</strong>${meta[topic].insight}</div>`;
 $('snapshot-year').addEventListener('change',e=>{year=e.target.value;bars();});bars();
}
function bars(){
 $('bars').innerHTML=series().map(s=>({...s,value:s.values[year]})).filter(s=>s.value!==null&&s.value!==undefined).sort((a,b)=>b.value-a.value).map(s=>`<div class="bar-row" style="--c:${s.color}"><span>${s.name}</span><div class="bar" aria-hidden="true"><span style="width:${s.value/60*100}%"></span></div><b>${short(s.value)}</b></div>`).join('')+`<a href="${data.sources[year]}" style="font-size:13px">${year} original survey</a>`;
}
function render(){
 $('topic-panel').setAttribute('aria-labelledby','tab-'+topic);
 $('chart-title').textContent=meta[topic].title;$('chart-description').textContent=meta[topic].description;$('chart-note').textContent=meta[topic].note;
 document.querySelectorAll('[role=tab]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.topic===topic);b.tabIndex=b.dataset.topic===topic?0:-1;});
 renderLegend();draw();snapshot();table();
}
document.querySelectorAll('[role=tab]').forEach((b,i,buttons)=>{
 b.addEventListener('click',()=>{topic=b.dataset.topic;render();});
 b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%buttons.length;if(e.key==='ArrowLeft')next=(i+buttons.length-1)%buttons.length;if(e.key==='Home')next=0;if(e.key==='End')next=buttons.length-1;if(next!==undefined){e.preventDefault();buttons[next].click();buttons[next].focus();}});
});
window.addEventListener('resize',()=>{if(data)draw();});
fetch('data.json').then(r=>{if(!r.ok)throw new Error('Data request failed');return r.json();}).then(d=>{
 data=d;render();$('sources').innerHTML=data.years.map(y=>`<a href="${data.sources[y]}">${y}</a>`).join('');
}).catch(()=>{$('chart').innerHTML='<p>Interactive data could not load. Please reload, or download the CSV using the link above.</p>';});
