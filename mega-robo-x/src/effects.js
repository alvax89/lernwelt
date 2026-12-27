// Plasma-Robo, die Einzelbilder werden einmal in einen gemeinsamen Atlas gemalt.
import {ink, white, rect, star, surface} from './pixelart.js'
const effects = {}
let fxAtlas, fxContext, fxX = 0, fxY = 0, fxRowHeight = 0

function fireball(c, radius) {
  var core = Math.max(1, Math.floor(radius / 2));
  rect(c, -radius, -core, radius * 2 + 1, core * 2 + 1, '#a74832');
  rect(c, -core, -radius, core * 2 + 1, radius * 2 + 1, '#a74832');
  rect(c, 1 - radius, 1 - core, radius * 2 - 1, core * 2 - 1, '#fa913c');
  rect(c, 1 - core, 1 - radius, core * 2 - 1, radius * 2 - 1, '#fa913c');
  rect(c, -core, -core, core * 2 + 1, core * 2 + 1, '#ffd367');
  rect(c, 1 - core, 1 - core, core * 2 - 1, core * 2 - 1, '#fff6c4');
}

function bake(count, halfWidth, halfHeight, paint) {
  var frames = [];
  var w = halfWidth * 2;
  var h = halfHeight * 2;
  var i;
  for (i = 0; i < count; i += 1) {
    if (fxX + w > fxAtlas.width) {
      fxX = 0;
      fxY += fxRowHeight;
      fxRowHeight = 0;
    }
    fxContext.save();
    fxContext.beginPath();
    fxContext.rect(fxX, fxY, w, h);
    fxContext.clip();
    fxContext.translate(fxX + halfWidth, fxY + halfHeight);
    paint(fxContext, i);
    fxContext.restore();
    frames.push({ x: fxX, y: fxY, w: w, h: h });
    fxX += w;
    fxRowHeight = Math.max(fxRowHeight, h);
  }
  return frames;
}

function drawFx(c, frames, index, x, y) {
  var sprite = frames[index];
  c.drawImage(fxAtlas, sprite.x, sprite.y, sprite.w, sprite.h,
    Math.round(x) - sprite.w / 2, Math.round(y) - sprite.h / 2, sprite.w, sprite.h);
}

function bakePlasma(strong) {
  var rim = strong ? '#b6653d' : '#355fba';
  var glow = strong ? '#ffd06a' : '#74e7ff';
  var pale = strong ? '#fff3b5' : '#c5f7ff';
  var extra = strong ? 2 : 0;
  var theme = {};
  theme.ball = bake(3, 15, 8, function (c, i) {
    var h = (i === 1 ? 4 : 3) + extra;
    rect(c, -9 - extra - i, -1, 15 + extra + i, 3, rim);
    rect(c, -5 - extra, 1 - h, 13 + extra, h * 2 - 1, glow);
    rect(c, -2, -h, 8, h * 2 + 1, glow);
    rect(c, 0, -2 - extra / 2, 6 + i % 2, 5 + extra, '#fff');
  });
  theme.muzzle = bake(3, 24, 24, function (c, i) {
    var radius = 10 + extra * 2 + (i ? 4 : 0);
    var j, y, ray;
    for (j = i === 2 ? radius - 6 : 0; j < radius; j += 2) {
      y = 3 + Math.floor(j * .7);
      ray = j > radius - 5 || i === 2 ? rim : glow;
      rect(c, 3 + j, -y - 1, 2, 2, ray);
      rect(c, 2 + j, y, 3, 1, ray);
      if (!(j % 4)) {
        rect(c, 2 + Math.floor(j / 4), -5 - j, 2, 2, ray);
        rect(c, 4 + Math.floor(j / 4), 5 + j, 2, 2, ray);
      }
    }
    if (i < 2) {
      rect(c, -3, -3 - extra, radius + 8, 7 + extra * 2, rim);
      rect(c, -2, -2 - extra, radius + 5, 5 + extra * 2, glow);
      rect(c, 1, -4 - extra, 7 + extra, 9 + extra * 2, pale);
      rect(c, 0, i - 2, radius + 1, 5 - i * 2, '#fff');
    } else {
      rect(c, 3, -1, 6 + extra, 3, glow);
      rect(c, radius - 3, 0, 4, 1, rim);
      rect(c, radius + 4, -2, 2, 1, glow);
    }
  });
  theme.trail = bake(4, 13, 7, function (c, i) {
    var h = Math.max(1, 3 + extra - i);
    c.globalAlpha = .72 - i * .14;
    rect(c, -9 + i - extra, 0, 15 - i + extra, 1, glow);
    rect(c, -5 + i, 1 - h, 11 - i, h * 2 - 1, glow);
    rect(c, -2 + i, -h, 6 - i, h * 2 + 1, pale);
  });
  theme.impact = bake(2, 15, 15, function (c, i) {
    var r = 7 + extra * 2 + i * 2;
    star(c, 0, 0, r, glow);
    star(c, 0, 0, 4 + extra - i, '#fff');
    rect(c, -2, -2, 5, 5, '#fff');
    rect(c, -r + 2, -r + 1, 3, 2, pale);
    rect(c, r - 2, -r + 2, 2, 2, pale);
    rect(c, -r + 1, r - 3, 2, 2, rim);
    rect(c, r - 3, r - 2, 2, 3, pale);
  });
  theme.spark = bake(3, 7, 7, function (c, i) {
    star(c, 0, 0, 3 + extra - i, i === 2 ? rim : glow);
    rect(c, -1, 0, 3, 1, i ? glow : '#fff');
  });
  theme.charge = bake(6, 16, 16, function (c, i) {
    var r = 12 - i * 2;
    var m = Math.max(1, Math.floor(r * .6));
    rect(c, -m, -r, m * 2 + 1, 1, glow);
    rect(c, -m, r, m * 2 + 1, 1, glow);
    rect(c, -r, -m, 1, m * 2 + 1, rim);
    rect(c, r, -m, 1, m * 2 + 1, glow);
    rect(c, -r + 1, -r + 1, 2, 2, rim);
    rect(c, r - 2, r - 2, 2, 2, pale);
    star(c, 1, 0, 1 + Math.floor(i / 2), pale);
    rect(c, i % 2 ? r + 2 : -r - 3, i % 2 ? -r : r, 2, 2, white);
    rect(c, i % 2 ? -r : r, -r - 2, 1, 2, glow);
  });
  return theme;
}

