// Microsoft Clarity — ID সেটিংসে থাকে, প্রতি পাতায় এই ছোট loader রানটাইমে এনে চালু করে,
// তাই অ্যাডমিনে ID বদলালেই সাথে সাথে কার্যকর (rebuild লাগে না)। এক ঘণ্টার ক্যাশে localStorage ব্যবহার।
export const clarityLoaderScript = (supabaseUrl: string, supabaseKey: string) =>
  `(function(){
try {
var key=${JSON.stringify(supabaseKey)},url=${JSON.stringify(supabaseUrl)};
var start=function(id){if(!id||window.clarity)return;(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",id);};
var cached=null;try{var c=JSON.parse(localStorage.getItem("clarity-id")||"null");if(c&&Date.now()-c.t<36e5)cached=c.id;}catch(e){}
if(cached)start(cached);
fetch(url+"/rest/v1/site_settings?select=value-%3E%3EclarityId",{headers:{apikey:key,Authorization:"Bearer "+key}})
.then(function(r){return r.json();})
.then(function(rows){var id=rows&&rows[0]&&rows[0].clarityId?String(rows[0].clarityId):"";try{localStorage.setItem("clarity-id",JSON.stringify({id:id,t:Date.now()}));}catch(e){}if(id!==cached)start(id);})
.catch(function(){});
} catch(e){}
})();`;
