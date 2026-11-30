/* Transparent spelling observations, not unsourced etymologies.
   Each pattern exposes what letters appear, the teaching rule, and its limits.
   Verified word-specific origins remain in word-guide.js. */
window.BEE_PATTERN_LEARNING=(function(){
const RULES=[
{id:"ph",label:"Greek-style ph",test:w=>w.includes("ph"),part:"ph",rule:"The letters ph often represent an /f/ sound in Greek-derived words.",example:"photo · telephone · phonetic",limit:"Not every ph belongs to the same root, and pronunciation may vary."},
{id:"ch",label:"The ch puzzle",test:w=>w.includes("ch"),part:"ch",rule:"ch has several sounds. Some Greek-derived words use /k/, as in chorus.",example:"chorus · chemistry · chair",limit:"Look up the word's origin; ch does not always sound like /k/."},
{id:"tion",label:"The -tion ending",test:w=>w.endsWith("tion")||w.endsWith("tions"),part:"tion",rule:"Many nouns end with -tion, often making a shun sound.",example:"action · selection · competition",limit:"-sion and other endings can sound similar. Compare related words."},
{id:"sion",label:"The -sion ending",test:w=>w.endsWith("sion")||w.endsWith("sions"),part:"sion",rule:"The -sion ending can sound like zh-un or sh-un.",example:"vision · expansion · decision",limit:"The spoken sound alone rarely tells you whether to write -tion or -sion."},
{id:"ment",label:"The -ment suffix",test:w=>w.endsWith("ment")||w.endsWith("ments"),part:"ment",rule:"The suffix -ment often turns a verb into a noun naming a result, action, or state.",example:"develop → development · disappoint → disappointment",limit:"Some words ending in these letters do not contain a separable suffix."},
{id:"ness",label:"The -ness suffix",test:w=>w.endsWith("ness"),part:"ness",rule:"Adding -ness often makes a noun describing a quality or condition.",example:"dark → darkness · kind → kindness",limit:"Check whether the base changes before adding the suffix."},
{id:"ly",label:"The -ly ending",test:w=>w.endsWith("ly")&&w.length>5,part:"ly",rule:"-ly often changes an adjective into an adverb.",example:"smooth → smoothly · diplomatic → diplomatically",limit:"Words like family end with the same letters but are not adverbs."},
{id:"ous",label:"The -ous ending",test:w=>w.endsWith("ous")||w.endsWith("ously"),part:"ous",rule:"-ous is a common adjective ending; the /us/ sound may hide its spelling.",example:"famous · tenuous · conspicuous",limit:"Be careful with -ious and -eous spelling variations."},
{id:"able",label:"The -able ending",test:w=>w.endsWith("able"),part:"able",rule:"-able can mean 'capable of' or 'suitable for'.",example:"comfort → comfortable · rely → reliable",limit:"Some words use -ible instead; look for related word families."},
{id:"ible",label:"The -ible ending",test:w=>w.endsWith("ible"),part:"ible",rule:"Some adjectives end with -ible, which can sound like -able.",example:"visible · possible · comprehensible",limit:"There is no reliable sound-only rule for choosing -able or -ible."},
{id:"ology",label:"The study-of ending",test:w=>w.includes("ology"),part:"ology",rule:"The combining form -ology commonly means 'study of'.",example:"geology · biology · psychology",limit:"A word's precise structure and origin still need verification."},
{id:"bio",label:"The bio- clue",test:w=>w.startsWith("bio"),part:"bio",rule:"The combining form bio- is associated with life.",example:"biology · bioluminescence · biography",limit:"This is a Greek-derived combining form, not a rule for all b-i-o sequences."},
{id:"geo",label:"The geo- clue",test:w=>w.startsWith("geo"),part:"geo",rule:"geo- commonly refers to Earth.",example:"geology · geography · geologist",limit:"Use this clue only where the meaning supports it."},
{id:"thermo",label:"The thermo- clue",test:w=>w.includes("thermo"),part:"thermo",rule:"thermo- relates to heat or temperature.",example:"thermometer · thermotaxis · hypothermia",limit:"It helps with meaning and spelling, but not every letter is predictable from sound."},
{id:"anti",label:"The anti- prefix",test:w=>w.startsWith("anti"),part:"anti",rule:"anti- often means against or opposed to.",example:"antibiotic · antifreeze",limit:"Do not assume every word beginning with these letters has this prefix."},
{id:"pre",label:"The pre- prefix",test:w=>w.startsWith("pre")&&w.length>6,part:"pre",rule:"pre- can mean before or earlier.",example:"preconception · predecessor · preview",limit:"Some words starting pre- are not formed with this prefix."},
{id:"un",label:"The un- prefix",test:w=>w.startsWith("un")&&w.length>6,part:"un",rule:"un- commonly makes an opposite or negative.",example:"unconscious · unfair · unrelenting",limit:"Check for a recognizable base word before assuming un- is a prefix."},
{id:"re",label:"The re- prefix",test:w=>w.startsWith("re")&&w.length>7,part:"re",rule:"re- sometimes means again or back.",example:"rebuild · reassurance · reinstate",limit:"Many words beginning re- do NOT have this prefix; check the base meaning."},
{id:"double",label:"Double-letter trap",test:w=>/(.)\1/.test(w),part:null,rule:"Some spellings preserve doubled consonants or vowels. Spot them before you spell.",example:"meticulous · occurrence · mayonnaise",limit:"A double letter is an observation, not by itself a rule for when to double."},
{id:"hyphen",label:"Compound-word boundary",test:w=>w.includes("-")||w.includes(" "),part:null,rule:"This word has a space or hyphen. Notice each part and the boundary.",example:"cul-de-sac · a cappella · self-sufficient",limit:"Competition rules may require the exact spacing or hyphenation in the official word."}
];
function learn(word){
const w=String(word||"").toLowerCase(),matches=RULES.filter(r=>r.test(w));
return matches.slice(0,3).map(r=>({label:r.label,focus:r.part,rule:r.rule,example:r.example,limit:r.limit}));
}
return {learn,RULES};
})();