export function prepareEffects() {
  if (fxAtlas) return;
  var dustColors = ['#b5adad', '#888291', '#676479', '#504d60'];
  var smokeColors = ['#898091', '#706b80', '#56566b', '#3d3f56'];
  var sizes = [5, 8, 11, 8];
  var largeSizes = [10, 16, 21, 16];
  fxAtlas = surface(384, 480);
  fxContext = fxAtlas.getContext('2d');
  effects.blue = bakePlasma(false);
  effects.gold = bakePlasma(true);
  effects.dust = bake(4, 9, 6, function (c, j) {
    var r = j + 2;
    rect(c, -r, -1, r * 2 + 1, 3, dustColors[j]);
    rect(c, 1 - r, -3, r * 2 - 1, 3, dustColors[j]);
    rect(c, -r - 2, 1, 1, 1, dustColors[j]);
  });
  effects.flash = bake(3, 23, 23, function (c, j) {
    var r = 17 + j * 2;
    var sparkX = 9 + j * 4;
    star(c, 0, 0, r, '#ffc764');
    star(c, 0, 0, r - 3, white);
    rect(c, -3, -3, 7, 7, white);
    rect(c, -sparkX, -2, 2, 2, '#ffeaaa');
    rect(c, sparkX - 1, 3, 2, 2, '#ffeaaa');
  });
  effects.fire = bake(4, 12, 12, function (c, j) { fireball(c, sizes[j]); });
  effects.largeFire = bake(4, 22, 22, function (c, j) { fireball(c, largeSizes[j]); });
  effects.smoke = bake(4, 13, 10, function (c, j) {
    var r = 5 + j * 2;
    rect(c, -r, -3, r * 2 + 1, 7, '#2c3044');
    rect(c, 1 - r, -5 - j, r * 2 - 1, 9 + j * 2, smokeColors[j]);
    rect(c, 3 - r, -5 - j, r, 2, dustColors[Math.min(3, j + 1)]);
  });
  effects.spark = bake(3, 6, 6, function (c, j) {
    star(c, 0, 0, 4 - j, j === 0 ? white : '#f8bd66');
  });
  effects.scrap = bake(4, 7, 7, function (c, j) {
    c.rotate(j * Math.PI / 2);
    rect(c, -4, -3, 8, 6, ink);
    rect(c, -3, -3, 6, 2, '#c1b2c4');
    rect(c, -2, -1, 5, 3, '#80516a');
  });
  effects.screw = bake(8, 8, 8, function (c, j) {
    c.rotate(j * Math.PI / 4);
    rect(c, -4, -4, 8, 4, ink);
    rect(c, -3, -3, 6, 2, '#d5ccd2');
    rect(c, -2, 0, 4, 7, ink);
    rect(c, -1, 0, 2, 6, '#8995ab');
    rect(c, -1, 2, 3, 1, white);
    rect(c, -1, 5, 3, 1, '#c4bbca');
  });
  effects.bolt = bake(3, 12, 7, function (c, j) {
    rect(c, -6, -2, 12 + j, 5, '#ac4151');
    rect(c, -3, -4 + j % 2, 6, 9 - (j % 2) * 2, '#f48758');
    rect(c, -7, -1, 10, 3, '#ffac73');
    rect(c, -5, -1, 6, 2, white);
    rect(c, 8, 0, 3, 1, '#dc6855');
  });
  fxContext = null;
}

