const canvas = document.getElementById("scratchCanvas");
const ctx = canvas.getContext("2d");

const promoCodeEl = document.getElementById("promoCode");
const promoDescEl = document.getElementById("promoDesc");
const statusText = document.getElementById("statusText");
const copyBtn = document.getElementById('copyBtn');

let promo = null;
let revealed = false;

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  drawCover();
}

window.addEventListener("resize", resizeCanvas);

// Draw grey cover
function drawCover() {
  ctx.globalCompositeOperation = "source-over";
  // draw a metallic gradient overlay on the canvas so destination-out clears to reveal the reward beneath
  const g = ctx.createLinearGradient(0, 0, canvas.width, 0);
  g.addColorStop(0, '#e9e7eb');
  g.addColorStop(0.5, '#d1d5db');
  g.addColorStop(1, '#e9e7eb');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Reveal promo actions
function revealPromo() {
  if (revealed) return;
  revealed = true;
  localStorage.setItem("revealed", "true");
  // show promo only inside the scratch card (reward area)
  promoCodeEl.textContent = promo.code;
  promoDescEl.textContent = promo.description;
  // show external description and copy button (below card) like the mockup
  statusText.hidden = false;
  statusText.textContent = '🎉 ' + promo.description;
  statusText.style.color = '#f1f1f1';
  copyBtn.hidden = false;
  // clear overlay fully
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// simple auto-scratch (fills many circles quickly)
function autoScratch() {
  ctx.globalCompositeOperation = 'destination-out';
  let x = 0, y = 0;
  const step = Math.max(24, Math.round(canvas.width / 12));
  const r = Math.max(18, Math.round(step / 1.6));
  const id = setInterval(()=>{
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    x += step; if(x>canvas.width){ x = 0; y += step; }
    if(y>canvas.height){ clearInterval(id); revealPromo(); }
  }, 18);
}

// Manual scratch with pointer events
let drawing = false;
function startDraw(ev){ drawing = true; draw(ev); }
function endDraw(){ drawing = false; checkRevealAmount(); }
function draw(ev){ if(!drawing) return; const rect = canvas.getBoundingClientRect(); const x = (ev.clientX||ev.touches[0].clientX) - rect.left; const y = (ev.clientY||ev.touches[0].clientY) - rect.top; ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x,y,28,0,Math.PI*2); ctx.fill(); }

canvas.addEventListener('pointerdown', (e)=>{ canvas.setPointerCapture(e.pointerId); startDraw(e); });
canvas.addEventListener('pointermove', draw);
canvas.addEventListener('pointerup', (e)=>{ canvas.releasePointerCapture(e.pointerId); endDraw(); });
canvas.addEventListener('pointercancel', endDraw);

// Measure cleared area to auto reveal
function checkRevealAmount(){
  try{
    const image = ctx.getImageData(0,0,canvas.width,canvas.height);
    let cleared = 0;
    for(let i=3;i<image.data.length;i+=4){ if(image.data[i] === 0) cleared++; }
    const ratio = cleared / (canvas.width*canvas.height);
    if(ratio > 0.38) revealPromo();
  }catch(e){ /* cross-origin safety: fallback not necessary here */ }
}

// Copy button
copyBtn.addEventListener('click', ()=>{
  if(!promo) return;
  navigator.clipboard && navigator.clipboard.writeText(promo.code);
  copyBtn.textContent = 'Copied!';
  setTimeout(()=> copyBtn.textContent = 'Copy promo code', 2000);
});

// Load promo from JSON
fetch("data.json")
  .then(res => res.json())
  .then(data => {
    const wasRevealed = localStorage.getItem("revealed") === "true";

    if (wasRevealed) {
      // If previously revealed -> start fresh: choose a new promo and clear revealed flag
      localStorage.removeItem("promo");
      localStorage.removeItem("revealed");
    }

    promo = JSON.parse(localStorage.getItem("promo")) || data[Math.floor(Math.random() * data.length)];
    localStorage.setItem("promo", JSON.stringify(promo));

    // If user hasn't revealed, mask the code and show placeholder text
    const alreadyRevealed = localStorage.getItem('revealed') === 'true';
    if(alreadyRevealed){
      // per requirement: if previously revealed, a new promo should be selected
      // but if somehow revealed remains true, show promo only inside the card
      revealed = true;
      promoCodeEl.textContent = promo.code;
      promoDescEl.textContent = promo.description;
      statusText.hidden = true;
      copyBtn.hidden = true;
    } else {
      revealed = false;
      promoCodeEl.textContent = '******';
      promoDescEl.textContent = '';
      statusText.hidden = false;
      copyBtn.hidden = true;
    }

    resizeCanvas();
  });

// Tap to open (quick full reveal for accessibility)
canvas.addEventListener('click', ()=>{ if(!revealed) autoScratch(); });
