'use strict';

const Buddy = (() => {
  const {view,find,sprite,back,logo,escape,screen}=Arcade;
  const modes=[
    ['Friend',5,'👥','Chat like a close friend!','Hobbies|Daily Life|Food & Drinks|Travel|Movies & Shows|Music|Plans & Hangouts|Personal Stories','🎮 ☕ 🍔 ✈️ 🎬 🎧 📅 📖'],
    ['Crush',5,'💗','Unavailable'],
    ['Work',8,'💼','Practice professional conversations!','Workplace Small Talk|Meetings|Work Projects|Teamwork|Deadlines|Presentations|Business Trips|Career Goals','☕ 🗓️ 💻 🤝 ⏰ 📊 🛫 🎯'],
    ['Classmate',6,'🎓','Talk about study, assignments and campus life!','School Life|Assignments|Exams|Group Projects|Study Tips|Hobbies|Plans & Hangouts|Future Plans','📖 📝 🎯 👥 💡 🎮 📅 🚀'],
    ['Mentor',7,'💡','Get guidance on topics you choose!','Daily Conversations|Making Friends|Travel|Job Interviews|Workplace Communication|Presentations|Expressing Opinions|Shopping & Dining','💬 🤝 ✈️ 💼 💻 📊 🗣️ 🛍️']
  ];
  const themes=['🌿','☁️','🌙','🌴','🍁','⛄','🌸','🌷','🐠'];
  let mode,profile,chat,key;
  const avatar=()=>sprite(mode[1]);
  function save() {
    try {localStorage.setItem(key,JSON.stringify(profile));}
    catch {window.alert('Storage unavailable. This chat is temporary.');}
  }
  function start() {
    view('garden intro',back+logo+sprite(5)+'<h1>ChyBuddy</h1><button class="orange">💬　Start Chat　▶</button>');
    find('.orange').onclick=roles;
  }
  function roles() {
    view('garden roles',back+logo+sprite(5)+`<h1>ChyBuddy</h1><strong class="banner">🌼 CHOOSE A MODE 🌼</strong>
      <p>Pick a role for ChyChy · Scripted demo</p>`+
      modes.map(([name,id,icon,desc],i)=>`<button class="role" ${i===1?'disabled':''}>${sprite(id)}<span><strong>${icon} ${name.toUpperCase()}</strong>${desc}</span>❯</button>`).join(''),start);
    screen.querySelectorAll('.role').forEach((button,i)=>button.onclick=()=>{
      mode=modes[i];
      key='chybuddy.v1.'+mode[0];
      profile={name:'ChyChy',theme:[0,1,7,2,0][i],chats:[]};
      try {
        const stored=JSON.parse(localStorage.getItem(key));
        if(Array.isArray(stored?.chats)) profile=stored;
      } catch {}
      topics();
    });
  }
  function topics() {
    const list=mode[4].split('|').concat('Free Chat');
    const icons=mode[5].split(' ').concat('💬');
    view('garden topics',back+logo+avatar()+`
      <h1>CHOOSE A TOPIC</h1><p>${mode[0]} · Pick a topic to chat about!</p>
      <div class="tiles">${list.map((name,i)=>'<button><b>'+icons[i]+'</b>'+name+'</button>').join('')}</div>
      <form><input autocomplete="off" spellcheck="false" maxlength="70" required placeholder="✏️ TYPE YOUR OWN TOPIC" aria-label="Your topic"><button>➜</button></form>
      ${profile.chats.length?'<button class="history">Archived Chats · '+profile.chats.length+'</button>':''}`,roles);
    screen.querySelectorAll('.tiles button').forEach((b,i)=>b.onclick=()=>begin(list[i]));
    if(find('.history')) find('.history').onclick=archives;
    find('form').onsubmit=e=>{
      e.preventDefault();
      const value=find('input').value.trim();
      if(value) begin(value);
    };
  }
  function begin(topic) {
    const words=Practice.pool().slice(0,2).map(w=>w.word);
    if(words.length<2) {
      sheet('More words needed','<p>Choose at least two learned words.</p><button class="edit">Choose words</button>');
      find('.edit').onclick=()=>{screen.close();Practice.configure(start);};
      return;
    }
    const greeting={
      Friend:'Hey! 👋 What do you like most about ',
      Work:'Good morning. What should we tell the team about ',
      Classmate:'Hey! 🎓 What could we show our class about ',
      Mentor:'Let’s practice giving an opinion. How do you feel about '
    };
    const opening=topic==='Free Chat'?'What’s on your mind today?':greeting[mode[0]]+topic+'?';
    chat={topic,words,turn:0,messages:[]};
    profile.chats.unshift(chat);
    add(opening+'\nTry using: '+words.join(' · '));
    render();
  }
  function add(text,mine=false) {
    chat.messages.push({text,mine,time:new Date().toTimeString().slice(0,5)});
    save();
  }
  function respond(text) {
    add(text,true);
    const answer=' '+text.toLowerCase().replace(/[^a-z-]+/g,' ')+' ';
    const missing=chat.words.filter(w=>!answer.includes(' '+w.toLowerCase()+' '));
    const tip=/\bi am agree\b/i.test(text)?'Say “I agree” instead of “I am agree”.':
      missing.length?'Try adding “'+missing[0]+'”.':'You used both expressions!';
    const retry={
      Friend:'Invite a new friend to join you this weekend.',
      Work:'Now give your manager a one-sentence update.',
      Classmate:'Now pitch your idea to a classmate who missed today’s lesson.',
      Mentor:'Try “I think … because …” to explain your reason to a new listener.'
    };
    if(chat.turn===0) add(tip+'\nTry again · '+retry[mode[0]]);
    else if(chat.turn===1) add(tip+'\nWhat example would you give for '+chat.topic+'?');
    else add(['What would change if you had only five minutes?','How would you explain that to a younger student?','What do you like about that idea?','What would you do differently tomorrow?'][chat.turn%4]);
    chat.turn++;
    save();
    render();
  }
  function render() {
    view('chat theme'+Number(profile.theme),`
      <div class="chatbar">${back}${avatar()}<div><strong>${escape(profile.name)} 💕</strong><br>${mode[0]} · Scripted demo</div><button class="more">•••</button></div>
      <div class="subject">${escape(chat.topic)} · ${escape(chat.words.join(' / '))}</div>
      <div class="messages">${chat.messages.map(m=>`<div class="${m.mine?'mine':'theirs'}">${m.mine?'':avatar()}<div>${escape(m.text)}<small>${escape(m.time)} ${m.mine?'✓✓':''}</small></div></div>`).join('')}</div>
      <form><button type="button" class="plus" aria-label="Stickers">＋</button><input autocomplete="off" spellcheck="false" maxlength="500" placeholder="Type a message" aria-label="Message" required><button aria-label="Send">➤</button></form>`,topics);
    const log=find('.messages');
    log.scrollTop=log.scrollHeight;
    find('form').onsubmit=e=>{
      e.preventDefault();
      const text=find('input').value.trim();
      if(text) {respond(text);find('input').focus();}
    };
    find('.more').onclick=settings;
    find('.plus').onclick=()=>{
      sheet('Stickers', ['🌟','😊','👏','🎉','💡','🌱'].map(x=>'<button class="sticker">'+x+'</button>').join(''));
      screen.querySelectorAll('.sticker').forEach(b=>b.onclick=()=>{
        find('input').value+=b.textContent;
        find('.overlay').remove();
      });
    };
  }
  function sheet(title,html) {
    find('.overlay')?.remove();
    find('.stage').insertAdjacentHTML('beforeend','<div class="overlay"><div class="drawer"><button class="dismiss">×</button><h3>'+title+'</h3>'+html+'</div></div>');
    find('.dismiss').onclick=()=>find('.overlay').remove();
    find('.dismiss').focus();
  }
  function archives() {
    sheet('Archived Chats',profile.chats.map(c=>'<button class="thread">'+escape(c.topic)+' · '+c.messages.length+'</button>').join(''));
    screen.querySelectorAll('.thread').forEach((b,i)=>b.onclick=()=>{chat=profile.chats[i];render();});
  }
  function settings() {
    sheet('Chat settings','<button class="nick">✏️ Change Nickname</button><button class="bg">🌄 Change Background</button><button class="history">📁 Archived Chats</button><button class="delete">🗑 Delete Chat</button>');
    find('.history').onclick=archives;
    find('.nick').onclick=()=>{
      sheet('Change Nickname','<form><input required maxlength="18" aria-label="Nickname"><button>✓</button></form>');
      find('.drawer input').value=profile.name;
      find('.drawer form').onsubmit=e=>{
        e.preventDefault();
        profile.name=find('.drawer input').value.trim()||'ChyChy';
        save();render();
      };
    };
    find('.bg').onclick=()=>{
      let selected=profile.theme;
      sheet('Change Background','<div class="tiles">'+themes.map((x,i)=>'<button class="theme'+i+'" aria-pressed="'+(selected===i)+'">'+x+'</button>').join('')+'</div><button class="orange">Apply</button>');
      screen.querySelectorAll('.tiles button').forEach((b,i)=>b.onclick=()=>{
        find('[aria-pressed=true]').setAttribute('aria-pressed','false');
        b.setAttribute('aria-pressed','true');
        selected=i;
      });
      find('.orange').onclick=()=>{profile.theme=selected;save();render();};
    };
    find('.delete').onclick=()=>{
      sheet('Delete this chat?','<button class="confirm">Delete permanently</button>');
      find('.confirm').onclick=()=>{profile.chats=profile.chats.filter(c=>c!==chat);save();topics();};
    };
  }
  return {start};
})();