// Die Flugbahn wird aus dem Alter berechnet. Beim Pausieren bleibt sie stehen.
function detonate(c, x, y, size, age) {
  const spread = size === 2 ? 2 : 1
  const balls = size === 2 ? 5 : 3
  function spawn(frames, x, y, vx, vy, gravity, delay, life) {
    const t = age / 60 - delay
    if (t < 0 || t >= life) return
    const i = frames === effects.screw ? Math.floor(t * 21) % frames.length :
      Math.floor(t / life * frames.length)
    drawFx(c, frames, i, x + vx * t, y + vy * t + gravity * t * t)
  }
  spawn(effects.flash, x, y, 0, 0, 0, 0, .09)
  for (let i = 0; i < balls; i++) {
    const offset = i - (balls - 1) / 2
    spawn(size === 2 ? effects.largeFire : effects.fire, x + offset * 7, y + (i % 2) * 9,
      offset * 40 * spread, -28 + i % 3 * 20, 18, .065 + i * .033, .23 + i * .023)
    spawn(effects.smoke, x + offset * 9, y + 3 - i % 2 * 10,
      offset * 14 * spread, -15 - (i % 3) * 7, -6, .23 + i * .037, .35 + i % 3 * .055)
    if (size === 2) spawn(effects.scrap, x - 4, y, offset * 54 - 16,
      -55 - i % 3 * 28, 118, .25 + i * .021, .48)
  }
  for (let i = 0; i < 9; i++) {
    spawn(effects.spark, x, y, (i - 4) * 29, -24 - i % 3 * 37, 94, i * .012, .22 + i % 3 * .07)
  }
  spawn(effects.screw, x + 5, y - 5, 58 * spread, -105, 117, .21, .62)
}

export function explosions() {
  let previous = [], bursts = [], lastVictory
  return function update(g) {
    // Auch nach dem Entfernen aus der Gegnerliste ist der letzte Treffer erkennbar.
    for (const e of previous) {
      if (!e.hp) bursts.push({x:e.x+e.w/2,y:e.y+e.h/2,size:1,start:g.frame})
    }
    previous = g.enemies.filter(e => e.hp)
    const won = g.scene === 'victory'
    if (won && lastVictory !== g.burst) {
      lastVictory = g.burst
      bursts = [0, 16, 33, 50].map((delay, i) => ({
        x:g.burst.x + [0,-20,14,0][i], y:g.burst.y + [0,-12,-19,0][i],
        size:i % 3 === 0 ? 2 : 1, start:g.frame + delay
      }))
    }
    const now = g.frame + (won ? 150 - g.victory : 0)
    if (!won && lastVictory) {
      lastVictory = null
      bursts = []
    }
    bursts = bursts.filter(b => now - b.start < 52)
    let shake = 0
    for (const b of bursts) {
      const age = now - b.start
      if (age < 0) continue
      const force = b.size === 2 ? 4 : 1
      shake = Math.max(shake, Math.ceil(force * (1 - age / (b.size === 2 ? 20 : 10))))
    }
    return {
      x:now%2 ? shake : -shake, y:shake && (now%3 ? 1 : -Math.ceil(shake/2)),
      paint(c) {
        if (fxAtlas) for (const b of bursts) detonate(c,b.x,b.y,b.size,now-b.start)
      }
    }
  }
}

export function projectile(d, b, t) {
  if (!fxAtlas) return
  const dir = Math.sign(b.vx)
  d.at(b.x+b.w/2,b.y+b.h/2,1,() => {
    if (b.type === 'orb') return drawFx(d.c,effects.bolt,t%3,0,0)
    const theme = b.power === 2 ? effects.gold : effects.blue
    const age = 85 - b.life
    // Vom höher liegenden Lauf zur unveränderten Flugbahn der Hitbox.
    const lift = tick => Math.min(0, tick - 9)
    for (let i=3; i>=0; i--) {
      if (age > i+3) drawFx(d.c,theme.trail,i,-(i+1)*6,lift(age-i-1))
    }
    drawFx(d.c,theme.ball,Math.floor(t/2)%3,Math.max(0, 14-age*5),lift(age))
  }, b.type === 'orb' ? -dir : dir)
}

export function heroEffects(d, p, t, muzzle, power) {
  if (!fxAtlas) return
  const dir = p.slide ? -p.wall : p.dir
  if (p.slide || p.dashTime) {
    const x = p.x + 7 - 7*dir
    drawFx(d.c,effects.dust,Math.floor(t/3)%4,x,p.y+19)
    drawFx(d.c,effects.spark,t%3,x,p.y+15)
  }
  d.at(p.x+7+dir*muzzle.x,p.y+22-muzzle.y,1,() => {
    const theme = power === 2 ? effects.gold : effects.blue
    if (p.cool >= 5 && p.weapon === 'blaster') drawFx(d.c,theme.muzzle,7-p.cool,0,0)
    if (p.charge) {
      drawFx(d.c,theme.charge,Math.floor(t/3)%6,0,0)
      for (let i=0; i<power*3; i++) {
        const a = t*.14 + i*2.4
        drawFx(d.c,theme.spark,i%3,Math.cos(a)*14,Math.sin(a)*14)
      }
    }
  },dir)
}

export function impact(c,e,strong) {
  if (fxAtlas && e.flash >= 5) {
    drawFx(c,(strong ? effects.gold : effects.blue).impact,e.flash%2,e.x+e.w/2,e.y+e.h/2)
  }
}
