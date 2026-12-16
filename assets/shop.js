(function(){
var d=document,$=function(s){return d.querySelector(s)};
/* shop filter */
var API=/netlify\.app$/.test(location.hostname)?"":"https://api.wyrix.in";
var grid=$("#bgrid");
if(grid){var cards=[].slice.call(grid.querySelectorAll(".bk")),cat="all",q=$("#bq"),lg=$("#bl");
 function run(){var v=q.value.trim().toLowerCase(),n=0;cards.forEach(function(c){var ok=(cat==="all"||c.dataset.cat===cat)&&(!lg.value||c.dataset.lang===lg.value)&&(!v||c.dataset.t.indexOf(v)>-1);c.hidden=!ok;if(ok)n++});$("#bcount").textContent=n+" book"+(n===1?"":"s");$("#bnone").hidden=n>0}
 q.oninput=run;lg.onchange=run;
 [].forEach.call(d.querySelectorAll(".chip"),function(c){c.onclick=function(){cat=c.dataset.cat;[].forEach.call(d.querySelectorAll(".chip"),function(x){x.classList.toggle("on",x===c)});run()}});run()}
/* buy */
var f=$("#buy");
if(f){$("#buybtn").onclick=function(){f.hidden=false;f.scrollIntoView({behavior:"smooth",block:"center"})};
 f.onsubmit=function(ev){ev.preventDefault();var er=$("#buyerr");er.textContent="";var fd=new FormData(f),phone=(fd.get("phone")||"").replace(/\D/g,"").replace(/^91(?=\d{10}$)/,"");
  if(!fd.get("name")||!/^\S+@\S+\.\S+$/.test(fd.get("email")||"")){er.textContent="Please enter your name and a valid email.";return}
  if(!/^[6-9]\d{9}$/.test(phone)){er.textContent="Please enter a valid 10-digit mobile number.";return}
  if(!fd.get("agree")){er.textContent="Please accept the terms and refund policy.";return}
  var btn=f.querySelector("button[type=submit]");btn.disabled=true;btn.textContent="Please wait…";
  fetch(API+"/api/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:f.dataset.slug,name:fd.get("name"),email:fd.get("email"),phone:phone})})
  .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"Could not start payment");return j})})
  .then(function(j){var s=d.createElement("script");s.src="https://sdk.cashfree.com/js/v3/cashfree.js";s.onload=function(){var cf=Cashfree({mode:j.mode});cf.checkout({paymentSessionId:j.payment_session_id,redirectTarget:"_self"})};s.onerror=function(){throw new Error("Could not load the payment page")};d.head.appendChild(s)})
  .catch(function(e){er.textContent=e.message||"Something went wrong. Please try again.";btn.disabled=false;btn.textContent="Try again"})}}
/* thank you */
var ty=$("#tystatus");
if(ty){var id=new URLSearchParams(location.search).get("order_id"),tries=0;
 function poll(){if(!id){ty.textContent="No order found in this link.";return}
  fetch(API+"/api/order-status?order_id="+encodeURIComponent(id)).then(function(r){return r.json()}).then(function(j){
   if(j.status==="PAID"){ty.textContent="Payment received. Thank you!";$("#tylinks").innerHTML="<h3>"+j.title.replace(/</g,"&lt;")+"</h3>"+j.links.map(function(l){return '<a class="btn dl" href="'+API+l.url+'">Download '+l.label+'</a>'}).join("")}
   else if(++tries<12&&j.status!=="FAILED"){ty.textContent="Confirming your payment… please wait.";setTimeout(poll,3000)}
   else{ty.textContent=j.status==="FAILED"?"The payment did not go through. You have not been charged for this order.":"We could not confirm the payment yet. If money was deducted, refresh this page in a few minutes or email wyrixdevelopers@gmail.com with your order ID: "+id}
  }).catch(function(){ty.textContent="Could not check the payment. Please refresh this page."})}
 poll()}
})();
