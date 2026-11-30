/* 2026–2027 School Spelling Bee Study List, six-page edition.
   This is an alternate page layout of the same 450 numbered words
   already available in embedded-words.js, NOT 450 additional words.
   Page and Bee level boundaries transcribed from user-supplied scanned PDF.
   No scanned images or definitions are republished. */
window.BEE_SECOND_LIST={
 id:"six",
 title:"6-page Bee Levels",
 pageEnds:[76,150,226,300,368,450],
 levels:[
  {name:"One Bee",start:1,end:150,pages:[1,2]},
  {name:"Two Bee",start:151,end:300,pages:[3,4]},
  {name:"Three Bee",start:301,end:450,pages:[5,6]}
 ],
 // The scanned six-page copy prints "sharpei" at #409, while the\n // detailed 24-page edition prints "shar-pei". Preserve both forms.\n printedSpelling:{409:"sharpei"},\n pageFor:function(number){const n=Number(number);if(!Number.isInteger(n)||n<1||n>450)return 0;return this.pageEnds.findIndex(end=>n<=end)+1},
 levelFor:function(number){const n=Number(number);const level=this.levels.find(x=>n>=x.start&&n<=x.end);return level?level.name:""}
};