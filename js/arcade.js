'use strict';

const Arcade = (() => {
  const screen = document.querySelector('#arcade');
  const find = selector => screen.querySelector(selector);
  const sprite = n => '<i aria-hidden="true" class="sprite s'+n+'"></i>';
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const logo = '<b class="brand">ChYHab🌱</b>';
  const back = '<button class="back" aria-label="Back">‹</button>';
  function view(style, content, previous) {
    screen.className = style;
    screen.innerHTML = '<div class="stage">'+content+'</div>';
    screen.onkeydown = null;
    if(find('.back')) find('.back').onclick = previous || (()=>screen.close());
    if(!screen.open) screen.showModal();
    screen.scrollTop = 0;
    screen.focus();
  }
  function menu(single=false) {
    view('space',back+logo+`
      <h1>Meteor Blast</h1>
      <strong class="banner">${single?'Vocabulary Game':'Choose Game Mode'}</strong>
      <div class="pilot">${sprite(0)}</div>
      ${single?'<button class="launch">▶ Start</button><div class="ship">'+sprite(0)+'</div>':
      '<div class="modes"><button>'+sprite(3)+'<b>Single</b></button><button>'+sprite(4)+'<b>1v1</b><small>Local room</small></button></div>'}`,
      single?()=>menu():null);
    if(single) find('.launch').onclick = ()=>play();
    else {
      find('.modes button').onclick=()=>menu(true);
      find('.modes button:last-child').onclick=lobby;
    }
  }
  let current,access;
  function online(key,room) {
    access=key;
    lobby();
    if(/^[0-9]{6}$/.test(room||'')) {
      find('input').value=room;
      find('form').requestSubmit();
    }
  }
  function home() {
    if(access) screen.close();
    else menu();
  }
  function leave() {
    if(!current) return;
    clearInterval(current.timer);
    request(current,'leave').catch(()=>{});
    current=null;
  }
  screen.addEventListener('close',leave);
  async function request(session,action,extra={}) {
    const response=await fetch('/duel',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{})},
      body:JSON.stringify({...session.auth,action,...extra}),signal:AbortSignal.timeout(6000)});
    const state=await response.json();
    if(!response.ok) throw Error(state.error);
    return state;
  }
  async function submit(session,index,answer) {
    const attempt=crypto.randomUUID();
    for(let n=0;n<3;n++) {
      try {return await request(session,'answer',{index,answer,attempt});}
      catch(error) {
        if(current!==session||n===2) throw error;
        find('.notice').textContent='Reconnecting…';
        await new Promise(resolve=>setTimeout(resolve,800));
      }
    }
  }
  function lobby() {
    leave();
    view('space final',back+logo+`
      <div class="champ">${sprite(3)}</div><h1>${access?'Online':'Local'} 1v1</h1>
      <div class="board">
        <p>${access?'Invite a friend on another device.':'Play in two tabs on this computer.'} Only shared words count.</p>
        <button class="again">Create room</button>
        <form class="spell"><input aria-label="Room code" inputmode="numeric" required pattern="[0-9]{6}" placeholder="6-digit code"><button>Join</button></form>
        <div role="status">${access?'Create a room or enter a code.':'Use the local Node server.'}</div>
      </div>`,()=>{leave();home();});
    find('.again').onclick=()=>connect('create');
    find('form').onsubmit=e=>{e.preventDefault();connect('join',find('input').value);};
    async function connect(action,code) {
      if(current) return;
      if(!access && !['http://localhost:8769','http://127.0.0.1:8769'].includes(location.origin)) {
        find('[role=status]').textContent='Local 1v1 requires node local.cjs on localhost:8769.';
        return;
      }
      const session=current={failures:0};
      const board=find('.board');
      try {
        session.auth=await request(session,action,{ids:Practice.pool().map(w=>w.id),code});
        if(current!==session) return;
        board.innerHTML='<p>Room code</p><strong class="code"></strong><p>Waiting for your opponent…</p>';
        find('.code').textContent=session.auth.code;
        if(access && action==='create') {
          const link=location.origin+'/#key='+access+'&room='+session.auth.code;
          board.insertAdjacentHTML('beforeend','<input readonly aria-label="Private invite link" class="invite"><button class="copy">Copy invite link</button><p>Share privately. Keep this page open.</p>');
          const input=find('.invite');
          input.value=link;
          find('.copy').onclick=async e=>{
            const button=e.currentTarget;
            try {await navigator.clipboard.writeText(link);button.textContent='Copied ✓';}
            catch {input.select();button.textContent='Select & copy the link';}
          };
        }
        session.timer=setInterval(async()=>{
          if(session.busy) return;
          session.busy=true;
          try {
            const state=await request(session,session.started?'status':'start');
            if(current!==session) return;
            session.failures=0;
            if(state.waiting) return;
            if(state.closed) {session.failures=4;throw Error();}
            if(!session.started) {
              session.started=true;
              play(session,state.deck);
            }
            find('.live').textContent='You '+state.score+' · Opponent '+state.rival;
            if(state.finished && session.ready) {
              clearInterval(session.timer);
              current=null;
              result(state.score>state.rival,session.missed,state.score,state.total,state.rival);
            }
          } catch {
            if(current===session && ++session.failures<4) {
              const live=find('.live');
              if(live) live.textContent='Reconnecting…';
              return;
            }
            if(current===session) {lobby();find('[role=status]').textContent='Match interrupted. Create a new room.';}
          } finally {session.busy=false;}
        },1000);
      } catch(error) {
        if(current!==session) return;
        current=null;
        find('[role=status]').textContent=error.message==='No shared words'?'No shared words. Choose a matching set.':'Check your room code and local server.';
      }
    }
  }
  function result(win,misses,score,total,rival=null) {
    const multi=rival!==null;
    const draw=rival===score;
    const title=draw?'Draw!':multi?(win?'You Win!':'You Lose!'):(win?'Victory!':'Game Over!');
    const coins=draw?'0':multi?(win?'+20':'−10'):(win?'+10':'−5');
    view('space final',logo+`
      <div class="champ">${sprite(win?0:1)}</div>
      <h1>${title}</h1>
      <div class="board">
      ${multi?`<b>${access?'Online':'Local'} 1v1</b>
        <div class="versus"><div>${sprite(3)}You · ${score}</div>VS<div>${sprite(4)}Opponent · ${rival}</div></div>`:
        `<b>👤 Single</b><div class="prize">${win?'🏆':'💔'}</div>
        <div class="points">Score<strong>${score}/${total}</strong></div>
        <p>✅ ${score}　 ❌ ${misses.length}　 🎯 ${Math.round(score/total*100)}%</p>`}
        ${misses.length?'<details><summary>Review words</summary>'+misses.map(w=>w.word+' · '+w.meaning).join('<br>')+'</details>':''}
        <div class="reward">🎁 ${win?'Reward':'Penalty'} · ${coins} coins</div>
        <small>Preview only · No coins changed</small>
      </div>
      <button class="home" aria-label="Home">⌂</button>
      <button class="again">${multi?'New room':'↻ Play again'}</button>`);
    find('.home').onclick=home;
    find('.again').onclick=multi?lobby:()=>play();
  }
  function play(session=null,deck=buildRound(Practice.pool())) {
    const missed = [];
    let index = 0;
    const hearts = ()=>'❤️'.repeat(3-missed.length)+'🤍'.repeat(missed.length);
    function question() {
      const q=deck[index];
      const gap=q.mode==='gap';
      const upcoming = deck[index+1];
      const preview = gap && upcoming?.mode==='gap' ?
        '<div class="waiting">'+sprite(2)+upcoming.entry.meaning+'<br>'+upcoming.prompt+'</div>' : '';
      view('space playing',`
        <div class="hud"><button class="back" aria-label="Exit round">ChYHab🌱</button>
        <b>🚀 ${index+1}/${deck.length}</b><b class="life">${hearts()}</b></div>
        ${session?'<div class="live">1v1</div>':''}${preview}<div class="target">
          ${sprite(2)}
          <div class="prompt">${gap?'<small>'+q.entry.meaning+'</small>':''}${q.prompt}</div>
          ${gap?'<form class="spell"><input required maxlength="80" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Spell the word" placeholder="Type the word"><button>Fire</button></form>':
          '<div class="choices">'+q.options.map((x,i)=>'<button><b>'+'ABCD'[i]+'.</b>'+x+'</button>').join('')+'</div>'}
          <div class="notice" role="status">${gap?'Type the missing letters or the full word':'Choose the translation · 1–'+q.options.length}</div>
        </div>
        <div class="ship">${sprite(0)}</div>`,()=>{leave();home();});
      const buttons=[...screen.querySelectorAll('.choices button')];
      if(gap) {
        const input=find('.spell input');
        if(matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
        find('.spell').onsubmit=e=>{
          e.preventDefault();
          const text=input.value.trim().toLowerCase().replace(/\s+/g,' ');
          if(!text) return;
          find('.spell').remove();
          finish(text===q.answer || text===q.answer?.slice(1),null,text);
        };
      } else screen.onkeydown=e=>{
        if(e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
        const key=e.key.toLowerCase();
        const n=/^[1-4]$/.test(key)?Number(key)-1:'abcd'.indexOf(key);
        buttons[n]?.click();
      };
      buttons.forEach((b,i)=>b.onclick=()=>finish(q.options[i]===q.answer,i));
      async function finish(correct,i,text) {
        screen.onkeydown=null;
        find('.waiting')?.remove();
        buttons.forEach(el=>el.disabled=true);
        if(session) {
          try {
            const state=await submit(session,index,text??q.options[i]);
            if(current!==session) return;
            if(state.closed) {session.failures=4;throw Error();}
            correct=state.feedback.correct;
            q.answer=state.feedback.answer;
            q.entry=state.feedback;
            find('.live').textContent='You '+state.score+' · Opponent '+state.rival;
          } catch {
            if(current===session) {lobby();find('[role=status]').textContent='Match interrupted.';}
            return;
          }
        }
        if(!correct) missed.push(q.entry);
        index++;
        const done=missed.length===3 || index===deck.length;
        buttons.forEach((el,j)=>{
          el.disabled=true;
          if(q.options[j]===q.answer) el.className='right';
          else if(j===i) el.className='wrong';
        });
        find('.life').textContent=hearts();
        screen.classList.add(correct?'blast':'impact');
        if(!correct) find('.ship').innerHTML=sprite(1);
        find('.notice').innerHTML=`${correct?'⭐ +1':'−1 ❤️'} · ${q.entry.word} — ${q.entry.meaning}
          <button>${done?'Results':'Next'} ▶</button>`;
        const next=find('.notice button');
        next.onclick=()=>{
          if(!done) return question();
          if(!session) return result(missed.length<3,missed,index-missed.length,deck.length);
          session.ready=true;
          session.missed=missed;
          next.disabled=true;
          next.textContent='Waiting for results…';
        };
        next.focus({preventScroll:true});
      }
    }
    question();
  }
  return {online,menu,view,find,sprite,back,logo,escape,screen};
})();
