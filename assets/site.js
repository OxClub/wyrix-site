(function(){
var d=document,root=d.body.getAttribute("data-root")||"/";
var depth=location.pathname.replace(/[^/]*$/,"").split("/").filter(Boolean).length;
var base=document.querySelector('link[rel=stylesheet]').getAttribute("href").replace("assets/style.css","");
var m=d.getElementById("menu"),n=d.getElementById("nav");
m.onclick=function(){var o=n.classList.toggle("open");m.setAttribute("aria-expanded",o)};
var tg=d.getElementById("theme");function sync(){tg.setAttribute("aria-checked",d.documentElement.getAttribute("data-theme")==="dark")}sync();tg.onclick=function(){var h=d.documentElement,t=h.getAttribute("data-theme")==="dark"?"light":"dark";h.setAttribute("data-theme",t);try{localStorage.setItem("theme",t)}catch(e){}sync()};
var s=d.getElementById("search"),q=d.getElementById("q"),r=d.getElementById("res"),idx=null;
d.getElementById("srch").onclick=function(){s.hidden=!s.hidden;if(!s.hidden){q.focus();load()}};
d.addEventListener("keydown",function(e){if(e.key==="Escape")s.hidden=true;if(e.key==="/"&&d.activeElement.tagName!=="INPUT"&&d.activeElement.tagName!=="TEXTAREA"){e.preventDefault();s.hidden=false;q.focus();load()}});
function load(){if(idx)return;fetch(base+"assets/search.json").then(function(x){return x.json()}).then(function(j){idx=j})}
function esc(t){return t.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
q.oninput=function(){var v=q.value.trim().toLowerCase();if(!idx||v.length<2){r.innerHTML="";return}
 var w=v.split(/\s+/),out=[];for(var i=0;i<idx.length&&out.length<30;i++){var p=idx[i],t=(p.t+" "+p.d).toLowerCase(),ok=true;for(var k=0;k<w.length;k++)if(t.indexOf(w[k])<0){ok=false;break}
 if(ok)out.push('<a href="'+base+p.u.slice(1)+'"><b>'+esc(p.t)+'</b><small>'+esc(p.s)+' · '+esc(p.d.slice(0,90))+'</small></a>')}
 r.innerHTML=out.join("")||"<p>No results.</p>"};
})();
