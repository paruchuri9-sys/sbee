(function(){
"use strict";
const $=id=>document.getElementById(id), guide=window.BEE_WORD_GUIDE||{};
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
let selected=null;
function sourceWords(){
 const words=store.words&&store.words.length?store.words:[...demo,...unseen].map((w,i)=>({...w,number:i+1,page:0,source:"demo"}));
 if(store.activeList==="six"&&window.BEE_SECOND_LIST){
  return words.map(w=>{const printed=window.BEE_SECOND_LIST.printedSpelling?.[w.number];return {...w,page:window.BEE_SECOND_LIST.pageFor(w.number),beeLevel:window.BEE_SECOND_LIST.levelFor(w.number),word:printed||w.word,originalSpelling:printed?w.word:undefined}});
 }
 return words;
}
function pageGroups(words){
 const by=new Map(),pdf=words.some(w=>Number.isInteger(w.page)&&w.page>0);
 for(let i=0;i<words.length;i++){
  const w=words[i],page=pdf&&w.page>0?"pdf:"+w.page:"set:"+Math.floor(i/20);
  if(!by.has(page))by.set(page,{id:page,label:page.startsWith("pdf:")?(w.beeLevel?"🐝 "+w.beeLevel+" · ":"📘 Detailed list · ")+"Page "+w.page:"🌼 Word set "+(Math.floor(i/20)+1)+" (not PDF page)",words:[]});
  by.get(page).words.push(w);
 }
 return [...by.values()].sort((a,b)=>a.id.startsWith("pdf:")&&b.id.startsWith("pdf:")?Number(a.id.slice(4))-Number(b.id.slice(4)):0);
}
function node(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
function voice(word,rate){if(typeof speak==="function"){if(rate==null){speak(word);return}const old=voicePreference.rate;voicePreference.rate=rate;try{speak(word)}finally{voicePreference.rate=old}}else $("explorerStatus").textContent="Speech is not available on this browser."}
function detail(w){
 selected=w;const name=$("explorerWord"),d=$("explorerDetail"),data=guide[norm(w.word)];
 name.textContent=w.word;d.replaceChildren();
 const title=node("div","explorer-eyebrow","🔍 WORD DETECTIVE FILE");d.append(title);
 const controls=node("div","explorer-actions");
 const hear=node("button","primary","🔊 Hear it"),slow=node("button","secondary","🐢 Hear slowly");
 hear.onclick=()=>voice(w.word);slow.onclick=()=>voice(w.word,.72);controls.append(hear,slow);d.append(controls);
 const location=node("p","muted",w.page>0?"📖 "+(w.beeLevel?w.beeLevel+" · ":"")+"PDF page "+w.page+(w.number?" • Word #"+w.number:""):"🌼 From a word set"+(w.number?" • #"+w.number:""));
 d.append(location);
 if(w.originalSpelling)d.append(node("p","explorer-tip","The scanned six-page edition prints “"+w.word+"”; the detailed edition prints “"+w.originalSpelling+"”. Check the official competition dictionary."));
 if(w.partOfSpeech)d.append(node("p","explorer-meta","Part of speech: "+w.partOfSpeech));
 if(w.definition)d.append(node("p","explorer-def","💡 "+w.definition));
 else d.append(node("p","explorer-def","💡 Meaning not provided in this word list."));
 if(w.sentence)d.append(node("p","explorer-meta","Example: "+w.sentence));
 if(data){
  d.append(node("h3","","🧩 Break the code"));
  const chunks=node("div","explorer-chunks");
  data.chunks.forEach((part,i)=>{chunks.append(node("span","explorer-chunk shade"+(i%3),part))});
  d.append(chunks,node("p","muted","These are study chunks, not exact spoken syllables."));
  d.append(node("h3","","🌍 Word roots & origin"));
  const roots=node("div","explorer-roots");
  data.roots.forEach(([r,m])=>{const part=node("div","explorer-root");part.append(node("strong","",r),node("span","",m));roots.append(part)});
  d.append(roots,node("p","",data.origin),node("p","explorer-tip","💎 Memory gem: "+data.tip));
  const link=node("a","explorer-source","📚 Check the origin source ↗");link.href=data.source;link.target="_blank";link.rel="noopener noreferrer";d.append(link);
 }else{
  d.append(node("h3","","🧩 Spelling clue"));
  const tip=typeof wordTeaching!=="undefined"?wordTeaching[norm(w.word)]:null;
  if(tip)d.append(node("p","explorer-tip","💎 "+tip[0]+": "+tip[1]));
  else d.append(node("p","explorer-tip","💎 Try splitting the word into meaningful parts and noticing tricky letter groups."));
  d.append(node("h3","","🌍 Word origin"));
  d.append(node("p","muted","A verified root and origin note has not been added for this word yet. Check a trusted dictionary with a grown-up. No origin has been guessed."));
 }
 if(Array.isArray(w.alternates)&&w.alternates.length)d.append(node("p","muted","Other accepted spelling(s) in the imported list: "+w.alternates.join(", ")+". These are spelling alternatives, not necessarily different pronunciations."));
 $("explorerCard").hidden=false;
}
function draw(){
 const list=sourceWords(),groups=pageGroups(list),selector=$("explorerPage"),query=norm($("explorerSearch").value),prev=selector.value;
 selector.replaceChildren();
 groups.forEach(g=>{const o=document.createElement("option");o.value=g.id;o.textContent=g.label+" • "+g.words.length+" words";selector.append(o)});
 if(groups.some(g=>g.id===prev))selector.value=prev;
 const chosen=selector.value;
 const hits=query?list.filter(w=>norm(w.word).includes(query)||String(w.number||"")===query):groups.find(g=>g.id===chosen)?.words||[];
 $("explorerCount").textContent=(store.words.length?"Built-in study list":"Sample challenge words")+" • "+list.length+" total • "+hits.length+" shown";
 $("explorerPage").disabled=!!query;
 $("explorerSearchHint").textContent=query?"Searching across all pages. Clear search to return to page view.":(groups.find(g=>g.id===chosen)?.label||"");
 const grid=$("explorerGrid");grid.replaceChildren();
 hits.slice(0,100).forEach(w=>{const b=node("button","explorer-word");b.type="button";
  b.append(node("span","explorer-word-title",w.word),node("small","",w.page>0?(w.beeLevel?w.beeLevel+" · ":"")+"Page "+w.page+" · #"+w.number:(w.number?"#"+w.number:"")+" · 🔊 tap"));
  if(guide[norm(w.word)])b.append(node("span","explorer-badge","🧩 Root clues"));
  b.onclick=()=>{detail(w);voice(w.word);$("explorerCard").scrollIntoView({behavior:"smooth",block:"nearest"})};grid.append(b);
 });
 if(!hits.length)grid.append(node("p","muted","No matching words. Try another page or search."));
 if(query&&hits.length>100)grid.append(node("p","muted","Showing the first 100 search results. Refine the search."));
 if(selected){const match=list.find(x=>norm(x.word)===norm(selected.word));if(match)detail(match);else $("explorerCard").hidden=true}
}
$("explorerPage").onchange=()=>{selected=null;$("explorerCard").hidden=true;draw()};
$("explorerSearch").oninput=()=>{selected=null;$("explorerCard").hidden=true;draw()};
$("explorerClose").onclick=()=>{$("explorerCard").hidden=true;selected=null};
$("explorerRepeat").onclick=()=>{if(selected)voice(selected.word)};
window.BeeExplorer={refresh:draw};
draw();
})();