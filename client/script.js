console.log("script.js loaded");

const messagesEl = document.getElementById('messages');
const statusEl = document.getElementById('status');
const statusDot = statusEl.querySelector('.dot');
const statusLabel = statusEl.querySelector('.label');
const inputEl = document.getElementById('input');

let socket;
function initSocket(){
  socket = new WebSocket('ws://localhost:3001');

  socket.onopen = () => {
    setStatus('connected','Connected');
    inputEl.disabled = false;
    inputEl.focus();
  };

  socket.onmessage = (event) => {
    appendMessage('received', String(event.data));
  };

  socket.onerror = (err) => {
    console.error('WebSocket error', err);
    setStatus('error','Error');
  };

  socket.onclose = () => {
    setStatus('disconnected','Disconnected');
    inputEl.disabled = true;
  };
}

initSocket();

function setStatus(state, text){
  statusDot.className = 'dot ' + state;
  statusLabel.innerText = text;
}

function escapeHtml(str){
  return str.replace(/[&<>"']/g, function(ch){
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[ch];
  });
}

function formatTime(d){
  return d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
}

function appendMessage(type, text){
  const wrapper = document.createElement('div');
  wrapper.className = 'message ' + type;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = `${escapeHtml(text)}<time>${formatTime(new Date())}</time>`;
  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  // hide empty note
  const empty = document.querySelector('.empty');
  if(messagesEl.children.length) empty.style.display = 'none';
}

function sendMessage(){
  const text = inputEl.value.trim();
  if(!text) return;
  appendMessage('sent', text);
  if(socket && socket.readyState === WebSocket.OPEN){
    socket.send(text);
  } else {
    appendMessage('system', 'Message not sent — socket not connected');
  }
  inputEl.value = '';
  inputEl.focus();
}

// send on Enter (Shift+Enter for newline)
inputEl.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter' && !e.shiftKey){
    e.preventDefault();
    sendMessage();
  }
});

// reconnect when clicking status label
statusLabel.addEventListener('click', ()=>{
  if(!socket || socket.readyState === WebSocket.CLOSED){
    setStatus('connecting','Reconnecting...');
    initSocket();
  }
});

