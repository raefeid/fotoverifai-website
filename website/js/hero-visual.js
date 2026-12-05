/* FotoVerifai hero visual (index.html, ar/index.html): builds the four document cards, draws the links
   to the hub and runs the 14-second loop. Styles: css/hero-visual.css. No dependencies.
   The cards, hub and status pill arrive once when the page loads and then stay on screen: between
   passes only the highlights, links and verified state fade back before the next pass starts.
   Reduced-motion visitors get the final verified state, static. */
(function(){
  var vis=document.getElementById('fv-vis');
  if(!vis)return;
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var isAr=document.documentElement.lang==='ar';
  if(isAr)vis.classList.add('fv-ar');
  /* ---------- documents ---------- */
  var DOCS=[
    {x:8,y:22,fx:'-60px',fy:'-40px',tag:'INVOICE · EN',t:'Commercial Invoice',side:'r',f:[['Invoice No.','INV-20481','k1'],['Consignee','Al Noor Co.','k2'],['Total','AED 48,250.00','k3']]},
    {x:424,y:46,fx:'60px',fy:'-40px',tag:'فاتورة · AR',t:'فاتورة تجارية',rtl:1,side:'l',f:[['رقم الفاتورة','INV-20481','k1'],['المرسل إليه','النور للتجارة','k2',1],['الإجمالي','٤٨٬٢٥٠٫٠٠ د.إ','k3',1]]},
    {x:24,y:386,fx:'-60px',fy:'40px',tag:'B/L · EN',t:'Bill of Lading',side:'r',f:[['B/L No.','DXB-77Q3'],['Consignee','Al Noor Co.','k2'],['Gross wt.','1,240 kg']]},
    {x:408,y:398,fx:'60px',fy:'40px',tag:'CUSTOMS · AR/EN',t:'بيان جمركي',rtl:1,side:'l',f:[['Invoice ref','INV-20481','k1'],['HS Code','8471.30'],['Value','AED 48,250','k3']]}
  ];
  var docsEl=document.getElementById('fv-docs'),stage=document.getElementById('fv-stage'),svg=document.getElementById('fv-links');
  var anchors=[];
  DOCS.forEach(function(d,i){
    var el=document.createElement('div');el.className='doc'+(d.rtl?' rtl':'');
    el.style.cssText='left:'+d.x+'px;top:'+d.y+'px;--i:'+i+';--fx:'+d.fx+';--fy:'+d.fy+';--sd:'+(i*.4)+'s';
    var h='<div class="card"><div class="beam"></div><div class="hd"><span class="ttl">'+d.t+'</span><span class="tag">'+d.tag+'</span></div><div class="sk" style="width:70%"></div>';
    d.f.forEach(function(f,j){
      var delay=(i*.4+.35+j*.28).toFixed(2);
      h+='<div class="f" style="--d:'+delay+'s;--d2:'+(i*.15+j*.12).toFixed(2)+'s"><span class="l">'+f[0]+'</span><span class="v'+(d.rtl?' ar':'')+'" dir="'+(d.rtl?'rtl':'ltr')+'">'+f[1]+'</span><span class="ck'+(f[2]?' m':'')+'">✓</span></div>';
    });
    h+='<div class="sk" style="width:55%"></div></div>';
    el.innerHTML=h;docsEl.appendChild(el);d.el=el;
  });

  /* ---------- links from matched fields to the hub ---------- */
  var NS='http://www.w3.org/2000/svg',pulses=[],H0={x:320,y:280};
  function build(){
    svg.innerHTML='';pulses=[];var n=0;
    Array.prototype.forEach.call(stage.querySelectorAll('.chip'),function(c){c.remove()});
    DOCS.forEach(function(d,i){
      var rows=d.el.querySelectorAll('.f');
      d.f.forEach(function(f,j){
        if(!f[2])return;
        var r=rows[j],ax=d.x+(d.side==='r'?208:0),ay=d.y+r.offsetTop+r.offsetHeight/2;
        var dx=ax-H0.x,dy=ay-H0.y,L=Math.hypot(dx,dy),ex=H0.x+dx/L*68,ey=H0.y+dy/L*68,mx=(ax+ex)/2;
        var p=document.createElementNS(NS,'path');
        p.setAttribute('d','M'+ax+' '+ay+' C'+mx+' '+ay+' '+mx+' '+ey+' '+ex+' '+ey);
        p.setAttribute('pathLength','1');p.setAttribute('class','ln');p.style.setProperty('--ld',(n*.1)+'s');
        svg.appendChild(p);
        var c=document.createElementNS(NS,'circle');c.setAttribute('r','2.6');c.setAttribute('class','pl');svg.appendChild(c);
        pulses.push({p:p,c:c,o:n*.17,len:p.getTotalLength()});n++;
      });
    });
    /* match chips on the lines' meeting zone */
    (isAr?[['الرقم ✓',158,226],['الطرف ✓',150,336],['المبلغ ✓',470,330]]:[['ID ✓',158,226],['PARTY ✓',150,336],['AMOUNT ✓',470,330]]).forEach(function(c,k){
      var e=document.createElement('div');e.className='chip';e.textContent=c[0];e.style.cssText='left:'+(c[1]+(k===1?60:k===0?60:-10))+'px;top:'+(c[2]-(k===2?0:0))+'px;--cd:'+(.8+k*.25)+'s';stage.appendChild(e);
    });
  }
  build();
  /* row positions shift slightly when the web fonts arrive: measure the links again */
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(build);

  /* ---------- scaling ---------- */
  function fit(){var s=vis.clientWidth/640;stage.style.transform='scale('+s+')'}
  fit();addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(vis);

  /* ---------- pulses ---------- */
  function tick(t){
    if(stage.classList.contains('link')){
      pulses.forEach(function(q){
        var u=((t/1500)+q.o)%1,pt=q.p.getPointAtLength(u*q.len);
        q.c.setAttribute('cx',pt.x);q.c.setAttribute('cy',pt.y);
      });
    }
    requestAnimationFrame(tick);
  }
  if(!reduce)requestAnimationFrame(tick);

  /* ---------- timeline ---------- */
  var st=document.getElementById('fv-st');
  var TXT=isAr
    ?{in:'جارٍ استلام المستندات',scan:'التصنيف والاستخراج',link:'المطابقة بين العربية ⇄ الإنجليزية',ok:'تم التحقق من المعاملة · 99.8%'}
    :{in:'Ingesting documents',scan:'Classifying & extracting',link:'Cross-referencing AR ⇄ EN',ok:'Transaction verified · 99.8%'};
  st.textContent=TXT.in;
  function go(k){stage.classList.add(k);st.textContent=TXT[k]}
  function cycle(){
    go('in');
    setTimeout(function(){go('scan')},2000);
    setTimeout(function(){go('link')},4700);
    setTimeout(function(){go('ok')},7600);
    /* End of the pass. 'in' is never removed, so the scene stays visible; .rewind makes the
       highlights, links and verified state fade back together instead of in their staggered order. */
    setTimeout(function(){
      stage.classList.add('rewind');
      ['scan','link','ok'].forEach(function(c){stage.classList.remove(c)});
      st.textContent=TXT.in;
    },13200);
    setTimeout(function(){stage.classList.remove('rewind');setTimeout(cycle,300)},14000);
  }
  if(reduce){['in','scan','link','ok'].forEach(go);var pt=pulses;}else{setTimeout(cycle,300)}
})();
