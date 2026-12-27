import {arenaX, floorY, gateHeight, W, H} from './level.js'
import {machines} from './worlds.js'
import {nearby} from './game.js'
import {ink, gold, white, blue, rect, surface, painted, randomSource, pipe, plate} from './pixelart.js'
import {icon, aqua, coral} from './art.js'

// Plasma-Robo, mit genügend Überbreite für die gesamte Kamerafahrt.
const cityWidth = W + Math.ceil(arenaX * .06) + 4
const height = H

function skyline(c, rand, base, max, color, side, windows, step) {
  var x = -9;
  var w, h, y, wx, wy, light;
  while (x < c.canvas.width + 15) {
    w = 8 + rand(step);
    h = 12 + rand(max);
    y = base - h;
    rect(c, x + 2, y, w - 4, h, color);
    rect(c, x, y + 3, w, h, color);
    rect(c, x + w - 3, y + 3, 3, h, side);
    if (rand(3) === 0) {
      rect(c, x + 3, y - 3, w - 7, 4, color);
      rect(c, x + 4 + rand(w - 6), y - 8, 1, 8, color);
    }
    if (windows) {
      for (wy = y + 5; wy < base - 2; wy += 4) {
        for (wx = x + 2; wx < x + w - 4; wx += 3) {
          light = rand(19);
          if (light < 10) {
            rect(c, wx, wy, 1, 1, windows[light < 3 ? 0 : light < 5 ? 1 : 2]);
          }
        }
      }
    }
    x += w + rand(6);
  }
}

function buildCity(level) {
  var canvas = surface(cityWidth, height);
  var c = canvas.getContext('2d');
  var rand = randomSource(102 + level * 379);
  var sky = [
    ['#22243e', '#2b2c48', '#37334f', '#443b59', '#534361', '#654b65', '#75566d', '#8f6574', '#9a717b'],
    ['#20223d', '#282644', '#34304c', '#413554', '#4f3b60', '#614766', '#734f70', '#875d7a', '#90677f'],
    ['#1d203a', '#252642', '#322c48', '#3b3152', '#50365a', '#613e5b', '#714762', '#87566b', '#905c71']
  ][level - 1];
  var i, x, y, span, j, column;
  rect(c, 0, 0, cityWidth, height, sky[8]);
  for (i = 0; i < sky.length; i += 1) {
    rect(c, 0, i * 11, cityWidth, 11, sky[i]);
  }
  for (i = 0; i < 40; i += 1) {
    x = rand(cityWidth) - 15;
    y = 12 + rand(82);
    span = 9 + rand(36);
    rect(c, x, y + 2, span, 2, sky[Math.min(7, Math.floor(y / 12) + 1)]);
    rect(c, x + 5, y, span - 7, 2, sky[Math.min(7, Math.floor(y / 12) + 1)]);
    rect(c, x + 4, y + 4, span + 6, 1, sky[Math.max(0, Math.floor(y / 12) - 1)]);
  }
  for (i = 0; i < 21; i += 1) {
    rect(c, rand(cityWidth), 6 + rand(35), 1, 1, i % 3 ? '#626183' : '#9791a4');
  }
  skyline(c, rand, 145, 38, '#4d4565', '#403c58', null, 11);
  skyline(c, rand, 156, 63, '#353550', '#2c2f4a', ['#806272', '#72596c', '#42405b'], 12);
  skyline(c, rand, 166, 105, '#24283f', '#1e2238', ['#c78f60', '#916678', '#46445d'], 19);
  for (i = 0; i < 12; i += 1) {
    column = 166 + i * 23;
    y = 124 - i * 3;
    rect(c, column, y, 25, 10, '#282840');
    rect(c, column, y, 25, 1, '#5d4d65');
    rect(c, column, y + 3, 25, 1, '#3d3b55');
    rect(c, column + 4, y + 9, 3, 70, '#22263d');
    rect(c, column + 6, y + 12, 1, 65, '#4b465c');
    for (j = 4; j < 22; j += 3) {
      rect(c, column + j, y + 5, 1, 2, j % 2 ? '#85606a' : '#654d65');
      rect(c, column + j, y + 9 + j % 5, 2, 2, '#41425a');
    }
  }
  rect(c, 0, 157, cityWidth, 83, '#222339');
  for (i = 0; i < cityWidth; i += 24) {
    y = 161 + rand(15);
    rect(c, i, y, 21, height - y, '#181d30');
    rect(c, i + 2, y + 1, 16, 2, '#3e3a50');
    rect(c, i + 2, y + 5, 2, 62, '#30364b');
    rect(c, i + 6, y + 8, 10, 2, '#4a4055');
    rect(c, i + 11, y + 11, 2, 22, '#34364c');
  }
  return canvas;
}

