/* Scrip.js - GAMER (Login/Register pro, animaciones, protecciones) */

/* -------------------------
   CONFIG
   ------------------------- */
const CONFIG = {
  yapeNumber: '+51 908 768 528',
  yapeQrPath: 'Imagenes/PAGO DE MI YAPE.jpg',
  paypalLink: 'https://www.paypal.me/VladimirHuayna',
  sessionTTLms: 1000 * 60 * 60 * 24
};

/* -------------------------
   UTILIDADES
   ------------------------- */
function $(sel){ return document.querySelector(sel); }
function $all(sel){ return Array.from(document.querySelectorAll(sel)); }
function randId(len=24){ const chars='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; let s=''; for(let i=0;i<len;i++) s+=chars[Math.floor(Math.random()*chars.length)]; return s; }
function now(){ return Date.now(); }

/* -------------------------
   AUDIO (desactivado)
   ------------------------- */
function playClick(){ /* audio desactivado */ }

/* -------------------------
   LOCALSTORAGE: USERS + AUTH
   ------------------------- */
function _getUsers(){ try{ return JSON.parse(localStorage.getItem('ps_users')||'{}'); }catch(e){ return {}; } }
function _saveUsers(obj){ localStorage.setItem('ps_users', JSON.stringify(obj)); }

function setAuth(user){
  const token = randId(32);
  const exp = now() + (CONFIG.sessionTTLms);
  localStorage.setItem('ps_auth', JSON.stringify({ user, token, exp }));
}
function getAuth(){
  try { return JSON.parse(localStorage.getItem('ps_auth')||'null'); } catch(e){ return null; }
}
function clearAuth(){ localStorage.removeItem('ps_auth'); }

function isAuthed(){
  const a = getAuth();
  if(!a || !a.user || !a.token || !a.exp) return false;
  if(now() > a.exp){ clearAuth(); return false; }
  return true;
}

function requireAuth(redirectTo='login.html'){
  if(!isAuthed()){
    window.location.href = redirectTo;
    return false;
  }
  return true;
}

/* -------------------------
   REGISTER (formRegister)
   ------------------------- */
const regForm = document.getElementById('formRegister');
if(regForm){
  regForm.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const user = (document.getElementById('regUser').value||'').trim();
    const pass = document.getElementById('regPass').value || '';
    const pass2= document.getElementById('regPass2').value || '';
    const email= (document.getElementById('regEmail')||{value:''}).value.trim();
    const msgEl = document.getElementById('regMsg');

    if(!user || !pass){ if(msgEl) msgEl.textContent='Usuario y contraseña requeridos'; return; }
    if(pass !== pass2){ if(msgEl) msgEl.textContent='Contraseñas no coinciden'; return; }
    if(user.length < 3 || pass.length < 6){ if(msgEl) msgEl.textContent='Usuario min 3 chars y pass min 6 chars'; return; }

    const users = _getUsers();
    if(users[user]){ if(msgEl) msgEl.textContent='Usuario ya existe'; return; }

    users[user] = { pass: btoa(pass), email: email || '', created: now() };
    _saveUsers(users);

    if(msgEl) msgEl.textContent = 'Cuenta creada. Redirigiendo a iniciar sesión...';
    setTimeout(()=>{ window.location.href = 'login.html'; }, 900);
  });
}

/* -------------------------
   LOGIN (formLogin)
   ------------------------- */
const loginForm = document.getElementById('formLogin');
if(loginForm){
  loginForm.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const user = (document.getElementById('loginUser').value||'').trim();
    const pass = document.getElementById('loginPass').value || '';
    const msgEl = document.getElementById('loginMsg');

    if(!user || !pass){ if(msgEl) msgEl.textContent = 'Credenciales requeridas'; return; }

    const users = _getUsers();
    if(!users[user]){ if(msgEl) msgEl.textContent = 'Usuario no encontrado'; return; }
    if(users[user].pass !== btoa(pass)){ if(msgEl) msgEl.textContent = 'Contraseña incorrecta'; return; }

    setAuth(user);
    if(msgEl) msgEl.textContent = 'Bienvenido ' + user;
    setTimeout(()=>{ window.location.href = 'productos.html'; }, 700);
  });
}

/* -------------------------
   NAV AUTH UI (show logout)
   ------------------------- */
function updateAuthUI(){
  const auth = getAuth();
  const logoutIds = ['logoutLink','logoutLinkReg','logoutLinkLogin','logoutLinkProducts','logoutLinkRefs','logoutLinkContact','logoutLinkPay','logoutLinkProd'];
  logoutIds.forEach(id=>{
    const el = document.getElementById(id);
    if(!el) return;
    if(auth && auth.user){
      el.style.display = 'inline-block';
      el.textContent = `Cerrar sesión (${auth.user})`;
      el.onclick = () => { clearAuth(); window.location.href = 'login.html'; };
    } else {
      el.style.display = 'none';
    }
  });
}

/* -------------------------
   PRODUCT CARD TILT
   ------------------------- */
