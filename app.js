// ---------- 渲染引擎 ----------
const nav = document.getElementById('dayNav');
const main = document.getElementById('main');

function escapeHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function renderFuncCard(key, isPpt){
  const f = FUNCS[key];
  if(!f){ return `<div class="callout warn">未找到函数定义：${key}</div>`; }
  return `
    <div class="func-card ${isPpt?'ppt':''}" data-key="${key}">
      <div class="func-head" onclick="this.parentElement.classList.toggle('open')">
        <span class="func-name">${f.key}</span>
        <span class="func-oneliner">${f.oneLiner}</span>
        <span class="chev">▶</span>
      </div>
      <div class="func-body">
        <div class="mini-label">语法怎么写</div>
        <div class="syntax-box">${escapeHtml(f.syntax)}</div>
        ${f.syntaxNote ? `<div class="callout tip" style="margin-top:8px;">${f.syntaxNote}</div>` : ''}

        <div class="mini-label">参数是什么意思</div>
        <ul class="param-list">
          ${f.params.map(p=>`<li><span class="p-name">${escapeHtml(p.p)}</span><span>${p.d}</span></li>`).join('')}
        </ul>

        <div class="mini-label">什么场景用它</div>
        <div class="scenario-box">${f.scenario}</div>

        <div class="mini-label">例题讲解</div>
        <div class="example-box">
          <div class="ex-problem">📌 题目：${f.example.problem}</div>
          <ol>${f.example.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
          <div class="ex-formula">${escapeHtml(f.example.formula)}</div>
          <div class="ex-result">✅ 结果：${f.example.result}</div>
        </div>
        ${f.pitfall ? `<div class="pitfall-box">⚠️ 容易踩的坑：${f.pitfall}</div>` : ''}
      </div>
    </div>
  `;
}

function renderGuideItem(item, i){
  return `
    <li class="guide-item">
      <div class="num">${i+1}</div>
      <div>
        <div class="title">${item.title}</div>
        ${item.path ? `<div class="path">${item.path}</div>` : ''}
        ${item.tip ? `<div class="tip">${item.tip}</div>` : ''}
        ${item.substeps ? `<ol class="substeps">${item.substeps.map(s=>`<li>${s}</li>`).join('')}</ol>` : ''}
      </div>
    </li>
  `;
}

function renderDataTable(dt){
  if(!dt) return '';
  return `
    <div class="data-table-wrap">
      <table class="data-table">
        <thead><tr>${dt.headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
        <tbody>
          ${dt.rows.map(row=>{
            const cls = row.answerRow ? 'answer-row' : '';
            const cells = row.cells.map(c=>{
              if(typeof c === 'object'){
                const cellClass = c.formula ? 'formula-cell' : (c.highlight ? 'result-highlight' : '');
                return `<td class="${cellClass}">${c.text}</td>`;
              }
              return `<td>${c}</td>`;
            }).join('');
            return `<tr class="${cls}">${cells}</tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderAnswerSteps(steps){
  return steps.map((s,i)=>`
    <div class="answer-step">
      <div class="as-num">${i+1}</div>
      <div class="as-body">${s.text}${s.formula ? ` <span class="formula-inline">${escapeHtml(s.formula)}</span>` : ''}</div>
    </div>
  `).join('');
}

function render(dayId){
  const d = DAYS.find(x=>x.id===dayId);
  const isPpt = d.track === 'ppt';
  nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active', +b.dataset.id===dayId));

  const guideItems = (d.skillKeys||[]).map(k=>SKILLS[k]).filter(Boolean).concat(d.extraGuide||[]);

  let html = `
    <div class="day-header ${isPpt?'ppt':''}">
      <div class="eyebrow">DAY ${d.id} / 14 ${isPpt ? '· PPT' : '· Excel'}</div>
      <h2>${d.title}</h2>
      <div class="goal">${d.goal}</div>
      <div class="tag-row">${(d.tags||[]).map(t=>`<span class="tag ${isPpt?'ppt':''}">${t}</span>`).join('')}</div>
    </div>
  `;

  if(d.funcKeys && d.funcKeys.length){
    html += `
      <div class="card">
        <h3 class="${isPpt?'ppt':''}"><span class="dot"></span>今天要认识的函数 / 公式</h3>
        <p class="desc">点开每个函数看：它是什么意思、括号里的参数怎么填、什么时候该用它、以及一个具体例题。看不懂公式不要慌，跟着例题的步骤做一遍就懂了。</p>
        <div class="func-grid">
          ${d.funcKeys.map(k=>renderFuncCard(k, isPpt)).join('')}
        </div>
      </div>
    `;
  }

  if(guideItems.length){
    html += `
      <div class="card ${isPpt?'ppt-scope':''}">
        <h3 class="${isPpt?'ppt':''}"><span class="dot"></span>手把手操作指南</h3>
        <p class="desc">按顺序做，每一步都写清楚在哪个选项卡、哪个按钮。</p>
        <ul class="guide-list">
          ${guideItems.map((g,i)=>renderGuideItem(g,i)).join('')}
        </ul>
      </div>
    `;
  }

  if(d.exercise){
    const ex = d.exercise;
    html += `
      <div class="card ${isPpt?'ppt-scope':''}">
        <h3 class="${isPpt?'ppt':''}"><span class="dot"></span>练习任务：${ex.title}</h3>
        ${ex.background ? `<p class="desc">${ex.background}</p>` : ''}
        ${ex.sampleData ? renderDataTable(ex.sampleData) : ''}
        ${ex.requirements ? `<div class="mini-label">要完成的题目</div><ul class="req-list">${ex.requirements.map(r=>`<li>${r}</li>`).join('')}</ul>` : ''}
      </div>
    `;
  }

  if(d.answer){
    const an = d.answer;
    html += `
      <div class="card ${isPpt?'ppt-scope':''}">
        <h3 class="${isPpt?'ppt':''}"><span class="dot"></span>参考答案 <span class="tag ${isPpt?'ppt':''}">✓ 完整讲解</span></h3>
        ${an.narrative ? renderAnswerSteps(an.narrative) : ''}
        ${an.table ? renderDataTable(an.table) : ''}
        ${an.notes ? an.notes.map(n=>`<div class="callout tip">${n}</div>`).join('') : ''}
        <div class="outcome-box">
          <div class="item">
            <div class="label">当天产出文件</div>
            <div class="value">${(an.outcomeFiles||[]).join('，')}</div>
          </div>
          <div class="item">
            <div class="label">验收标准</div>
            <ul class="checklist">${(an.checklist||[]).map(c=>`<li>${c}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    `;
  }

  main.innerHTML = html;
  window.scrollTo(0,0);
}

DAYS.forEach(d=>{
  const li = document.createElement('li');
  const isPpt = d.track === 'ppt';
  li.innerHTML = `<button data-id="${d.id}" class="${isPpt?'ppt-day':''}"><span class="badge">${d.id}</span> Day ${d.id}：${d.navLabel||d.title}</button>`;
  li.querySelector('button').addEventListener('click', ()=>render(d.id));
  nav.appendChild(li);
});

render(1);
