// Emergency Help - script.js
const phoneInput = document.getElementById('phone');
const saveBtn = document.getElementById('saveContact');
const savedContactEl = document.getElementById('savedContact');
const callBtn = document.getElementById('callBtn');
const smsBtn = document.getElementById('smsBtn');
const voiceBtn = document.getElementById('voiceBtn');
const helpCircle = document.getElementById('helpCircle');
const customMsg = document.getElementById('customMsg');
const heroMessage = document.getElementById('heroMessage');
const liveStatus = document.getElementById('liveStatus');

const STORAGE_KEY = 'emergencyContact';

function announce(text){
  if(liveStatus) liveStatus.textContent = text;
}

function loadContact(){
  const saved = localStorage.getItem(STORAGE_KEY);
  if(saved){
    phoneInput.value = saved;
    savedContactEl.textContent = `Saved: ${saved}`;
  } else {
    savedContactEl.textContent = 'No contact saved';
  }
}

function saveContact(){
  const val = phoneInput.value.trim();
  if(!val){
    announce('Enter a phone number to save');
    phoneInput.focus();
    return;
  }
  localStorage.setItem(STORAGE_KEY, val);
  savedContactEl.textContent = `Saved: ${val}`;
  announce('Emergency contact saved');
}

function getNumber(){
  return localStorage.getItem(STORAGE_KEY) || phoneInput.value.trim();
}

function confirmAndNavigate(url, intent){
  const proceed = confirm(`${intent} ${url.replace(/^[^0-9+]*/,'')}. Continue?`);
  if(!proceed) return;
  try{ window.location.href = url; } catch(e){
    announce('Unable to open the app on this device');
    alert('Action not available on this device');
  }
}

function callNumber(){
  const n = getNumber();
  if(!n){ announce('No phone number set'); return }
  const url = `tel:${n}`;
  confirmAndNavigate(url,'Call');
}

function sendSMS(){
  const n = getNumber();
  if(!n){ announce('No phone number set'); return }
  const body = encodeURIComponent('I need help. Please respond.');
  const url = `sms:${n}?body=${body}`;
  confirmAndNavigate(url,'Send SMS to');
}

function getPreferredVoice(){
  const lang = navigator.language || 'en-US';
  const voices = window.speechSynthesis.getVoices() || [];
  // try to pick a natural-sounding voice for the user's language
  let v = voices.find(x=>x.lang && x.lang.startsWith(lang.split('-')[0]));
  if(!v) v = voices.find(x=>/en-?/.test(x.lang));
  return v || voices[0] || null;
}

function speakAlert(){
  const msg = (customMsg && customMsg.value.trim()) || 'I need help. Please send assistance to my location.';
  announce('Voice alert: ' + (msg.length>40? msg.slice(0,40)+'…':msg));
  if('vibrate' in navigator){ navigator.vibrate && navigator.vibrate([300,120,300]); }

  if('speechSynthesis' in window){
    const synth = window.speechSynthesis;
    try{
      synth.cancel();
      const u = new SpeechSynthesisUtterance(msg);
      u.lang = navigator.language || 'en-US';
      u.rate = 1;
      u.pitch = 1;
      u.volume = 1;
      const voice = getPreferredVoice();
      if(voice) u.voice = voice;
      u.onstart = ()=>{ if(heroMessage) heroMessage.textContent = 'Speaking…'; voiceBtn.disabled = true; if(helpCircle) helpCircle.disabled = true; };
      u.onend = ()=>{ if(heroMessage) heroMessage.textContent = ''; voiceBtn.disabled = false; if(helpCircle) helpCircle.disabled = false; };
      synth.speak(u);
    }catch(e){ announce('Voice alert failed'); alert(msg); }
  } else {
    alert(msg);
  }
}

// Event bindings
saveBtn.addEventListener('click', saveContact);
callBtn.addEventListener('click', (e)=>{ e.preventDefault(); callNumber(); });
smsBtn.addEventListener('click', (e)=>{ e.preventDefault(); sendSMS(); });
voiceBtn.addEventListener('click', ()=>speakAlert());
if(helpCircle) helpCircle.addEventListener('click', ()=>{
  // big natural action: speak the alert and show a friendly message
  if(customMsg && customMsg.value.trim()) heroMessage.textContent = customMsg.value.trim();
  speakAlert();
  setTimeout(()=>{ heroMessage.textContent = ''; }, 5000);
});

// Ensure speech voices are loaded (Chrome may load them asynchronously)
if(window.speechSynthesis){
  window.speechSynthesis.onvoiceschanged = ()=>{ /* voices loaded */ };
}

// Keyboard shortcut: Shift + E triggers voice alert
document.addEventListener('keydown', (e)=>{
  if(e.key.toLowerCase() === 'e' && e.shiftKey){
    speakAlert();
  }
});

// Initialize
loadContact();

// Onboarding modal logic
const onboard = document.getElementById('onboard');
const gotIt = document.getElementById('gotIt');
const infoBtn = document.getElementById('infoBtn');

function showOnboard(){
  if(onboard) onboard.classList.add('show');
}
function hideOnboard(){
  if(onboard) onboard.classList.remove('show');
  localStorage.setItem('onboardSeen','1');
}

if(!localStorage.getItem('onboardSeen')){
  // show onboarding on first visit
  setTimeout(showOnboard, 300);
}

if(gotIt) gotIt.addEventListener('click', hideOnboard);
if(infoBtn) infoBtn.addEventListener('click', showOnboard);

