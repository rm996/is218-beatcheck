const activeProfile = sessionStorage.getItem('bc-active-profile') || 'demo';
const demoKey = 'beatcheck-pages-rounds-v1' +
    (activeProfile === 'demo' ? '' : '-' + activeProfile);
function demoRounds(){const raw=localStorage.getItem(demoKey);if(raw)return JSON.parse(raw);if(activeProfile!=='demo')return [];const rows=[['classic',7,0,4],['arcade',6,1850,3],['classic',9,0,6],['arcade',8,3400,5],['arcade',7,2600,4]].map(([mode,score,points,streak],i)=>({round_id:'sample-'+i,mode,score,total:10,points,streak}));localStorage.setItem(demoKey,JSON.stringify(rows));return rows;}
function saveDemoRound(r){const rows=demoRounds();if(!rows.some(x=>x.round_id===r.round_id)){rows.push(r);localStorage.setItem(demoKey,JSON.stringify(rows));}}
document.addEventListener('DOMContentLoaded',()=>{if(location.pathname.startsWith('/experience/'))return;for(const a of document.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(h==='/dashboard'||h==='/player')a.href=h.slice(1)+'.html';}try{const rows=demoRounds(),arc=rows.filter(r=>r.mode==='arcade'),points=arc.reduce((s,r)=>s+r.points,0),best=Math.max(0,...arc.map(r=>r.points)),accuracy=Math.round(100*rows.reduce((s,r)=>s+r.score,0)/Math.max(1,rows.reduce((s,r)=>s+r.total,0)));const $=id=>document.getElementById(id);if($('demo-count')){$('demo-count').textContent=rows.length;$('demo-points').textContent=points;}if(!$('demo-metrics'))return;for(const [label,value] of [['Rounds played',rows.length],['Arcade points',points],['Accuracy',accuracy+'%'],['Arcade best',best],['Longest streak',Math.max(0,...rows.map(r=>r.streak))]]){const a=document.createElement('article'),l=document.createElement('small'),h=document.createElement('h2');l.textContent=label;h.textContent=value;a.append(l,h);$('demo-metrics').append(a);}for(const r of arc){const b=document.createElement('button');b.style.setProperty('--bar',Math.max(8,r.points/Math.max(best,1)*100)+'%');b.textContent=r.points;b.onclick=()=>$('chart-detail').textContent=r.points+' points · '+r.score+'/'+r.total+' correct';$('demo-chart').append(b);}for(const r of rows.slice().reverse()){const d=document.createElement('div');d.className='history-row';d.dataset.mode=r.mode;d.textContent=r.mode.toUpperCase()+(r.round_id.startsWith('sample-')?' · SAMPLE':'')+' — '+r.score+'/'+r.total+' correct · '+r.points+' points · streak '+r.streak;$('demo-history').append(d);} }catch(e){const p=document.createElement('p');p.textContent='Browser storage unavailable.';document.querySelector('main')?.append(p);}});

document.addEventListener('DOMContentLoaded', () => {
    const profiles = JSON.parse(localStorage.getItem('bc-profiles') || '{}');
    const heading = document.querySelector('.tech-dash h1');
    if (heading && activeProfile !== 'demo') {
        heading.textContent = 'Hey, ' + (profiles[activeProfile]?.display || activeProfile) + '.';
    }
    if (heading) {
        const logout = document.createElement('a');
        logout.href = 'login.html';
        logout.textContent = 'Log out';
        logout.onclick = () => sessionStorage.removeItem('bc-active-profile');
        document.querySelector('nav div')?.append(logout);
    }
});
