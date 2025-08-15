"use client";

import { useEffect, useRef } from "react";

export default function TetrisEmbed() {
    const hostRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!hostRef.current) return;

        // HTML + CSS dentro del contenedor (sin <html>/<body>)
        const html = `
      <div class="app">
        <div class="topbar">
          <div class="title">Tetris</div>
          <div class="row">
            <button id="btnPause">Pausa</button>
            <button id="btnReset" class="secondary">Reiniciar</button>
          </div>
        </div>

        <div class="wrap">
          <div class="panel game">
            <canvas id="board" width="320" height="640" aria-label="Tablero Tetris" role="img"></canvas>
          </div>
          <aside class="panel sidebar">
            <h3 class="h">Estado</h3>
            <div class="meta">
              <div class="card"><div>Nivel</div><div id="lvl" class="stat">1</div></div>
              <div class="card"><div>Líneas</div><div id="lines" class="stat">0</div></div>
              <div class="card" style="grid-column: span 2;"><div>Puntuación</div><div id="score" class="stat">0</div></div>
            </div>
            <div class="row" style="justify-content:space-between">
              <div>
                <div style="opacity:.8;margin-bottom:6px">Siguiente</div>
                <div id="next" class="next"></div>
              </div>
              <div>
                <div style="opacity:.8;margin-bottom:6px">Reserva</div>
                <div id="hold" class="hold"></div>
              </div>
            </div>

            <div>
              <h3 class="h">Controles</h3>
              <div class="row" style="flex-wrap:wrap; gap:6px 12px; margin-bottom:8px">
                <div class="kbd">← →</div><div>Mover</div>
                <div class="kbd">↑</div><div>Girar</div>
                <div class="kbd">↓</div><div>Descenso</div>
                <div class="kbd">Espacio</div><div>Caída</div>
                <div class="kbd">C</div><div>Reservar</div>
                <div class="kbd">P</div><div>Pausa</div>
              </div>
              <div class="controls">
                <button data-act="left">←</button>
                <button data-act="rotate">⤾</button>
                <button data-act="right">→</button>
                <button data-act="down">↓</button>
                <button data-act="drop">⤓</button>
              </div>
            </div>

            <div class="footer">HTML único. Sin dependencias. Listo para incrustar como página o app web.</div>
          </aside>
        </div>
      </div>
    `;

        const css = `
      :root{ --bg:#0b0f19; --panel:#121829; --grid:#1b2238; --text:#e6eaf2; --muted:#9fb0c2; }
      *{box-sizing:border-box} html,body{height:100%}
      .app{width:min(100vw, 1100px); padding:16px; margin:0 auto; color:var(--text); font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,Arial,sans-serif;}
      .topbar{display:flex; justify-content:space-between; align-items:center; margin-bottom:12px}
      .title{font-size:20px; font-weight:800}
      .wrap{display:grid; grid-template-columns: 1fr 320px; gap:16px}
      .panel{background:linear-gradient(180deg,#0f1530,#0c1228); border:1px solid #1e2a4a; border-radius:16px; box-shadow:0 8px 30px rgba(0,0,0,.35)}
      .game{display:grid; grid-template-columns:1fr; justify-items:center; align-items:center; padding:16px}
      canvas{background:repeating-linear-gradient(0deg,var(--grid) 0 2px,transparent 2px 32px),repeating-linear-gradient(90deg,var(--grid) 0 2px,transparent 2px 32px),#0a1024;border-radius:8px;border:1px solid #2a365e;width:100%;height:auto;image-rendering:pixelated}
      .sidebar{padding:16px; display:grid; gap:16px}
      .h{margin:0; font-weight:700; letter-spacing:.3px}
      .meta{display:grid; grid-template-columns:1fr 1fr; gap:12px}
      .card{background:#0e1733; border:1px solid #20305a; border-radius:12px; padding:12px}
      .stat{font-size:28px; font-weight:800}
      .next, .hold{ display:grid; grid-template-columns:repeat(6, 20px); grid-auto-rows:20px; justify-content:center; gap:2px; }
      .cell{width:20px;height:20px;background:#0b122b;border-radius:3px}
      .controls{display:grid; grid-template-columns: repeat(5, 1fr); gap:8px}
      button{background:#13214a; border:1px solid #2a3a70; color:var(--text); border-radius:10px; padding:10px 8px; font-weight:700; cursor:pointer; transition:transform .04s ease, background .15s ease}
      button:active{transform:translateY(1px)} button.secondary{background:#101a38}
      .row{display:flex; gap:8px; align-items:center}
      .kbd{font:12px/1 mono; background:#0b122b; border:1px solid #22325f; border-bottom-width:3px; padding:2px 6px; border-radius:6px; color:#cfe3ff}
      .footer{font-size:12px;color:var(--muted); text-align:center; opacity:.85}
      @media (max-width: 900px){ .wrap{grid-template-columns: 1fr} .controls{grid-template-columns: repeat(3, 1fr)} }
    `;

        const js = `
      (function(){
    const W=10,H=20,CELL=32;
    const canvas=document.getElementById('board');
    const ctx=canvas.getContext('2d');
    const lvlEl=document.getElementById('lvl');
    const scoreEl=document.getElementById('score');
    const linesEl=document.getElementById('lines');
    const btnPause=document.getElementById('btnPause');
    const btnReset=document.getElementById('btnReset');

    const SHAPES={
      I:[[[0,1],[1,1],[2,1],[3,1]],[[2,0],[2,1],[2,2],[2,3]],[[0,2],[1,2],[2,2],[3,2]],[[1,0],[1,1],[1,2],[1,3]]],
      J:[[[0,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[1,1],[1,2]],[[0,1],[1,1],[2,1],[2,2]],[[1,0],[1,1],[0,2],[1,2]]],
      L:[[[2,0],[0,1],[1,1],[2,1]],[[1,0],[1,1],[1,2],[2,2]],[[0,1],[1,1],[2,1],[0,2]],[[0,0],[1,0],[1,1],[1,2]]],
      O:[[[1,0],[2,0],[1,1],[2,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[2,0],[1,1],[2,1]]],
      S:[[[1,0],[2,0],[0,1],[1,1]],[[1,0],[1,1],[2,1],[2,2]],[[1,1],[2,1],[0,2],[1,2]],[[0,0],[0,1],[1,1],[1,2]]],
      T:[[[1,0],[0,1],[1,1],[2,1]],[[1,0],[1,1],[2,1],[1,2]],[[0,1],[1,1],[2,1],[1,2]],[[1,0],[0,1],[1,1],[1,2]]],
      Z:[[[0,0],[1,0],[1,1],[2,1]],[[2,0],[1,1],[2,1],[1,2]],[[0,1],[1,1],[1,2],[2,2]],[[1,0],[0,1],[1,1],[0,2]]]
    };
    const COLORS={I:'#60e1ff',J:'#4da3ff',L:'#ff9f40',O:'#ffd95e',S:'#7ee787',T:'#c084fc',Z:'#f7768e',X:'#2c3865'};
    const TYPES=Object.keys(SHAPES);

    let grid,piece,hold=null,canHold=true;
    let score=0,lines=0,level=1;
    let dropInterval=1000,dropAcc=0;
    let paused=false,over=false,lastTime=0;   // ← queda aquí UNA sola vez

    let bag=[],nextQueue=[];
    function refillBag(){ bag=[...TYPES].sort(()=>Math.random()-0.5); }
    function nextType(){ if(bag.length===0) refillBag(); return bag.pop(); }
    function ensureQueue(){ while(nextQueue.length<5) nextQueue.push(nextType()); }

    function cells(p){ return SHAPES[p.t][p.rot].map(([cx,cy])=>({x:p.x+cx,y:p.y+cy})); }
    function valid(p){ return cells(p).every(({x,y})=>{ if(y<0) return true; return x>=0&&x<W&&y<H&&!grid[y][x]; }); }
    function clone(p){ return {t:p.t,rot:p.rot,x:p.x,y:p.y}; }

    function updateSide(id,val){
      const el=document.getElementById(id); el.innerHTML='';
      const grid6=Array.from({length:36},()=>0);
      if(val&&val.t) val=val.t;
      if(val){
        const shape=SHAPES[val][0];
        const minx=Math.min(...shape.map(c=>c[0])), maxx=Math.max(...shape.map(c=>c[0]));
        const miny=Math.min(...shape.map(c=>c[1]));
        const offx=Math.floor((6-(maxx-minx+1))/2)-minx;
        const offy=Math.floor((6-(3))/2)-miny;
        shape.forEach(([x,y])=>{ const i=(y+offy)*6+(x+offx); if(i>=0&&i<36) grid6[i]=1; });
      }
      for(let i=0;i<36;i++){ const d=document.createElement('div'); d.className='cell'; if(grid6[i]) d.style.background=COLORS[val]||'#2d3b6e'; el.appendChild(d); }
    }

    function updateUI(){ lvlEl.textContent=level; scoreEl.textContent=score; linesEl.textContent=lines; }

    function drawCell(x,y,c){
      const px=x*CELL,py=y*CELL;
      ctx.fillStyle=c; ctx.fillRect(px+1,py+1,CELL-2,CELL-2);
      ctx.fillStyle='rgba(255,255,255,.08)'; ctx.fillRect(px+1,py+1,CELL-2,6);
      ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(px+1,py+CELL-7,CELL-2,6);
    }

    function draw(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(let y=0;y<H;y++){for(let x=0;x<W;x++){const t=grid[y][x]; if(t) drawCell(x,y,COLORS[t]||'#2c3865');}}
      let ghost=clone(piece); while(valid({...ghost,y:ghost.y+1})) ghost.y++;
      ctx.globalAlpha=.25; for(const {x,y} of cells(ghost)) if(y>=0) drawCell(x,y,COLORS[piece.t]); ctx.globalAlpha=1;
      for(const {x,y} of cells(piece)) if(y>=0) drawCell(x,y,COLORS[piece.t]);
      if(over){ ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle='#fff'; ctx.font='bold 28px system-ui'; ctx.textAlign='center'; ctx.fillText('Juego terminado', canvas.width/2, canvas.height/2-10); ctx.font='16px system-ui'; ctx.fillText('Pulsa Reiniciar para jugar de nuevo', canvas.width/2, canvas.height/2+18); }
    }

    function clearLines(){
      let cleared=0;
      for(let y=H-1;y>=0;y--){ if(grid[y].every(Boolean)){ grid.splice(y,1); grid.unshift(Array(W).fill(null)); cleared++; y++; } }
      if(cleared){ const scores=[0,40,100,300,1200]; score+=scores[cleared]*level; lines+=cleared; if(lines>=level*10){ level++; dropInterval=Math.max(120,1000-(level-1)*70); } updateUI(); }
    }

    function place(){ for(const {x,y} of cells(piece)){ if(y<0){ over=true; paused=true; } else grid[y][x]=piece.t; } canHold=true; clearLines(); piece=spawn(); if(!valid(piece)){ over=true; paused=true; } }
    function hardDrop(){ while(valid({...piece,y:piece.y+1})) piece.y++; place(); }
    function softDrop(){ if(valid({...piece,y:piece.y+1})) piece.y++; else place(); }
    function move(dx){ const p={...piece,x:piece.x+dx}; if(valid(p)) piece=p; }
    function rotate(){ const p={...piece,rot:(piece.rot+1)%4}; for(const k of [0,-1,1,-2,2]){ const test={...p,x:p.x+k}; if(valid(test)){ piece=test; return; } } }
    function doHold(){ if(!canHold) return; canHold=false; if(hold===null){ hold={...piece}; piece=spawn(); } else { const t=piece.t; piece={t:hold.t,rot:0,x:3,y:-2}; hold={t}; } updateSide('hold',hold); }
    function spawn(){ ensureQueue(); const t=nextQueue.shift(); ensureQueue(); updateSide('next', nextQueue[0]); return {t,rot:0,x:3,y:-2}; }

    function reset(){ grid=Array.from({length:H},()=>Array(W).fill(null)); score=0; lines=0; level=1; dropInterval=1000; over=false; paused=false; piece=spawn(); hold=null; canHold=true; updateSide('next', nextQueue[0]); updateSide('hold', null); updateUI(); draw(); }
    function togglePause(){ paused=!paused; document.getElementById('btnPause').textContent = paused?'Reanudar':'Pausa'; }
    function fitCanvas(){ const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1)); canvas.width=W*CELL*dpr; canvas.height=H*CELL*dpr; canvas.style.width=(W*CELL)+'px'; canvas.style.height=(H*CELL)+'px'; ctx.setTransform(dpr,0,0,dpr,0,0); draw(); }

    // init
    refillBag(); ensureQueue();
    reset(); fitCanvas();

    // bucle (nota: SOLO dropAcc se declara aquí)
    dropAcc=0;
    function loop(t){
      if(!paused && !over){
        const dt=t-lastTime; lastTime=t;
        dropAcc+=dt;
        if(dropAcc>=dropInterval){ softDrop(); dropAcc=0; }
      } else { lastTime=t; }
      draw(); requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    const KEY={ArrowLeft:()=>move(-1), ArrowRight:()=>move(1), ArrowDown:()=>softDrop(), ArrowUp:()=>rotate(), ' ':()=>hardDrop(), c:()=>doHold(), C:()=>doHold(), p:()=>togglePause(), P:()=>togglePause()};
    window.addEventListener('keydown', e=>{ if(KEY[e.key]){ e.preventDefault(); KEY[e.key](); draw(); } }, {passive:false});
    document.querySelectorAll('[data-act]').forEach(b=>{ const map={left:()=>move(-1), right:()=>move(1), rotate:()=>rotate(), down:()=>softDrop(), drop:()=>hardDrop()}; b.addEventListener('click', ()=>{ map[b.getAttribute('data-act')]?.(); draw(); }); });
    document.getElementById('btnPause').addEventListener('click', togglePause);
    document.getElementById('btnReset').addEventListener('click', reset);
    window.addEventListener('resize', fitCanvas);
  })();
`;

        // Limpiar cualquier render previo
        hostRef.current.innerHTML = "";

        // Inyectar CSS aislado dentro del contenedor
        const style = document.createElement("style");
        style.textContent = css;
        hostRef.current.appendChild(style);

        // Inyectar HTML
        const wrapper = document.createElement("div");
        wrapper.innerHTML = html;
        hostRef.current.appendChild(wrapper);

        // Inyectar JS
        const script = document.createElement("script");
        script.textContent = js;
        hostRef.current.appendChild(script);

        return () => {
            // limpieza al desmontar
            hostRef.current && (hostRef.current.innerHTML = "");
        };
    }, []);

    // Fondo agradable que no pelea con Tailwind
    return (
        <div className="min-h-[80vh] w-full grid place-items-center p-4"
             style={{ background: "radial-gradient(1200px 700px at 70% -10%, #1c2550 0%, #0b0f19 60%), #0b0f19" }}>
            <div ref={hostRef} className="w-full max-w-[1100px]" />
        </div>
    );
}