$all('.product-card').forEach(card=>{
  card.style.transformStyle = 'preserve-3d';
  card.addEventListener('mousemove', e=>{
    const rect = card.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = rect.width/2, cy = rect.height/2;
    const rx = (my - cy) / cy;
    const ry = (mx - cx) / cx;
    const tiltX = rx * 6;
    const tiltY = ry * -6;
    card.style.transition = 'transform 0.08s linear';
    card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(8px)`;
  });
  card.addEventListener('mouseleave', ()=>{ card.style.transform = ''; card.style.transition = 'transform 0.35s ease'; });
});

/* -------------------------
   HOVER glow
   ------------------------- */
$all('.btn-primary, .btn-outline, .nav-link').forEach(el=>{
  el.addEventListener('mouseenter', ()=> el.classList.add('g-hover'));
  el.addEventListener('mouseleave', ()=> el.classList.remove('g-hover'));
});

/* -------------------------
   PAYMENT MODAL
   ------------------------- */
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');

if(modalClose) modalClose.addEventListener('click', ()=>{ if(modal) modal.classList.add('hidden'); });

function openPaymentModal(method, productId){
  if(!modal || !modalBody) return;
  modal.classList.remove('hidden');

  let html = `<div style="text-align:center">`;
  
  if(method === 'yape'){
    html += `<h3 style="color:#ffd">Pagar con Yape</h3>`;
    html += `<img src="${CONFIG.yapeQrPath}" alt="Yape QR" style="width:220px;border-radius:12px;border:2px solid rgba(255,255,255,0.06);margin:10px auto;display:block">`;
    html += `<p style="font-size:16px;color:#fff">Número: <b style="color:#bff">${CONFIG.yapeNumber}</b></p>`;
    html += `<p style="font-size:14px;color:#ddd">Escanea el QR o transfiere y luego notifica</p>`;
    html += `<button class="btn-primary" onclick="confirmPay('Yape','${productId}')">Notificar pago</button>`;
  } else if(method === 'paypal'){
    html += `<h3 style="color:#ffd">Pagar con PayPal</h3>`;
    html += `<p style="color:#ddd">Serás redirigido a PayPal.</p>`;
    html += `<p style="margin:12px 0"><a class="btn-primary" href="${CONFIG.paypalLink}" target="_blank" rel="noreferrer">Ir a PayPal</a></p>`;
    html += `<p style="font-size:13px;color:#bbb">Después confirma aquí si pagaste.</p>`;
    html += `<button class="btn-primary" onclick="confirmPay('PayPal','${productId}')">Confirmar pago</button>`;
  } else if(method === 'pichincha'){
    html += `<h3 style="color:#ffd">Pago Banco Pichincha</h3>`;
    html += `<p style="margin-top:10px;text-align:center;">`;
    html += `Realiza tu transferencia al Banco Pichincha Ecuador.<br><br>`;
    html += `<b>Cuenta:</b> 2210154765<br>`;
    html += `<b>Titular:</b> Evelin Parraga<br>`;
    html += `<b>Tipo:</b> Ahorros`;
    html += `</p>`;
    html += `<a href="https://wa.me/51902054962" target="_blank" class="btn-primary" style="display:block;text-align:center;margin-top:10px;">Enviar comprobante</a>`;
  } else if(method === 'ff'){ // <-- NUEVO MÉTODO Free Fire
    html += `<h3 style="color:#ffd">Pagar con Diamantes FF</h3>`;
    html += `<p style="font-size:16px;color:#fff">Envía diamantes Por Pagostore al ID: 2015530736<b style="color:#bff">2015530736</b></p>`;
    html += `<p style="font-size:14px;color:#ddd">Después notifica tu pago al WhatsApp</p>`;
    html += `<a href="https://wa.me/51902054962" target="_blank" class="btn-primary" style="display:block;text-align:center;margin-top:10px;">Notificar pago</a>`;
  } else {
    html += `<p>Método no disponible</p>`;
  }

  html += `</div>`;
  modalBody.innerHTML = html;
}


$all('.buy-btn, .payment-btn').forEach(btn=>{
  btn.addEventListener('click', (ev)=>{
    const method = btn.dataset.method || btn.dataset.pay;
    const card = btn.closest('.product-card');
    const pid = card ? (card.dataset.id || card.getAttribute('data-id') || 'producto') : 'producto';
    openPaymentModal(method, pid);
  });
});

function confirmPay(method, productId){
  if(!modalBody) return;
  modalBody.innerHTML = `<div style="text-align:center;color:#fff"><h3>Gracias</h3><p>Pago recibido (notificado) via ${method}.</p><p>Producto: <b>${productId}</b></p></div>`;
  setTimeout(()=>{ if(modal) modal.classList.add('hidden'); }, 1400);
}

window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape'){ if(modal) modal.classList.add('hidden'); } });
window.addEventListener('click', (ev)=>{
  if(ev.target && ev.target.classList && ev.target.classList.contains('modal')){ if(modal) modal.classList.add('hidden'); }
});

/* -------------------------
   AUTORUN / PAGE PROTECTIONS
   ------------------------- */
window.addEventListener('load', ()=>{
  const protectedPages = ['productos.html','referencias.html','metodos.html','contacto.html','productos.htm','referencias.htm','metodos.htm','contacto.htm'];
  const current = (window.location.pathname.split('/').pop() || '').toLowerCase();
  if(protectedPages.includes(current)){
    requireAuth('login.html');
  }
  updateAuthUI();
});

/* -------------------------
   SMALL: Expose for console debugging
   ------------------------- */
window.__PS = {
  getUsers: _getUsers,
  getAuth,
  setAuth,
  clearAuth,
  requireAuth
}; 