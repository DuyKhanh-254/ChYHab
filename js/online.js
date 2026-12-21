'use strict';
// A guest page has no access to ChYHab accounts or past conversations.
const appState={gameProfile:{track:'gs',grade:8,unit:1,lower:true},srsDue:[]};
function saveState() { /* Deliberately session-only. */ }
const invitation=new URLSearchParams(location.hash.slice(1));
const key=invitation.get('key');
const enter=document.querySelector('#enter');
document.querySelector('#practice-set').onclick=()=>Practice.configure();
document.querySelector('#practice header button').onclick=()=>document.querySelector('#practice').close();
Practice.refresh();
if(!/^[\w-]{32,100}$/.test(key||'')) {
  enter.disabled=true;
  document.querySelector('#info').textContent='Open the full invitation from your host, including #key.';
} else {
  const code=invitation.get('room');
  if(code) enter.textContent='Join room '+code;
  enter.onclick=()=>Arcade.online(key,code);
}
