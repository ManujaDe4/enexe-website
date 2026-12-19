(function(){
  var f=document.getElementById('pt-form'); if(!f) return;
  var u=document.getElementById('pt-user'), p=document.getElementById('pt-pass'), eye=document.getElementById('pt-eye'), note=document.getElementById('pt-note');
  eye.addEventListener('click',function(){var show=p.type==='password';p.type=show?'text':'password';eye.textContent=show?'Hide':'Show';eye.setAttribute('aria-pressed',show);eye.setAttribute('aria-label',show?'Hide password':'Show password');p.focus();});
  function err(el,msg){var e=document.getElementById(el.id+'-e');e.textContent=msg||'';el.classList.toggle('bad',!!msg);if(msg)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');}
  [u,p].forEach(function(el){el.addEventListener('input',function(){err(el,'');});});
  f.addEventListener('submit',function(ev){ev.preventDefault();var ok=true;
    if(!u.value.trim()){err(u,'Enter your work email or employee ID.');ok=false;}
    if(!p.value){err(p,'Enter your password.');ok=false;}
    if(!ok){(u.value.trim()?p:u).focus();return;}
    note.hidden=false;});
})();
(function(){var t=document.getElementById('pt-time');if(!t)return;
var fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Colombo',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
function tick(){t.textContent=fmt.format(new Date());}tick();setInterval(tick,1000);})();
