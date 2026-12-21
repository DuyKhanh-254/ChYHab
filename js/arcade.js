'use strict';

const Arcade = (() => {
  const screen = document.querySelector('#arcade');
  const find = selector => screen.querySelector(selector);
  const sprite = n => '<i aria-hidden="true" class="sprite s'+n+'"></i>';
  const face = mood => '<i aria-hidden="true" class="astronaut '+mood+'"></i>';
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
  function menu(mode='') {
    const duel=mode==='duel';
    const count=mode ? Math.min(20,Practice.pool().length) : 0;
    view('space meteor-menu'+(mode?' launching':''),back+logo+`
      <h1>Meteor Blast</h1>
      <strong class="banner">${duel?'1v1 · Vocabulary Game':mode?'Vocabulary Game':'Choose Game Mode'}</strong>
      <div class="pilot">${face('peek')}</div>
      ${mode?`<button class="launch"><i aria-hidden="true">▶</i> Start</button>
        ${count<20?'<p class="short-deck">Only '+count+' words available. Short round.'+(owner()?' No coins.':'')+'</p>':''}
        <div class="ship">${sprite(0)}</div>`:`
      <div class="modes">
        <button><span>${sprite(3)}${sprite(2)}</span><b>Single</b></button>
        <button><span>${sprite(3)}<i aria-hidden="true">VS</i>${sprite(4)}${sprite(2)}${sprite(2)}</span><b>1v1</b></button>
      </div>`}`,mode?()=>menu():null);
    if(mode) find('.launch').onclick = ()=>duel?lobby():single();
    else {
      find('.modes button').onclick=()=>menu('single');
      find('.modes button:last-child').onclick=()=>menu('duel');
    }
  }
  let current,access,guestRoom;
  const bank=window.ChyWallet;
  const owner=()=>!access&&bank?.id;
  const walletKey=id=>'chyhab.meteor.account.'+id;
  function enter(invite) {
    const id=owner();
    if(bank?.trial&&!id) return bank.require(()=>enter(invite));
    if(id) {
      let saved;
      try { saved=JSON.parse(sessionStorage.getItem(walletKey(id))); } catch { /* optional */ }
      if(saved?.auth && Date.now()-saved.at<30*60000 && (!invite||invite===saved.auth.code)) {
        const session=current={...saved,owner:id,failures:0};
        loading();
        return poll(session);
      }
      if(invite) return lobby('',invite);
    }
    menu();
  }
  function loading() {
    view('space final',back+logo+'<div class="champ">'+sprite(0)+'</div><div class="board"><p role="status">Connecting…</p></div>',()=>{leave();home();});
  }
  async function single() {
    const id=owner();
    if(bank?.trial&&!id) return bank.require(single);
    if(!id) return play();
    const session=current={owner:id,solo:true,host:true,failures:0};
    loading();
    const data={ids:Practice.pool().map(w=>w.id),joinId:crypto.randomUUID()};
    try {
      session.auth=await request(session,'create',data);
      if(current!==session) return;
      saveRoom(session);
      poll(session);
    } catch {
      if(current===session) interrupted(session);
    }
  }

  const savedKey='chyhab.meteor.room';
  function savedRoom(room,guest=false) {
    try {
      const saved=JSON.parse(sessionStorage.getItem(savedKey));
      if(saved && saved.guest===guest && Date.now()-saved.at<30*60000 && (!room||room===saved.auth.code) &&
        /^[0-9]{6}$/.test(saved.auth.code) && saved.auth.token) return saved;
    } catch { /* The browser may block tab storage. */ }
  }
  function saveRoom(session,previous) {
    const id=session?.owner||previous?.owner;
    if(id) {
      try {
        if(!session) sessionStorage.removeItem(walletKey(id));
        else sessionStorage.setItem(walletKey(id),JSON.stringify({auth:session.auth,host:session.host,solo:session.solo,at:Date.now()}));
      } catch { /* optional */ }
      return;
    }
    if(!access) return;
    try {
      if(!session) sessionStorage.removeItem(savedKey);
      else sessionStorage.setItem(savedKey,JSON.stringify({auth:session.auth,host:session.host,guest:!!guestRoom,at:Date.now()}));
    } catch { /* Play normally if the browser blocks tab storage. */ }
  }
  function online(key,room,guest=false) {
    access=key;
    guestRoom=guest?room:null;
    const saved=savedRoom(room,guest);
    lobby();
    if(saved) {
      const session=current={...saved,failures:0};
      waitForPlayer(session);
    } else if(/^[0-9]{6}$/.test(room||'')) {
      find('input').value=room;
      find('form').requestSubmit();
    }
  }
  function home() {
    leave();
    if(access) screen.close();
    else menu();
  }
  function stop(session) {
    clearTimeout(session.timer);
    if(current===session) {
      current=null;
      saveRoom(null,session);
      if(access) document.querySelector('#enter').textContent=guestRoom?'Join room '+guestRoom:'Play 1v1';
    }
  }
  function leave() {
    if(!current) return;
    if(current.auth) request(current,'leave').catch(()=>{});
    stop(current);
  }
  screen.addEventListener('close',leave);
  async function request(session,action,extra={}) {
    const {code,token}=session.auth||{};
    if(session.owner) {
      const data=await bank.play(session.owner,session.solo?'meteor-solo':'meteor',
        {code,token,action,round:session.round,...extra});
      return action==='create'||action==='join'?{code:data.code,token:data.token}:data;
    }
    const response=await fetch('/duel',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{})},
      body:JSON.stringify({code,token,action,round:session.round,...extra}),
      signal:AbortSignal.timeout(action==='create'||action==='join'?12000:7000)});
    const state=await response.json();
    if(!response.ok) throw Object.assign(Error(state.error),{status:response.status});
    return state;
  }
  async function submit(session,index,answer) {
    const attempt=crypto.randomUUID();
    for(let n=0;n<3;n++) {
      try {return await request(session,'answer',{index,answer,attempt});}
      catch(error) {
        if(current!==session||n===2||error.status===400||error.status===403) throw error;
        find('.notice').textContent='Reconnecting…';
        await new Promise(resolve=>setTimeout(resolve,800));
        if(current!==session) throw error;
      }
    }
  }
  function lobby(message='',invite='') {
    leave();
    const id=owner();
    if(bank?.trial&&!id) return bank.require(()=>lobby(message,invite));
    view('space final',back+logo+`
      <div class="champ">${sprite(3)}</div><h1>${access||id?'Online':'Local'} 1v1</h1>
      <div class="board">
        <p>${guestRoom?'Room '+guestRoom:id?'Each player needs a separate wallet.':access?'Invite a friend on another device.':'Play in two tabs on this computer.'} Only shared words count.</p>
        <button class="again" ${guestRoom?'hidden':''}>Create room</button>
        <form class="spell"><input aria-label="Room code" inputmode="numeric" required pattern="[0-9]{6}" placeholder="6-digit code" ${guestRoom?'readonly':''}><button>Join</button></form>
        <div role="status"></div>
      </div>`,()=>{leave();home();});
    if(guestRoom||invite) find('input').value=guestRoom||invite;
    find('[role=status]').textContent=message||(access||id?'Create a room or enter a code.':'Use the local Node server.');
    find('.again').onclick=()=>connect('create');
    find('form').onsubmit=e=>{e.preventDefault();connect('join',find('input').value);};
    async function connect(action,code) {
      if(current) return;
      if(!access && !id && !(location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname))) {
        find('[role=status]').textContent='Local 1v1 requires node local.cjs on localhost:8769.';
        return;
      }
      const session=current={failures:0,host:action==='create',owner:id};
      find('[role=status]').textContent='Connecting…';
      const data={ids:Practice.pool().map(w=>w.id),code,joinId:crypto.randomUUID()};
      try {
        try { session.auth=await request(session,action,data); }
        catch(error) {
          if(current!==session || error.status<500) throw error;
          find('[role=status]').textContent='Reconnecting…';
          session.auth=await request(session,action,data);
        }
        if(current!==session) {
          request(session,'leave').catch(()=>{});
          return;
        }
        saveRoom(session);
        waitForPlayer(session);
      } catch(error) {
        if(current!==session) return;
        current=null;
        find('[role=status]').textContent=error.message==='No shared words'?'No shared words. Go back and choose a matching set.':
          error.status===429?'Too many requests. Try again in a minute.':
          error.message==='Use two different accounts'?'Use two different accounts to play 1v1.':
          error.status===401?'Sign in to your wallet again.':
          error.status===409?'This room is full or your account changed.':
          error.status===403?'This invitation is invalid or has expired.':
          error.status===400?'Room unavailable. Check the code or ask for a new invite.':'Connection failed. Try again.';
      }
    }
  }
  function waitForPlayer(session) {
    const board=find('.board');
    board.innerHTML='<p>Room code</p><strong class="code"></strong><p role="status">Waiting for your opponent…</p>';
    find('.code').textContent=session.auth.code;
    if((access||session.owner) && session.host) {
      const {invite,code}=session.auth;
      const link=session.owner?location.origin+'/#meteor='+code:location.origin+'/#'+(invite?'guest='+invite:'key='+access)+'&room='+code;
      board.insertAdjacentHTML('beforeend','<input readonly aria-label="Private invite link" class="invite"><button class="copy">Copy invite link</button><p>Share privately. Keep this page open.</p>');
      const input=find('.invite');
      input.value=link;
      find('.copy').onclick=async e=>{
        const button=e.currentTarget;
        try {await navigator.clipboard.writeText(link);button.textContent='Copied ✓';}
        catch {input.select();button.textContent='Select & copy the link';}
      };
    }
    poll(session);
  }
  function showScore(session,state) {
    if(state.index<session.index) return;
    session.index=state.index;
    session.score=session.solo?'Single · ★ '+state.score:'You '+state.score+' · Opponent '+state.rival;
    const live=find('.live');
    if(live) live.textContent=session.score;
  }
  function interrupted(session) {
    stop(session);
    if(session.solo) {
      view('space final',back+logo+'<div class="champ">'+sprite(0)+'</div><div class="board"><p>Could not resume this game. Check your wallet and connection.</p><button class="again">Back to menu</button></div>',home);
      find('.again').onclick=home;
      return;
    }
    lobby(guestRoom?'Match interrupted. Ask for a new invitation.':'Match interrupted. Create a new room.');
  }
  async function poll(session) {
    if(current!==session) return;
    try {
      const action=session.started?'status':'start';
      const state=await request(session,action);
      if(current!==session) return;
      if(action==='status'&&!session.started) return;
      session.failures=0;
      if(state.closed) return interrupted(session);
      if(state.waiting) {
        find('[role=status]').textContent='Waiting for your opponent…';
        return;
      }
      if(session.started && state.round!==session.round) {
        // Both players requested another round. Ask for the fresh, redacted deck.
        session.started=session.ready=session.result=false;
        session.round=state.round;
        session.index=0;
        session.score='';
        return;
      }
      if(!session.started) {
        session.started=true;
        session.round=state.round;
        session.ready=state.done;
        session.missed=state.misses||[];
        saveRoom(session);
        if(!state.done) play(session,state.deck,state.index||0);
        else if(!state.finished) view('space final',back+logo+'<div class="champ">'+sprite(0)+'</div><div class="board"><p>Waiting for results…</p><div class="live"></div></div>',()=>{leave();home();});
      }
      if(!session.sending) showScore(session,state);
      if(state.finished && session.ready) {
        if(!session.result) {
          session.result=true;
          result(session.solo?session.missed.length<3:state.score>state.rival,session.missed,state.score,state.total,state.rival,state.receipt);
        }
        const again=find('.rematch');
        if(!again || state.ended) {
          again?.remove();
          stop(session);
          return;
        }
        again.disabled=!!state.again;
        again.textContent=state.again?'Waiting for rematch…':state.rivalAgain?'Accept rematch':'Rematch';
      }
    } catch(error) {
      if(current!==session) return;
      if([400,401,403,404,409,410].includes(error.status)|| ++session.failures>16) {
        if(session.result) {
          find('.rematch')?.remove();
          stop(session);
          return;
        }
        return interrupted(session);
      }
      const status=find('.live')||find('[role=status]');
      if(status) status.textContent='Reconnecting…';
    } finally {
      if(current===session && (!session.solo||!session.started)) {
        const delay=session.failures?Math.min(10000,1000*session.failures):session.started?1500:session.round?100:2000;
        session.timer=setTimeout(()=>poll(session),delay);
      }
    }
  }
  function result(win,misses,score,total,rival=null,receipt) {
    const multi=rival!==null;
    const draw=rival===score;
    const title=draw?'Draw!':multi?(win?'You Win!':'You Lose!'):(win?'Victory!':'Game Over!');
    const coins=receipt?.delta??GameRewards.meteor(multi,draw?'draw':win?'win':'loss');
    const avatar=(name,id,points,leader)=>`<div>${leader?'<i class="crown" aria-label="Winner">♛</i>':''}
      ${sprite(id)}<b>${name}</b><strong><span>★</span> ${points}</strong></div>`;
    view('space final summary'+(multi?' multiplayer':''),logo+`
      <div class="champ">${face(draw?'peek':win?'victor':'tears')}</div>
      <h1>${title}</h1>
      <div class="board">
      ${multi?`<div class="versus">${avatar('You',3,score,score>rival)}<em>VS</em>${avatar('Opponent',4,rival,rival>score)}</div>`:
        `<b class="badge">Single</b><div class="prize">${win?'🏆':'💔'}</div>
        <div class="points">Score<strong>${score}/${total}</strong></div>
        <p class="stats"><span>✅ ${score}</span><span>❌ ${misses.length}</span><span>🎯 ${Math.round(score/total*100)}%</span></p>`}
        <div class="reward"><b>🎁 ${draw?'Draw':win?'Reward':'Penalty'}</b><strong>${GameRewards.signed(coins)} coins</strong></div>
        <small>${receipt?(receipt.practice?'Short round · Practice only':'Wallet balance · '+receipt.balance+(receipt.delta!==receipt.nominal?' · No debt':'')):'Preview only · No coins changed'}</small>
        ${misses.length?'<details><summary>Review words</summary>'+misses.map(w=>escape(w.word)+' · '+escape(w.meaning)).join('<br>')+'</details>':''}
      </div>
      <button class="home" aria-label="Home">⌂</button>
      ${multi&&current?.round?'<button class="rematch">Rematch</button>':''}
      ${multi&&guestRoom?'':'<button class="again">'+(multi?'New room':'↻ Play again')+'</button>'}`);
    find('.home').onclick=home;
    if(find('.again')) find('.again').onclick=multi?()=>lobby():single;
    const rematch=find('.rematch');
    if(rematch) rematch.onclick=async ()=>{
      const session=current;
      rematch.disabled=true;
      rematch.textContent='Waiting for rematch…';
      try {
        const state=await request(session,'rematch');
        if(state.closed) rematch.remove();
      } catch {
        rematch.textContent='Try rematch again';
        rematch.disabled=false;
      }
    };
  }
  function play(session=null,deck=buildRound(Practice.pool()),index=0) {
    const missed = session?.missed||[];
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
        ${session?'<div class="live">'+(session.solo?'Single':'1v1')+'</div>':''}${preview}<div class="target">
          <div class="rock">
          ${sprite(2)}
          <div class="prompt">${gap?'<small>'+q.entry.meaning+'</small>':''}${q.prompt}</div>
          ${gap?'<form class="spell"><input required maxlength="80" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Spell the word" placeholder="Type the word"><button>Fire</button></form>':
          '<div class="choices">'+q.options.map((x,i)=>'<button><b>'+'ABCD'[i]+'.</b>'+x+'</button>').join('')+'</div>'}
          </div>
          <div class="notice" role="status">${gap?'Type the missing letters or the full word':'Choose the translation · 1–'+q.options.length}</div>
        </div>
        <div class="ship">${sprite(0)}</div>`,()=>{leave();home();});
      if(session?.score) find('.live').textContent=session.score;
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
          session.sending=true;
          try {
            const state=await submit(session,index,text??q.options[i]);
            if(current!==session) return;
            if(state.closed) return interrupted(session);
            session.receipt=state.receipt;
            correct=state.feedback.correct;
            q.answer=state.feedback.answer;
            q.entry=state.feedback;
            showScore(session,state);
            saveRoom(session);
          } catch {
            if(current===session) {
              // Recover the authoritative question index even if the response was lost.
              session.started=false;
              find('.notice').textContent='Reconnecting…';
              if(session.solo) session.timer=setTimeout(()=>poll(session),900);
            }
            return;
          } finally {session.sending=false;}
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
        if(!correct) {
          find('.ship').innerHTML=sprite(1);
          const rock=find('.rock');
          const drop=find('.ship').getBoundingClientRect().top-rock.getBoundingClientRect().bottom;
          rock.style.setProperty('--drop',Math.max(0,drop+10)+'px');
        }
        screen.classList.add(correct?'blast':'impact');
        find('.notice').innerHTML=`${correct?'⭐ +1':'−1 ❤️'} · ${escape(q.entry.word)} — ${escape(q.entry.meaning)}
          <button>${done?'Results':'Next'} ▶</button>`;
        const next=find('.notice button');
        next.onclick=()=>{
          if(!done) return question();
          if(!session) return result(missed.length<3,missed,index-missed.length,deck.length);
          if(session.solo) {
            stop(session);
            return result(missed.length<3,missed,index-missed.length,deck.length,null,session.receipt);
          }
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
  return {online,savedRoom,menu,enter,view,find,sprite,back,logo,escape,screen};
})();
