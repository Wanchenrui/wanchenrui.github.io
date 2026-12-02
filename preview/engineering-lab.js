(function enhance(){
  "use strict";
  const $=(q,root=document)=>root.querySelector(q);
  const all=(q,root=document)=>Array.from(root.querySelectorAll(q));
  const element=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
  // Keep the existing theme implementation and render the matching action icon.
  const theme=$("[data-theme-toggle]");
  const syncTheme=()=>{
    if(!theme)return;
    const light=document.documentElement.dataset.theme==="light";
    const label=light?"切换深色主题":"切换浅色主题";
    theme.setAttribute("aria-label",label);
    theme.title=label;
    theme.innerHTML=light?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>';
  };
  syncTheme();window.addEventListener("cr-theme",syncTheme);
  // Native details: no scripting required to open it on mobile.
  const mobile=matchMedia("(max-width:780px)");
  for(const details of all(".toc details")){
    const sync=()=>{details.open=!mobile.matches;};
    sync();mobile.addEventListener("change",sync);
  }
  const article=$(".reading-layout .prose"),meta=$(".article-heading .meta");
  if(article&&meta){
    const clone=article.cloneNode(true);
    all("pre,code,.katex,script,style,.footnotes,.code-toolbar,[data-power-experiment]",clone).forEach(n=>n.remove());
    const words=clone.textContent;
    const han=(words.match(/\p{Script=Han}/gu)||[]).length;
    const latin=(words.match(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g)||[]).length;
    const minutes=Math.max(1,Math.ceil(han/400+latin/200));
    meta.append(element("span","",`约 ${minutes} 分钟阅读`));
    const tools=element("div","article-tools");
    const copy=element("button","icon-btn","复制文章链接");copy.type="button";
    const feedback=element("span","article-feedback");feedback.setAttribute("role","status");
    copy.addEventListener("click",async()=>{
      try{const url=new URL(location.href);url.hash="";url.search="";await navigator.clipboard.writeText(url.href);feedback.textContent="链接已复制";}
      catch{feedback.textContent="复制失败，请从浏览器地址栏复制。";}
    });
    tools.append(copy,feedback);meta.after(tools);
  }
  // Enhance the existing indexed search without replacing its ranking/fetch logic.
  const dialog=$("#search-dialog"),input=$("#search-input"),results=$("#search-results"),searchStatus=$("#search-status");
  if(dialog&&input&&results&&searchStatus){
    const storageKey="cr-search-recent-v1";
    const recents=element("section","search-recents");recents.hidden=true;recents.setAttribute("aria-label","本机最近搜索");
    const head=element("div","search-recents-head");
    const title=element("span","","最近搜索 · 仅本机");
    const clear=element("button","","清除");clear.type="button";
    const recentList=element("div","search-recents-list");
    head.append(title,clear);recents.append(head,recentList);input.after(recents);
    const read=()=>{try{const v=JSON.parse(localStorage.getItem(storageKey)||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"&&x.length<=120).slice(0,5):[];}catch{return [];}};
    const write=(items)=>{try{localStorage.setItem(storageKey,JSON.stringify(items));}catch{}};
    const renderRecents=()=>{
      recentList.replaceChildren();const items=read();
      recents.hidden=items.length===0||input.value.trim().length!==0;
      for(const query of items){const button=element("button","",query);button.type="button";button.addEventListener("click",()=>{input.value=query;input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();});recentList.append(button);}
    };
    clear.addEventListener("click",()=>{try{localStorage.removeItem(storageKey);}catch{}renderRecents();input.focus();});
    let renderedQuery=input.value;
    const highlight=(node,query)=>{
      const tokens=query.trim().split(/\s+/).filter(Boolean).slice(0,8).map(t=>t.slice(0,120));
      if(!node||!tokens.length)return;
      const escaped=tokens.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).sort((a,b)=>b.length-a.length);
      const re=new RegExp("("+escaped.join("|")+")","giu");
      const text=node.textContent;const parts=text.split(re);
      node.replaceChildren(...parts.map((p,i)=>i%2?element("mark","",p):document.createTextNode(p)));
    };
    const decorate=()=>{
      renderedQuery=input.value;
      for(const link of all("a",results)){
        if(link.dataset.previewDecorated)continue;
        link.dataset.previewDecorated="true";
        const path=new URL(link.href,location.href).pathname;
        const kind=path.includes("/projects/")?"PROJECT / 项目":path.includes("/lab/")?"LAB / 实验":"JOURNAL / 文章";
        link.prepend(element("span","search-kind",kind));
        highlight($("strong",link),renderedQuery);highlight($("small",link),renderedQuery);
      }
    };
    new MutationObserver(decorate).observe(results,{childList:true});
    new MutationObserver(()=>{if(dialog.open)renderRecents();}).observe(dialog,{attributes:true,attributeFilter:["open"]});
    input.addEventListener("input",()=>{renderedQuery=null;renderRecents();});
    results.addEventListener("click",event=>{
      if(!event.target.closest("a")||renderedQuery!==input.value)return;
      const q=input.value.trim().slice(0,120);if(q)write([q,...read().filter(x=>x!==q)].slice(0,5));
    });
    dialog.addEventListener("keydown",event=>{
      if(event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return;
      const active=document.activeElement;
      const links=all("a",results);
      const idx=links.indexOf(active);
      if(active!==input&&idx<0)return;
      if(renderedQuery!==input.value){if(event.key==="Enter"&&active===input)event.preventDefault();return;}
      if(event.key==="ArrowDown"||event.key==="ArrowUp"){
        if(!links.length)return;
        event.preventDefault();
        if(active===input){links[event.key==="ArrowDown"?0:links.length-1].focus();return;}
        if(event.key==="ArrowUp"&&idx===0){input.focus();return;}
        if(event.key==="ArrowDown"&&idx===links.length-1){input.focus();return;}
        links[idx+(event.key==="ArrowDown"?1:-1)].focus();
      }else if(event.key==="Enter"&&active===input&&links.length){
        event.preventDefault();links[0].click();
      }
    });
    renderRecents();decorate();
  }
  // Same data attributes and input events as the original ideal power model.
  for(const root of all("[data-power-experiment]")){
    const controls=$(".controls-panel",root),phase=$("[data-phase]",root),v=$("[data-vrms]",root),i=$("[data-irms]",root);
    if(!controls||!phase||!v||!i)continue;
    const presets=element("div","lab-presets");presets.setAttribute("role","group");presets.setAttribute("aria-label","相位预设");
    const pairs=[-60,0,60,90].map(value=>{
      const button=element("button","",`${value}°`);button.type="button";
      button.addEventListener("click",()=>{phase.value=String(value);phase.dispatchEvent(new Event("input",{bubbles:true}));});
      presets.append(button);return [value,button];
    });
    const reset=element("button","","重置");reset.type="button";reset.addEventListener("click",()=>{
      for(const slider of [phase,v,i]){slider.value=slider.defaultValue;slider.dispatchEvent(new Event("input",{bubbles:true}));}
    });presets.append(reset);
    const heading=$("h2",controls);if(heading)heading.after(presets);else controls.prepend(presets);
    for(const [slider,labelText] of [[phase,"精确相位 / °"],[v,"精确电压 / V"],[i,"精确电流 / A"]]){
      const wrap=element("label","lab-precise-row");
      const label=element("span","",labelText);
      const num=element("input","");num.type="number";num.min=slider.min;num.max=slider.max;num.step=slider.step;num.value=slider.value;
      num.addEventListener("change",()=>{
        if(!Number.isFinite(num.valueAsNumber)){num.value=slider.value;return;}
        slider.value=String(Math.min(Number(slider.max),Math.max(Number(slider.min),num.valueAsNumber)));
        slider.dispatchEvent(new Event("input",{bubbles:true}));
      });
      slider.addEventListener("input",()=>{num.value=slider.value;});
      wrap.append(label,num);(slider.closest(".control")||slider.parentElement).append(wrap);
    }
    const announce=element("p","sr-only");announce.setAttribute("role","status");announce.setAttribute("aria-live","polite");controls.append(announce);
    let timer;
    const sync=(report)=>{
      for(const [value,button] of pairs)button.setAttribute("aria-pressed",String(Number(phase.value)===value));
      if(report){clearTimeout(timer);timer=setTimeout(()=>{
        const p=$("[data-p-value]",root),q=$("[data-q-value]",root),s=$("[data-s-value]",root),pf=$("[data-pf-value]",root);
        if(p&&q&&s&&pf)announce.textContent=`有功 ${p.textContent} 瓦，无功 ${q.textContent} 乏，视在功率 ${s.textContent} 伏安，功率因数 ${pf.textContent}`;
      },350);}
    };
    for(const slider of [phase,v,i])slider.addEventListener("input",()=>sync(true));sync(false);
    const download=$("[data-download-csv]",root);
    if(download){const status=element("p","lab-export-feedback");status.setAttribute("role","status");download.after(status);download.addEventListener("click",()=>{status.textContent="已请求导出 CSV，请查看浏览器下载记录。";});}
  }
})();