function platform(c, start, end, rand) {
  var x, j, y;
  c.save();
  c.beginPath();
  c.rect(start, 0, end - start, 97);
  c.clip();
  rect(c, start, 0, end - start, 97, '#111523');
  rect(c, start, 0, end - start, 5, '#555c70');
  rect(c, start, 0, end - start, 1, '#a9a9b2');
  rect(c, start, 5, end - start, 6, '#40495e');
  rect(c, start, 11, end - start, 2, '#0a0e1a');
  for (x = start; x < end; x += 8) {
    rect(c, x, 5, 7, 1, '#788196');
    rect(c, x + 1, 7, 4, 3, '#1a2030');
    rect(c, x + 2, 7, 1, 1, '#626b7d');
    rect(c, x + 6, 6, 1, 5, '#232b3b');
    for (j = 0; j < 4; j += 1) {
      rect(c, x + 4 - j, 1 + j, 2, 1, '#292f40');
    }
  }
  for (x = start; x < end; x += 32) {
    rect(c, x + 1, 13, 30, 12, '#333d50');
    rect(c, x + 2, 13, 27, 1, '#586176');
    rect(c, x + 2, 23, 28, 2, '#1c2335');
    rect(c, x + 9, 16, 11, 1, '#454e62');
    rect(c, x + 4, 17, 2, 2, '#737d8e');
    rect(c, x + 5, 18, 1, 1, '#151b28');
    rect(c, x + 26, 19, 2, 2, '#687185');
    rect(c, x + 25, 25, 5, 72, '#252d3f');
    rect(c, x + 26, 25, 1, 72, '#444f65');
    rect(c, x + 2, 30, 22, 24, '#0a0e19');
    rect(c, x + 4, 32, 15, 2, '#1d2638');
    for (j = 0; j < 13; j += 2) {
      rect(c, x + 6 + j, 50 - j, 4, 3, '#263144');
      rect(c, x + 6 + j, 49 - j, 3, 1, '#424e64');
    }
    y = 35 + rand(8);
    pipe(c, x - 4, y, 26, 37 + rand(11));
    pipe(c, x + 2, 64 + rand(7), 35, 28);
    for (j = 0; j < 3; j += 1) {
      rect(c, x + 5 + rand(23), 15 + rand(8), 1, 1, '#1e2737');
    }
  }
  c.restore();
}

function hazard(c, x, y=0) {
  c.save()
  c.translate(0,y)
  var i;
  rect(c, x, 0, 9, 4, '#282331');
  for (i = 0; i < 9; i += 4) { rect(c, x + i, 0, 2, 3, '#d39245'); }
  rect(c, x + 1, 13, 3, 23, '#657086');
  rect(c, x + 2, 25, 1, 10, '#272f40');
  c.restore()
}

let city
const decks = new Map()
export function sky(d, cam) {
  if (!d.c.drawImage) return
  city ??= painted(cityWidth, height+38, c => {
    const rand = randomSource(481)
    rect(c,0,0,cityWidth,38,'#22243e')
    for (let i=0; i<21; i++) {
      rect(c,rand(cityWidth),rand(38),1,1,i%3?'#626183':'#9791a4')
    }
    c.drawImage(buildCity(1),0,38)
  })
  d.c.drawImage(city, -Math.round(cam.x * .06), -Math.round(cam.y * .065))
}

// Statische Träger nur einmal zeichnen. Der Schacht setzt das Rohrmuster fort.
export function deck(d, x, y, w, h) {
  if (!d.c.drawImage) return
  const key = w + '/' + h
  if (!decks.has(key)) {
    decks.set(key, painted(w, h, c => {
      const rand = randomSource(232)
      rect(c, 0, 0, w, h, '#111523')
      platform(c, 0, w, rand)
      for (let row = 97; row < h; row += 72) {
        c.save()
        c.beginPath()
        c.rect(0, row, w, 72)
        c.clip()
        c.translate(0, row - 25)
        platform(c, 0, w, rand)
        c.restore()
      }
      for (const side of [0, w - 4]) {
        rect(c, side, 5, 4, h - 5, '#323b50')
        rect(c, side + 1, 5, 1, h - 5, '#82899b')
        for (let j = 17; j < h; j += 24) rect(c, side + 1, j, 2, 2, ink)
      }
    }))
  }
  d.c.drawImage(decks.get(key), x, y)
}

