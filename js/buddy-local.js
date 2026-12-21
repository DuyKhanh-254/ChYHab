'use strict';

// Only the full application loads this adapter. The online demo has no coach.
const BuddyLocal=['http://127.0.0.1:8769','http://localhost:8769'].includes(location.origin)
  ? async (role,chat,signal)=>{
    const reply=await fetch('/coach',{method:'POST',redirect:'error',signal,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({role,topic:chat.topic,words:chat.words,messages:chat.messages.slice(-6)})});
    if(!reply.ok) throw Error();
    const response=await reply.json();
    return response.skipped ? null : response.text;
  } : null;
