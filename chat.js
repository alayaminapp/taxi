/** دردشة الرحلة بين الراكب والكابتن. طبقة مستقلة حتى ما يمسحها إعادة رسم الشاشة. */
import { collection, addDoc, query, orderBy, limitToLast, onSnapshot, serverTimestamp }
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { db } from './src/services/firebase.js';

let orderId = null, uid = null, role = null, unsub = null, box = null;
let msgs = [], seen = new Set(), unread = 0, refresh = () => {}, alertUser = () => {};

const QUICK = {
  customer: ['أنا ناطرك', 'وينك؟', 'دقيقة وبنزل'],
  driver: ['أنا بالطريق', 'وصلت', 'وين واقف بالضبط؟']
};

export const chatButton = () =>
  `<button class="btn ghost" data-act="chat">💬 دردشة${unread ? ` (${unread} جديدة)` : ''}</button>`;

export function syncChat(order, user, userRole, onChange, onMessage) {
  const active = order && user && ['accepted', 'ontrip'].includes(order.status);
  if (!active) return stopChat();
  refresh = onChange; alertUser = onMessage;
  if (order.id === orderId) return;
  stopChat();
  orderId = order.id; uid = user.uid; role = userRole;
  const q = query(collection(db, 'orders', orderId, 'messages'), orderBy('createdAt'), limitToLast(100));
  unsub = onSnapshot(q, snap => {
    msgs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const fresh = msgs.filter(m => m.senderId !== uid && !seen.has(m.id));
    if (box) { msgs.forEach(m => seen.add(m.id)); unread = 0; draw(); return; }
    if (fresh.length > 0 && fresh.length !== unread) alertUser('وصلتك رسالة جديدة');
    unread = fresh.length;
    refresh();
  }, e => {
    console.error(e);
    unsub = null; orderId = null;   // حتى يعيد المحاولة بالرسم الجاي
  });
}

export function stopChat() {
  if (unsub) unsub();
  unsub = null; orderId = null; msgs = []; seen = new Set(); unread = 0;
  close();
}

function close() { if (box) box.remove(); box = null; }

export function openChat() {
  if (!orderId || box) return;
  box = document.createElement('div');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'دردشة الرحلة');
  box.style.cssText = 'position:fixed;inset:0;height:100dvh;z-index:9999;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';
  box.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--panel);border-bottom:1px solid var(--line)">
      <b style="flex:1">${role === 'driver' ? 'دردشة مع الراكب' : 'دردشة مع الكابتن'}</b>
      <button type="button" class="btn ghost" data-c="close">إغلاق</button>
    </div>
    <div data-c="list" style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px"></div>
    <div data-c="quick" style="display:flex;gap:6px;overflow-x:auto;padding:6px 12px;flex:none"></div>
    <div style="display:flex;gap:8px;padding:8px 12px;background:var(--panel)">
      <input data-c="text" maxlength="300" placeholder="اكتب رسالتك" autocomplete="off">
      <button type="button" class="btn" data-c="send">إرسال</button>
    </div>`;
  const el = n => box.querySelector(`[data-c="${n}"]`);
  const input = el('text');
  const sendTyped = () => { const t = input.value.trim(); if (t) { input.value = ''; send(t); } };
  el('close').onclick = () => { close(); refresh(); };
  el('send').onclick = sendTyped;
  input.onkeydown = e => { if (e.key === 'Enter') sendTyped(); };
  (QUICK[role] || []).forEach(t => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn ghost'; b.style.flex = 'none'; b.textContent = t;
    b.onclick = () => send(t);
    el('quick').appendChild(b);
  });
  document.body.appendChild(box);
  msgs.forEach(m => seen.add(m.id)); unread = 0;
  draw(); refresh();
}

function send(text) {
  addDoc(collection(db, 'orders', orderId, 'messages'), { senderId: uid, text: text.slice(0, 300), createdAt: serverTimestamp() })
    .catch(e => { console.error(e); alertUser('ما انبعتت الرسالة، جرّب تاني.'); });
}

function draw() {
  const list = box.querySelector('[data-c="list"]');
  list.textContent = msgs.length ? '' : 'ما في رسائل بعد. ابعت أول رسالة.';
  msgs.forEach(m => {
    const mine = m.senderId === uid, d = document.createElement('div');
    d.textContent = m.text;   // نص فقط، بدون HTML
    d.style.cssText = `max-width:80%;padding:9px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;align-self:${mine ? 'flex-start' : 'flex-end'};background:${mine ? 'var(--taxi)' : 'var(--panel)'};color:${mine ? 'var(--taxi-ink)' : 'var(--ink)'}`;
    list.appendChild(d);
  });
  list.scrollTop = list.scrollHeight;
}