function gate(d, x, kind, height, t) {
  const {rect:r, panel, c} = d
  const open=height===0
  const lamp = open ? '#7dc950' : kind === 'boss' ? coral : gold
  if (!open) {
    c.save()
    c.translate(0,height-floorY)
    r(x-8, 0, 16, floorY, ink)
    for (let y=0; y<floorY; y+=16) {
      r(x-6,y,12,14,'#353e50')
      r(x-6,y,12,2,'#737d8e')
      r(x-5,y+2,1,10,'#586176')
      r(x+3,y+2,2,10,'#1c2335')
      r(x-2,y+5,4,5,'#161928')
      r(x-1,y+6,2,3,lamp)
    }
    hazard(c,x-4)
    panel(x-10,174,20,9,'#353e50')
    c.restore()
  }
  pipe(c,x-13,91,26,18)
  panel(x-15,106,30,29,'#151928')
  icon(d,kind,x,120,lamp)
  r(x-9,130,18,1,t%40<30?lamp:ink)
  if (open) d.star(x,141,lamp)
}

function capsule(d, x, kind, open, t) {
  const {rect:r, panel, c} = d
  const lamp = open ? '#7dc950' : aqua
  pipe(c,x-24,149,12,30)
  plate(c,x-16,134,32,48,'#454e64','#142039')
  for (const dx of [-14,10]) {
    r(x+dx,141,4,36,'#23538b')
    r(x+dx+1,143,2,31,lamp)
    r(x+dx+1,143+t%28,2,4,white)
  }
  for (const y of [133,175]) {
    panel(x-18,y,36,8,'#333d50')
    for (const dx of [-14,12]) r(x+dx,y+3,2,2,'#b7bbc7')
    r(x-7,y+3,14,2,open?lamp:gold)
  }
  if (!open) icon(d,kind,x,157+Math.round(Math.sin(t*.08)*2),lamp)
  else d.star(x,158,lamp)
}

export function levelArt(d,g) {
  const {cam,frame:t,level:{tiles,stations,shaft,left}}=g
  const center=Math.round((left+36+shaft)/2) // Schachtmitte
  for (const b of tiles) {
    if (b.y<0 || b.x<0 || b.x>=cam.x+W || b.x+b.w<=cam.x) continue
    deck(d,b.x,b.y,b.w,b.h)
    if (b.x>1200) hazard(d.c,b.x,b.y)
    if (b.x>=456 && b.x<1698) hazard(d.c,b.x+b.w-9,b.y)
  }
  machines(d,g)
  if (cam.x<shaft) {
    d.panel(left,300,36,11,'#25304a')
    d.rect(left+9,304,18,3,aqua)
    for (let j=0;j<3;j++) {
      const y=320-j*51
      d.panel(center-11,y-11,22,22,'#13182b')
      for (let n=0;n<6;n++) d.rect(center-1-n,y-6+n,n*2+2,1,gold)
      d.rect(center-2,y,4,6,gold)
    }
    for (const x of [121,133]) icon(d,'arrow',x,344,gold)
  }
  const near=nearby(g)
  for (const s of stations) {
    if (s.x<cam.x-35 || s.x>cam.x+W+35) continue
    const x=s.x+8
    if (s.gate) gate(d,x,s.kind,gateHeight(g,s.kind),t)
    else capsule(d,x,s.kind,g.open[s.kind],t)
    if (near===s) {
      const cx=x-(s.gate?29:0), cy=s.gate?126:113
      d.panel(cx-11,cy-10,22,20,'#13182b',gold)
      icon(d,'down',cx,cy+Math.sin(t*.12)*2,gold)
    }
  }
  if(!g.boss && !g.won && cam.x>1380) gate(d,arenaX-8,'boss',gateHeight(g,'inner'),t)
  if(g.mini) for(const x of [564,912]) gate(d,x,'boss',floorY,t)
  if (g.boss || g.won) {
    for (const x of [arenaX,arenaX+W-7]) {
      d.rect(x,0,7,floorY,ink)
      for (let y=0;y<floorY;y+=20) {
        d.rect(x+1,y,5,18,'#353e50')
        d.rect(x+2,y+2,3,10,g.won?blue:coral)
        d.rect(x+2,y+2,1,9,white)
      }
    }
  }
}
