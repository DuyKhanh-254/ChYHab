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
  let current;
  function leave() {
    if(!current) return;
    clearInterval(current.timer);
    request(current,'leave').catch(()=>{});
    current=null;
  }
  screen.addEventListener('close',leave);
  async function request(session,action,extra={}) {
    const response=await fetch('/duel',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...session.auth,action,...extra}),signal:AbortSignal.timeout(6000)});
    const state=await response.json();
    if(!response.ok) throw Error(state.error);
    return state;
  }
  function lobby() {
    leave();
    view('space final',back+logo+`
      <div class="champ">${sprite(3)}</div><h1>Local 1v1</h1>
      <div class="board">
        <p>Play in two tabs on this computer. Only shared words count.</p>
        <button class="again">Create room</button>
        <form class="spell"><input aria-label="Room code" inputmode="numeric" required pattern="[0-9]{6}" placeholder="6-digit code"><button>Join</button></form>
        <div role="status">Use the local Node server.</div>
      </div>`,()=>{leave();menu();});
    find('.again').onclick=()=>connect('create');
    find('form').onsubmit=e=>{e.preventDefault();connect('join',find('input').value);};
    async function connect(action,code) {
      if(current) return;
      if(!['http://localhost:8769','http://127.0.0.1:8769'].includes(location.origin)) {
        find('[role=status]').textContent='Local 1v1 requires node local.cjs on localhost:8769.';
        return;
      }
      const session=current={};
      const board=find('.board');
      try {
        session.auth=await request(session,action,{ids:Practice.pool().map(w=>w.id),code});
        if(current!==session) return;
        board.innerHTML='<p>Room code</p><strong class="code"></strong><p>Waiting for your opponent…</p>';
        find('.code').textContent=session.auth.code;
        session.timer=setInterval(async()=>{
          if(session.busy) return;
          session.busy=true;
          try {
            const state=await request(session,session.started?'status':'start');
            if(current!==session || state.waiting) return;
            if(state.closed) throw Error();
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
            if(current===session) {lobby();find('[role=status]').textContent='Match interrupted. Create a new room.';}
          } finally {session.busy=false;}
        },700);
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
      ${multi?`<b>Local 1v1</b>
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
    find('.home').onclick=()=>menu();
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
        ${session?'<div class="live">Local 1v1</div>':''}${preview}<div class="target">
          ${sprite(2)}
          <div class="prompt">${gap?'<small>'+q.entry.meaning+'</small>':''}${q.prompt}</div>
          ${gap?'<form class="spell"><input required maxlength="80" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Spell the word" placeholder="Type the word"><button>Fire</button></form>':
          '<div class="choices">'+q.options.map((x,i)=>'<button><b>'+'ABCD'[i]+'.</b>'+x+'</button>').join('')+'</div>'}
          <div class="notice" role="status">${gap?'Type the missing letters or the full word':'Choose the translation · 1–'+q.options.length}</div>
        </div>
        <div class="ship">${sprite(0)}</div>`,()=>{leave();menu();});
      const buttons=[...screen.querySelectorAll('.choices button')];
      if(gap) {
        const input=find('.spell input');
        if(matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true});
        find('.spell').onsubmit=e=>{
          e.preventDefault();
          const text=input.value.trim().toLowerCase().replace(/\s+/g,' ');
          if(!text) return;
          find('.spell').remove();
          finish(text===q.answer || text===q.answer.slice(1),null,text);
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
        if(!correct) missed.push(q.entry);
        index++;
        const done=missed.length===3 || index===deck.length;
        buttons.forEach((el,j)=>{
          el.disabled=true;
          if(q.options[j]===q.answer) el.className='right';
          else if(j===i) el.className='wrong';
        });
        if(session) {
          try {
            const state=await request(session,'answer',{index:index-1,answer:text??q.options[i]});
            if(current!==session) return;
            if(state.closed) throw Error();
            find('.live').textContent='You '+state.score+' · Opponent '+state.rival;
          } catch {
            if(current===session) {lobby();find('[role=status]').textContent='Match interrupted.';}
            return;
          }
        }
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
  return {menu,view,find,sprite,back,logo,escape,screen};
})();
