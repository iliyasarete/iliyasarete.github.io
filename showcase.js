/* Arsenal showcase filter + search (independent of main script.js) */
(function(){
 var chips=document.querySelectorAll(".fchip");
 var search=document.getElementById("arsenalSearch");
 var cards=[].slice.call(document.querySelectorAll(".acard"));
 var empty=document.getElementById("arsenalEmpty");
 var active="all";
 function apply(){
  var q=(search&&search.value||"").toLowerCase();
  var visible=0;
  cards.forEach(function(c){
   var cat=c.getAttribute("data-cat")||"";
   var hay=(c.textContent||"").toLowerCase();
   var show=(active==="all"||cat.indexOf(active)>-1)&&(!q||hay.indexOf(q)>-1);
   c.style.display=show?"":"none";
   if(show)visible++;
  });
  if(empty)empty.style.display=visible?"none":"block";
 }
 chips.forEach(function(ch){
  ch.addEventListener("click",function(){
   chips.forEach(function(x){x.classList.remove("active")});
   ch.classList.add("active");
   active=ch.getAttribute("data-filter");
   apply();
  });
 });
 if(search)search.addEventListener("input",apply);
 apply();
})();
