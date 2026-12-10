/* Expediente 24 · agent avatars.
   32x32 pixel art drawn in code (no image files), each one animated in an infinite loop.
   Browser: AV.tag(id, extraClass) returns a <canvas>; every canvas[data-av] on the page animates by itself.
   Node: require("./avatars.js").render(id, t) returns the 32x32 grid of colors (used to print the QR cards). */
(function(root){
var N = 32;
function rgb(c){ return [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]; }
function shade(c, a){ return "#" + rgb(c).map(function(v){ v = a < 0 ? v * (1 + a) : v + (255 - v) * a; return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
function blank(){ var g = []; for (var y = 0; y < N; y++){ var r = []; for (var x = 0; x < N; x++) r.push(null); g.push(r); } return g; }
function put(g, x, y, c){ if (x >= 0 && x < N && y >= 0 && y < N) g[y][x] = c; }
function seq(t, step, list){ return list[Math.floor(t / step) % list.length]; }

/* the head silhouette: row -> [from, to] */
var HEAD = { 7:[11,20], 8:[10,21], 21:[10,21], 22:[11,20] };
for (var hy = 9; hy <= 20; hy++) HEAD[hy] = [9,22];
function inHead(x, y){ var r = HEAD[y]; return r && x >= r[0] && x <= r[1]; }

/* tinfoil hat: crumpled cone, lit from the left, a glint hopping over the foil */
function foil(H, F, t, base, h){
  var L = "#f1f4f8", M = "#b9c0ca", D = "#7f8896";
  for (var j = 0; j <= h; j++){
    var y = base - h + j, half = .6 + j * (6.6 / h);
    for (var x = Math.ceil(15.5 - half); x <= Math.floor(15.5 + half); x++){
      var rel = (x - 15.5) / half, k = (x * 7 + y * 13) % 6;
      H(x, y, 1, 1, k === 0 ? (rel < .3 ? L : M) : k === 1 ? D : rel < -.35 ? L : rel > .45 ? D : M);
    }
  }
  for (var bx = 8; bx <= 23; bx++) H(bx, base + 1, 1, 1, bx % 2 ? M : bx % 3 ? D : L);   /* crinkled rim */
  var pts = [[15, base - h + 1], [13, base - 2], [18, base - 1], [11, base], [16, base - 3]];
  var g = Math.floor(t / .35) % 10;
  if (g < pts.length) F(pts[g][0], pts[g][1], "#ffffff");
}

/* shoulders shared by everyone */
function torso(B, c){
  var d = shade(c, -.25), l = shade(c, .12);
  B(9,25,14,1,c); B(7,26,18,1,c); B(5,27,22,5,c);
  B(5,28,2,4,d); B(25,28,2,4,d); B(8,26,2,1,l); B(6,27,3,1,l);
}

var CH = {
  luis: { bg:"#1f8a8a", skin:"#d9a27a", hair:"#2b1d16", ph:0,
    body: function(B, P, s){
      var coat = "#b8925f", cd = shade(coat, -.3);
      torso(B, coat);
      B(13,25,6,1,"#1d2330"); B(14,26,4,6,"#1d2330"); B(15,26,2,6,"#7a1f2b"); P(15,26,"#962636");
      B(10,22,3,4,cd); B(19,22,3,4,cd);                 /* collar up */
      B(11,26,3,1,cd); B(12,27,2,3,cd); B(18,26,3,1,cd); B(18,27,2,3,cd);
    },
    front: function(H, F, s){
      var h = this.hair, hl = "#4a3226", gold = "#d4a84a", lens = "#1c2330";
      H(11,5,10,1,h); H(10,6,12,1,h); H(9,7,14,3,h); H(9,10,1,4,h); H(22,10,1,4,h); H(10,10,5,1,h); H(10,11,2,1,h);
      H(12,6,4,1,hl); H(11,7,2,1,hl);
      for (var y = 19; y <= 22; y++) for (var x = 9; x <= 22; x++) if (inHead(x, y) && (y > 20 || x < 12 || x > 19) && (x * 2 + y) % 3 === 0) H(x, y, 1, 1, shade(this.skin, -.14));
      H(10,14,12,1,gold); H(10,15,5,2,lens); H(17,15,5,2,lens); H(15,15,2,1,gold); H(11,15,1,1,"#3b4a63"); H(18,15,1,1,"#3b4a63");
      var c = (s.t % 3.2) / .55;                         /* glint sweeping across the shades */
      if (c < 1){ var gx = 10 + Math.floor(c * 12); [[gx,15],[gx-1,16]].forEach(function(p){ if ((p[0] >= 10 && p[0] <= 14) || (p[0] >= 17 && p[0] <= 21)) F(p[0], p[1], "#ffffff"); }); }
    },
    brows: function(t){ return ((t + 2) % 5) < .6 ? 1 : 0; }
  },

  john: { bg:"#b8322e", skin:"#e8b896", hair:"#6b5a4e", ph:1.3, foilY:7,
    body: function(B, P, s){
      var suit = "#2b2d3a";
      torso(B, suit);
      B(13,25,6,1,"#eeeeee"); B(14,26,4,2,"#eeeeee"); B(15,28,2,1,"#eeeeee");
      B(15,25,2,6,"#d8a531"); P(15,25,"#f0c14a");
      B(12,26,2,3,shade(suit,.15)); B(18,26,2,3,shade(suit,.15));
    },
    front: function(H, F, s){
      var m = "#4a3b30";
      H(9,10,1,4,this.hair); H(22,10,1,4,this.hair);
      H(10,7,12,2,this.hair); H(10,9,1,1,this.hair); H(21,9,1,1,this.hair);
      var up = ((s.t + .5) % 3) < .35 ? 1 : 0;           /* mustache twitch */
      H(12,19,8,1,m); H(11,20-up,2,1,m); H(19,20-up,2,1,m); H(13,19,2,1,shade(m,.2));
    },
    brows: function(t){ return ((t + 1) % 4) < .9 ? 1 : 0; }, oneBrow: true
  },

  mario: { bg:"#5b2c8f", skin:"#c98d62", hair:"#2a1d17", ph:2.1, foilY:7, glance:[0,0,-1,-1,0,1,1,0,-1,0],
    body: function(B, P, s){
      var tn = "#15151c", jk = "#3a3a46";
      torso(B, jk);
      B(12,22,8,4,tn); B(13,25,6,7,tn); B(12,22,8,1,shade(tn,.2));
      B(11,26,2,6,shade(jk,.18)); B(19,26,2,6,shade(jk,.18));
    },
    front: function(H, F, s){
      var b = this.hair, sl = shade(this.skin, .2);
      H(12,8,2,1,sl); H(11,9,2,1,sl); H(10,10,1,1,sl);
      H(9,16,2,3,b); H(21,16,2,3,b);
      for (var y = 19; y <= 22; y++) for (var x = 9; x <= 22; x++) if (inHead(x, y)) H(x, y, 1, 1, b);
      H(12,23,8,1,b); H(13,24,6,1,b); H(11,21,2,1,shade(b,.18)); H(17,22,2,1,shade(b,.18));
      H(14,20,4,1,"#7a3a2e"); H(12,19,8,1,b);
      H(11,13,3,1,b); H(13,14,1,1,b); H(18,13,3,1,b); H(18,14,1,1,b);
      H(23,15,1,1,"#111111"); [[24,16],[24,17],[23,18],[24,19],[23,20],[24,21],[23,22]].forEach(function(p){ H(p[0], p[1], 1, 1, "#2e2e36"); });
      F(23,14, (s.t % 1) < .5 ? "#ff3030" : "#5a1010");   /* earpiece light */
    },
    noBrows: true
  },

  angeles: { bg:"#e0a82e", skin:"#f0c4a4", hair:"#16161c", ph:.7,
    back: function(H, s){
      var sw = Math.floor(s.t * 1.2) % 2;               /* hair tips sway */
      H(7,8,18,13,this.hair); H(7 - sw,21,3,1,this.hair); H(22 + sw,21,3,1,this.hair);
    },
    body: function(B, P, s){
      torso(B, "#1e1e24");
      B(13,25,6,1,this.skin); B(14,26,4,1,this.skin);
      [11,13,15,17,19].forEach(function(x, i){ P(x + (i > 2 ? 1 : 0) - (i < 2 ? 0 : 0), i === 2 ? 27 : 26, "#f5f0e6"); });
    },
    front: function(H, F, s){
      var h = this.hair, hl = "#3b4266", f = "#a3162a", lip = "#c4213a";
      H(10,5,12,1,h); H(8,6,16,2,h); H(9,8,14,3,h); H(11,6,5,1,hl); H(10,7,2,1,hl);
      H(11,18,2,1,"#f29a8a"); H(19,18,2,1,"#f29a8a");
      H(10,14,5,1,f); H(17,14,5,1,f); H(9,13,1,1,f); H(22,13,1,1,f); H(15,14,2,1,f);
      H(10,15,1,2,f); H(14,15,1,2,f); H(17,15,1,2,f); H(21,15,1,2,f); H(11,17,3,1,f); H(18,17,3,1,f);
      H(14,20,4,1,lip); H(15,21,2,1,shade(lip,-.2));
      if (((s.t + 1.5) % 3.6) < 1.1) H(18,19,1,1,lip);   /* smirk */
    },
    brows: function(t){ return 0; }, browY: 12
  },

  doriana: { bg:"#2e9a5e", skin:"#8d5a3b", hair:"#2b170f", ph:1.9, foilY:4, foilH:5, bob: function(t){ return ((t * 2.4) % 2) < 1 ? 0 : 1; },
    back: function(H, s){
      var h = this.hair, hl = "#5a3420";
      for (var y = 3; y <= 22; y++) for (var x = 4; x <= 27; x++){
        var dx = (x - 15.5) / 11.5, dy = (y - 12.5) / 10;
        if (dx * dx + dy * dy <= 1) H(x, y, 1, 1, (x * 3 + y * 5) % 7 === 0 ? hl : h);
      }
    },
    body: function(B, P, s){ torso(B, "#d99a2b"); B(13,25,6,1,this.skin); B(14,26,4,1,this.skin); B(12,26,2,1,"#b57d1d"); B(18,26,2,1,"#b57d1d"); },
    front: function(H, F, s){
      var h = this.hair, hl = "#5a3420", band = "#2a2a33", cup = "#ff8a3d";
      H(10,6,12,1,h); H(9,7,14,2,h);
      for (var x = 9; x <= 22; x++) if (x % 3 !== 2) H(x, 9, 1, 1, h);
      H(12,7,1,1,hl); H(17,8,1,1,hl); H(20,7,1,1,hl);
      H(7,5,2,7,band); H(23,5,2,7,band);
      H(5,12,4,7,cup); H(23,12,4,7,cup); H(8,13,1,5,band); H(23,13,1,5,band); H(5,12,2,1,shade(cup,.3)); H(25,12,1,1,shade(cup,.3));
      H(13,19,1,1,"#4a2418"); H(14,20,4,1,"#4a2418"); H(18,19,1,1,"#4a2418");
      for (var i = 0; i < 3; i++){                       /* sound waves pulsing out of the headphones */
        var d = Math.floor((((s.t * 1.6) + i / 3) % 1) * 4);
        var c = d < 2 ? "#d8ffe4" : "#8fe0ae";
        [[3 - d, -1], [28 + d, 1]].forEach(function(w){ var x = w[0]; F(x,14,c); F(x,15,c); F(x,16,c); F(x + w[1],13,c); F(x + w[1],17,c); });
      }
    }
  },

  maria: { bg:"#2f6fd6", skin:"#d8a07c", hair:"#5a3420", ph:3.1,
    back: function(H, s){
      var h = this.hair, hl = "#8a5530";
      H(8,7,16,15,h);
      for (var y = 21; y <= 31; y++){ H(22, y, 3, 1, h); if (y % 2) H(23, y, 1, 1, hl); else { H(22, y, 1, 1, hl); H(24, y, 1, 1, shade(h, -.3)); } }   /* braid over the shoulder */
    },
    body: function(B, P, s){
      var js = "#2a2f3a", or = "#ff7a29";
      torso(B, js);
      B(12,24,8,2,shade(js,.2)); B(7,28,18,1,or); B(15,26,2,6,shade(js,.3));
    },
    front: function(H, F, s){
      var h = this.hair, fr = "#20232b";
      H(10,5,12,1,h); H(9,6,14,2,h); H(9,8,3,4,h); H(20,8,3,2,h);
      H(8,8,16,3,fr); H(10,9,12,1,"#1f7f99");
      var c = (s.t * .9) % 2, p = c < 1 ? c : 2 - c;     /* visor scan, back and forth */
      var sx = 10 + Math.floor(p * 11.99); F(sx, 9, "#eaffff"); F(sx - 1, 9, "#39e1ff"); F(sx + 1, 9, "#39e1ff");
      H(11,18,1,1,shade(this.skin,-.3)); H(13,18,1,1,shade(this.skin,-.3)); H(19,18,1,1,shade(this.skin,-.3));
      H(14,20,4,1,"#8a3b33"); H(18,19,1,1,"#8a3b33");
    }
  }
};

function render(id, t){
  var A = CH[id]; if (!A) return null;
  var g = blank(), fx = blank(), ph = A.ph || 0;
  var dy = A.bob ? A.bob(t) : (((t * 1.1 + ph) % 2) < 1 ? 0 : 1);
  var s = { t: t + ph };
  function B(x, y, w, h, c){ for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) put(g, x + i, y + j, c); }
  function P(x, y, c){ put(g, x, y, c); }
  function H(x, y, w, h, c){ for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) put(g, x + i, y + j + dy, c); }
  function F(x, y, c){ put(fx, x, y + dy, c); }
  var sk = A.skin, skD = shade(sk, -.18), dark = shade(sk, -.5);

  if (A.back) A.back(H, s);
  B(13,22,6,4,skD);
  A.body(B, P, s);
  for (var y in HEAD) for (var x = HEAD[y][0]; x <= HEAD[y][1]; x++) H(x, +y, 1, 1, sk);
  for (var y2 = 9; y2 <= 20; y2++) H(22, y2, 1, 1, skD);
  H(11,22,10,1,skD); H(8,14,1,3,sk); H(8,15,1,1,skD); H(23,14,1,3,skD);

  var blink = ((t + ph) % 4.3) < .15;
  var look = seq(t + ph, .7, A.glance || [0,0,0,1,1,0,0,0,-1,-1,0,0]);
  if (blink){ H(11,16,3,1,dark); H(18,16,3,1,dark); }
  else [11,18].forEach(function(ex){ H(ex,15,3,2,"#f4f1ea"); H(ex + 1 + look,15,1,2,"#1a1a22"); });
  if (!A.noBrows){
    var by = A.browY || 13, up = A.brows ? A.brows(t + ph) : 0, bc = shade(A.hair, -.2);
    H(11, by - up, 3, 1, bc); H(18, by - (A.oneBrow ? 0 : up), 3, 1, bc);
  }
  H(15,18,2,1,skD); H(16,17,1,1,skD);
  H(14,20,4,1,shade(sk,-.45));
  A.front(H, F, s);
  foil(H, F, t + ph, A.foilY || 6, A.foilH || 6);

  /* dark pixel outline around the whole figure, the classic sprite look */
  var ol = shade(A.bg, -.62), out = blank();
  for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++){
    if (g[yy][xx]) { out[yy][xx] = g[yy][xx]; continue; }
    if ((yy > 0 && g[yy-1][xx]) || (yy < N-1 && g[yy+1][xx]) || (xx > 0 && g[yy][xx-1]) || (xx < N-1 && g[yy][xx+1])) out[yy][xx] = ol;
  }
  /* background: flat color, darker corners, a slow scan line passing down */
  var scan = Math.floor((t * 7 + ph * 5) % 60);
  for (var by2 = 0; by2 < N; by2++) for (var bx = 0; bx < N; bx++){
    if (fx[by2][bx]) { out[by2][bx] = fx[by2][bx]; continue; }
    if (out[by2][bx]) continue;
    var cx = Math.abs(bx - 15.5) / 16, cy = Math.abs(by2 - 15.5) / 16, v = cx * cx + cy * cy;
    var c = v > .9 ? shade(A.bg, -.22) : v > .55 ? shade(A.bg, -.1) : A.bg;
    out[by2][bx] = by2 === scan ? shade(c, .1) : c;
  }
  return out;
}

var AV = { ids: Object.keys(CH), render: render };
if (typeof module !== "undefined" && module.exports) { module.exports = AV; return; }

AV.tag = function(id, cls){ return CH[id] ? '<canvas class="av' + (cls ? " " + cls : "") + '" width="32" height="32" data-av="' + id + '" aria-hidden="true"></canvas>' : ""; };
function paint(cv){
  var grid = render(cv.dataset.av, performance.now() / 1000); if (!grid) return;
  var ctx = cv._ctx || (cv._ctx = cv.getContext("2d")), im = cv._im || (cv._im = ctx.createImageData(N, N)), d = im.data;
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++){ var c = rgb(grid[y][x]), i = (y * N + x) * 4; d[i] = c[0]; d[i+1] = c[1]; d[i+2] = c[2]; d[i+3] = 255; }
  ctx.putImageData(im, 0, 0);
}
setInterval(function(){ document.querySelectorAll("canvas[data-av]").forEach(paint); }, 90);
root.AV = AV;
})(this);
