(function(){
"use strict";
const $=id=>document.getElementById(id), guide=window.BEE_WORD_GUIDE||{};
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
let selected=null;
const comfortableKey=w=>"n:"+Number(w.number);
function isComfortable(w){return !!store.comfortable?.[comfortableKey(w)]}
function setComfortable(w,value){
 if(!store.comfortable||typeof store.comfortable!=="object")store.comfortable={};
 if(value)store.comfortable[comfortableKey(w)]=true;
 else delete store.comfortable[comfortableKey(w)];
 save();draw();
}

let lookupVersion=0;
const meaningCache=new Map();
async function loadMeaning(word,holder,version){
 const key=String(word||'').trim().toLowerCase();
 if(!key){holder.textContent='No dictionary query available.';return;}
 const apply=info=>{
  if(version!==lookupVersion||!selected||norm(selected.word)!==norm(word))return;
  holder.replaceChildren();
  if(!info){holder.textContent='💡 No independent dictionary entry was found. Try the Merriam-Webster link below.';return;}
  holder.append(node('span','', '💡 '+info.definition));
  const credit=node('small','explorer-credit','Definition from the Free Dictionary API (Wiktionary contributors), not the Scripps PDF. ');
  const link=node('a','','View source');link.href=info.url;link.target='_blank';link.rel='noopener noreferrer';credit.append(link);holder.append(credit);
 };
 if(meaningCache.has(key)){apply(meaningCache.get(key));return;}
 try{
  const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{signal:AbortSignal.timeout?AbortSignal.timeout(8000):undefined});
  if(!response.ok)throw Error('Dictionary lookup failed');
  const items=await response.json();
  const entry=Array.isArray(items)?items.find(x=>Array.isArray(x.meanings)&&x.meanings.length):null;
  const sense=entry?.meanings?.flatMap(m=>m.definitions||[]).find(d=>typeof d.definition==='string'&&d.definition.length<550);
  const info=sense?{definition:sense.definition,url:entry.sourceUrls?.[0]||'https://en.wiktionary.org/wiki/'+encodeURIComponent(word)}:null;
  meaningCache.set(key,info);apply(info);
 }catch(e){if(version===lookupVersion)holder.textContent='💡 Definition unavailable offline. Use the dictionary link below or import the PDF locally.';}
}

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
 selected=w;const version=++lookupVersion;const name=$("explorerWord"),d=$("explorerDetail"),data=guide[norm(w.word)];
 name.textContent=w.word;d.replaceChildren();
 $("explorerMastered").checked=isComfortable(w);

 const pageWords=sourceWords().filter(item=>Number(item.page)===Number(w.page));
 const pageIndex=pageWords.findIndex(item=>Number(item.number)===Number(w.number));
 $("explorerPosition").textContent=pageIndex>=0?"Page "+w.page+" • Word "+(pageIndex+1)+" of "+pageWords.length:"";
 $("explorerPrev").disabled=pageIndex<=0;
 $("explorerNext").disabled=pageIndex<0||pageIndex>=pageWords.length-1;
 $("explorerRandom").disabled=pageWords.length<=1;
 $("explorerTestHere").disabled=!pageWords.some(item=>!isComfortable(item));

 const title=node("div","explorer-eyebrow","🔍 WORD DETECTIVE FILE");d.append(title);
 const controls=node("div","explorer-actions");
 const hear=node("button","primary","🔊 Hear it"),slow=node("button","secondary","🐢 Hear slowly");
 hear.onclick=()=>voice(w.word);slow.onclick=()=>voice(w.word,.72);controls.append(hear,slow);d.append(controls);
 const location=node("p","muted",w.page>0?"📖 "+(w.beeLevel?w.beeLevel+" · ":"")+"PDF page "+w.page+(w.number?" • Word #"+w.number:""):"🌼 From a word set"+(w.number?" • #"+w.number:""));
 d.append(location);
 if(w.originalSpelling)d.append(node("p","explorer-tip","The scanned six-page edition prints “"+w.word+"”; the detailed edition prints “"+w.originalSpelling+"”. Check the official competition dictionary."));
 if(w.partOfSpeech)d.append(node("p","explorer-meta","Part of speech: "+w.partOfSpeech));
 const advanced=window.BEE_ADVANCED_DEFINITIONS?.[Number(w.number)]||window.BEE_MIDDLE_HARD_DEFINITIONS?.[Number(w.number)];
 const kidMeaning=advanced?.definition||window.BEE_KID_DEFINITIONS?.[Number(w.number)]||"";
 const kidCaution=window.BEE_ADVANCED_NOTES?.[Number(w.number)]||window.BEE_KID_DEFINITION_NOTES?.[Number(w.number)]||"";
 if(kidMeaning){
  const kid=node("div","explorer-kid-meaning");
  kid.append(node("strong","","🌟 Easy meaning"),node("p","",kidMeaning));
  if(kidCaution)kid.append(node("small","", "📚 Meaning note: "+kidCaution));
  d.append(kid);
 }
 const meaning=node("p","explorer-def",w.definition?"📖 Study-list definition: "+w.definition:data?.meaning?"💡 "+data.meaning:kidMeaning?"":"💡 Looking up a dictionary definition…");
 if(!kidMeaning||w.definition||data?.meaning)d.append(meaning);
 if(!w.definition&&!data?.meaning&&!kidMeaning)loadMeaning(w.word,meaning,version);
 const dictionary=node("a","explorer-source","📖 Check Merriam-Webster");dictionary.href="https://www.merriam-webster.com/dictionary/"+encodeURIComponent(w.word);dictionary.target="_blank";dictionary.rel="noopener noreferrer";d.append(dictionary);
 if(w.sentence||advanced?.sentence||window.BEE_ADVANCED_EXAMPLES?.[Number(w.number)])d.append(node("p","explorer-meta","📝 Example sentence: "+(w.sentence||advanced?.sentence||window.BEE_ADVANCED_EXAMPLES?.[Number(w.number)])+(!w.sentence?" (BeeBloom practice sentence)":"")));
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
 const labTitle=node("div","lab-section-heading");
 labTitle.append(node("span","lab-icon","🧪"),node("span","", "Spelling Lab"));
 d.append(labTitle,node("p","lab-subtitle","Be a word detective: spot the letters, learn why, then try a mini challenge."));
 const patterns=window.BEE_PATTERN_LEARNING?.learn(w.word)||[];
 if(patterns.length){
  const strip=node("div","lab-spotlight");
  strip.append(node("span","lab-step","STEP 1 · SPOT IT"));
  const focus=patterns.find(p=>p.focus&&w.word.toLowerCase().includes(p.focus));
  if(focus){
   const source=w.word,at=source.toLowerCase().indexOf(focus.focus),show=node("div","lab-highlight-word");
   show.append(document.createTextNode(source.slice(0,at)),node("mark","",source.slice(at,at+focus.focus.length)),document.createTextNode(source.slice(at+focus.focus.length)));
   strip.append(show,node("small","","Highlighted letters are a spelling observation, not proof of a word's origin."));
  }else strip.append(node("div","lab-highlight-word",w.word),node("small","","Find a doubled letter or a word boundary."));
  d.append(strip);
  const cards=node("div","lab-card-grid");
  for(const p of patterns){
   const card=node("article","lab-card lab-"+p.color);
   const top=node("div","lab-card-top");
   top.append(node("span","lab-card-icon",p.icon),node("strong","",p.label));
   card.append(top,node("h4","",p.headline),node("p","lab-rule",p.rule));
   const why=node("div","lab-why");why.append(node("b","","💡 Why it helps"),node("p","",p.why));card.append(why);
   const examples=node("div","lab-examples");
   examples.append(node("b","","🔎 Look for it in"),node("p","",p.example));
   card.append(examples);
   const challenge=p.challenge;
   if(challenge){
    const quiz=node("div","lab-quiz");
    quiz.append(node("div","lab-step","STEP 2 · TRY IT"),node("p","lab-question",challenge.question));
    const buttons=node("div","lab-quiz-choices"),feedback=node("p","lab-quiz-feedback");
    feedback.setAttribute("role","status");
    challenge.choices.forEach((choice,i)=>{
     const btn=node("button","lab-choice",choice);btn.type="button";
     btn.onclick=()=>{
      Array.from(buttons.children).forEach(el=>{el.disabled=true;el.classList.remove("lab-correct","lab-wrong")});
      btn.classList.add(i===challenge.answer?"lab-correct":"lab-wrong");
      if(i!==challenge.answer)buttons.children[challenge.answer].classList.add("lab-correct");
      feedback.textContent=(i===challenge.answer?"🌟 You cracked the clue! ":"🌱 Nice try. ")+challenge.explain;
     };
     buttons.append(btn);
    });
    quiz.append(buttons,feedback);card.append(quiz);
   }
   const caution=node("details","lab-caution");
   caution.append(node("summary","","⚠️ When this clue may not work"),node("p","",p.limit));
   card.append(caution);cards.append(card);
  }
  d.append(cards);
 }else if(data?.tip){
  const card=node("div","lab-no-pattern");card.append(node("b","","💎 Your word's special memory trick"),node("p","",data.tip),node("small","","Not a general spelling rule. Practice this exact word."));d.append(card);
 }else{
  const letters=Array.from(w.word).filter(c=>/[a-z]/i.test(c));
  const start=letters.slice(0,4).join(""),end=letters.slice(-4).join("");
  const card=node("div","lab-no-pattern");
  card.append(node("b","","🔎 Letter detective challenge"),node("p","","Look at the first letters “"+start+"” and the ending “"+end+"”. Close your eyes and picture them, then spell the whole word."),node("small","","A useful memory exercise, but not a verified root or spelling rule."));
  d.append(card);
 }
 const testBtn=node("button","secondary","🎯 Test your memory");
 const testBox=node("div","explorer-memory");testBox.hidden=true;
 const entry=node("input","");entry.type="text";entry.autocomplete="off";entry.spellcheck=false;entry.placeholder="Type the spelling from memory";entry.setAttribute("aria-label","Type the word from memory");
 const check=node("button","primary","Check");const result=node("p","","");
 check.onclick=()=>{const guess=norm(entry.value).replace(/[^a-z]/g,""),answer=norm(w.word).replace(/[^a-z]/g,"");result.textContent=!guess?"Enter your spelling first.":guess===answer?"🌟 You got it! Cover the word and try tomorrow, too.":"🌱 Keep practicing. Compare your letters to the word above."};
 testBox.append(node("p","","Look away from the word, then type it from memory."),entry,check,result);
 testBtn.onclick=()=>{testBox.hidden=!testBox.hidden;if(!testBox.hidden)entry.focus()};
 d.append(testBtn,testBox);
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
 const mastered=list.filter(isComfortable).length;
 $("explorerMasteryCount").textContent="✅ "+mastered+" comfortable / "+list.length+" words";
 const pageWords=groups.find(g=>g.id===chosen)?.words||[];
 const duePage=pageWords.filter(w=>!isComfortable(w)).length;
 const dueAll=list.filter(w=>!isComfortable(w)).length;
 $("explorerTestPage").disabled=duePage===0;
 $("explorerTestAll").disabled=dueAll===0;
 $("explorerTestPage").textContent="🎤 Test unchecked on this page ("+duePage+")";
 $("explorerTestAll").textContent="🎲 Test all unchecked ("+dueAll+")";

 $("explorerPage").disabled=!!query;
 $("explorerSearchHint").textContent=query?"Searching across all pages. Clear search to return to page view.":(groups.find(g=>g.id===chosen)?.label||"");
 const grid=$("explorerGrid");grid.replaceChildren();
 hits.slice(0,100).forEach(w=>{
  const tile=node("div","explorer-word-tile"+(isComfortable(w)?" is-mastered":""));
  const b=node("button","explorer-word");b.type="button";
  b.append(node("span","explorer-word-title",w.word),node("small","",w.page>0?(w.beeLevel?w.beeLevel+" · ":"")+"Page "+w.page+" · #"+w.number:(w.number?"#"+w.number:"")+" · 🔊 tap"));
  if(guide[norm(w.word)])b.append(node("span","explorer-badge","🧩 Root clues"));
  b.onclick=()=>{detail(w);voice(w.word);$("explorerCard").scrollIntoView({behavior:"smooth",block:"nearest"})};
  const label=node("label","explorer-word-check");
  const check=node("input");check.type="checkbox";check.checked=isComfortable(w);
  check.setAttribute("aria-label","I'm very comfortable with "+w.word);
  check.onchange=()=>setComfortable(w,check.checked);
  label.append(check);tile.append(b,label);grid.append(tile);
 });
 if(!hits.length)grid.append(node("p","muted","No matching words. Try another page or search."));
 if(query&&hits.length>100)grid.append(node("p","muted","Showing the first 100 search results. Refine the search."));
 if(selected){const match=list.find(x=>norm(x.word)===norm(selected.word));if(match)detail(match);else $("explorerCard").hidden=true}
}
function moveOnPage(mode){
 if(!selected)return;
 const words=sourceWords().filter(w=>Number(w.page)===Number(selected.page));
 const currentIndex=words.findIndex(w=>Number(w.number)===Number(selected.number));
 if(currentIndex<0||!words.length)return;
 let nextIndex;
 if(mode==="prev")nextIndex=Math.max(0,currentIndex-1);
 else if(mode==="next")nextIndex=Math.min(words.length-1,currentIndex+1);
 else {
  if(words.length<2)return;
  const choice=Math.floor(Math.random()*(words.length-1));
  nextIndex=choice>=currentIndex?choice+1:choice;
 }
 if(nextIndex===currentIndex)return;
 const word=words[nextIndex];
 detail(word);
 voice(word.word);
 $("explorerCard").scrollIntoView({behavior:"smooth",block:"nearest"});
}
$("explorerPrev").onclick=()=>moveOnPage("prev");
$("explorerNext").onclick=()=>moveOnPage("next");
$("explorerRandom").onclick=()=>moveOnPage("random");
$("explorerMastered").onchange=e=>{if(selected)setComfortable(selected,e.target.checked)};
function testUnchecked(scope){
 const list=sourceWords(),page=Number($("explorerPage").value.replace("pdf:",""));
 const eligible=list.filter(w=>(scope==="all"||Number(w.page)===page)&&!isComfortable(w));
 if(!eligible.length){$("explorerTestNote").textContent="🌟 All words in this selection are checked! Uncheck a word to practice it again.";return}
 $("explorerTestNote").textContent="Starting a "+Math.min(eligible.length,Number($("roundSize").value)||10)+"-word round from "+eligible.length+" unchecked words.";
 if(typeof window.BeeStartUncheckedTest==="function")window.BeeStartUncheckedTest(eligible);
}
$("explorerTestPage").onclick=()=>testUnchecked("page");
$("explorerTestHere").onclick=()=>testUnchecked("page");
$("explorerTestAll").onclick=()=>testUnchecked("all");
$("explorerPage").onchange=()=>{selected=null;$("explorerCard").hidden=true;draw()};
$("explorerSearch").oninput=()=>{selected=null;$("explorerCard").hidden=true;draw()};
$("explorerClose").onclick=()=>{$("explorerCard").hidden=true;selected=null;lookupVersion++};
$("explorerRepeat").onclick=()=>{if(selected)voice(selected.word)};
window.BeeExplorer={refresh:draw};
draw();
})();