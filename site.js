// People land here after tapping the confirmation link in their sign-up email.
(function(){
  var b=document.getElementById('banner'); if(!b) return;
  var p=new URLSearchParams(location.hash.slice(1)||location.search.slice(1));
  if(p.get('error')||p.get('error_code')){
    b.textContent='That link has expired or was already used. Open PointMan and sign in, or request a new link.';
  } else if(p.get('access_token')||p.get('code')||p.get('type')==='signup'){
    b.textContent='Your email is confirmed. Open PointMan and sign in.';
  } else return;
  b.hidden=false;
  history.replaceState(null,'',location.pathname);
})();

// Ad tracking: a link like pointman-coaching.com/?src=ig-a puts "ig-a:" in front
// of the waitlist source, so the table shows which ad each sign-up came from.
// Kept for the browser tab, so it still counts on another page or after a reload.
(function(){
  var ENDPOINT='https://qungmktbqcsebmmdpqvy.supabase.co/functions/v1/join-waitlist';
  var src='';
  try{
    var q=new URLSearchParams(location.search), v=(q.get('src')||q.get('utm_content')||'').toLowerCase();
    if(/^[a-z0-9-]{1,16}$/.test(v)) sessionStorage.setItem('pm_src',v);
    src=sessionStorage.getItem('pm_src')||'';
  }catch(_){}
  // Carry the code into the web app too (app/?src=ig-bio), keeping any #/signin.
  if(src) document.querySelectorAll('a[href^="app/"]').forEach(function(a){
    a.setAttribute('href','app/?src='+encodeURIComponent(src)+a.getAttribute('href').slice(4));
  });
  document.querySelectorAll('form.waitlist').forEach(function(f){
    var m=f.nextElementSibling;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=f.querySelector('button'), email=f.email.value.trim();
      btn.disabled=true; m.textContent='Adding you...';
      fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email,source:(src?src+':':'')+'landing'})})
        .then(function(r){ if(!r.ok) throw new Error(r.status); f.reset(); m.textContent="You're on the waitlist! We'll email you when the full app is out. If you don't see our email, check your spam folder."; })
        .catch(function(){ m.textContent='Something went wrong. Please try again in a minute.'; })
        .finally(function(){ btn.disabled=false; });
    });
  });
})();
