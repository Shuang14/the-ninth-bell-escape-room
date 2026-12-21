// Full 1280x720 canvas painting of the harbour bell-tower study: two-point perspective walls and
// converging floorboards, arched rain window with lighthouse beam, oxblood tide door with three
// distinct brass locks, crooked chart, iron safe, stopped 7:42 clock, ship's bell, desk, and rug.

import { countOpenDoorLocks } from './puzzles.js';

const MOTES = Array.from({ length: 34 }, (_, i) => ({
  seedX: ((i * 73 + 19) % 100) / 100,
  seedY: ((i * 41 + 7) % 100) / 100,
  speed: 0.18 + (i % 5) * 0.05,
  size: 1.3 + (i % 3) * 0.65,
  zone: i % 2 === 0 ? 'amber' : 'moon',
}));

const RAIN_DROPS = Array.from({ length: 42 }, (_, i) => ({
  u: ((i * 37 + 11) % 100) / 100,
  v: ((i * 53 + 23) % 100) / 100,
  len: 14 + (i % 4) * 6,
  speed: 0.55 + (i % 5) * 0.12,
}));

export function paintHarbourStudyRoom(ctx, state, anim) {
  const t = anim.time;
  const dawn = Boolean(state.doorOpen || state.escaped);
  const flicker = state.lampLit ? 0.96 + 0.04 * Math.sin(t * 7.3) * Math.cos(t * 3.1) : 0;

  ctx.save();
  paintStudyArchitecture(ctx, state, dawn, flicker);
  paintArchedHarbourWindow(ctx, state, t, dawn);
  paintBookcaseAndCabinet(ctx, state, anim, dawn, flicker);
  paintWallClockAndChart(ctx, state, anim, t, dawn);
  paintIronSafe(ctx, state, anim, dawn, flicker);
  paintBrassFernPot(ctx, anim, dawn, flicker);
  paintShipsBellBracket(ctx, state, anim, t);
  paintTideDoor(ctx, state, anim, t, dawn);
  paintRugAndWaveKey(ctx, state, anim, t, dawn, flicker);
  paintArchivistDesk(ctx, state, anim, t, dawn, flicker);
  paintCoatStandWithHat(ctx, anim, dawn);
  paintLightShaftsAndMotes(ctx, state, t, dawn, flicker);
  paintHotspotHoverGlow(ctx, anim.hoveredProp, t);
  paintRoomVignette(ctx, dawn, state.lampLit);
  ctx.restore();
}

function fillQuad(ctx, pts, fillStyle) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

function paintStudyArchitecture(ctx, state, dawn, flicker) {
  // Ceiling timber deck with slight two-point perspective peak at x=640
  const ceilGrad = ctx.createLinearGradient(0, 0, 0, 82);
  ceilGrad.addColorStop(0, dawn ? '#1a2c30' : '#081519');
  ceilGrad.addColorStop(1, dawn ? '#263d42' : '#10242a');
  fillQuad(ctx, [[0, 0], [1280, 0], [1280, 12], [1036, 74], [640, 64], [236, 72], [0, 10]], ceilGrad);

  // Perspective ceiling beams
  ctx.strokeStyle = dawn ? 'rgba(18, 28, 31, 0.7)' : 'rgba(4, 10, 13, 0.85)';
  ctx.lineWidth = 7;
  for (const bx of [190, 390, 640, 880, 1090]) {
    ctx.beginPath();
    ctx.moveTo(bx, 68);
    ctx.lineTo(640 + (bx - 640) * 1.65, 0);
    ctx.stroke();
  }

  // Left receding wall (0..236)
  const leftWallGrad = ctx.createLinearGradient(0, 260, 236, 260);
  if (dawn) {
    leftWallGrad.addColorStop(0, '#18373d');
    leftWallGrad.addColorStop(1, '#285057');
  } else {
    leftWallGrad.addColorStop(0, '#0a1d22');
    leftWallGrad.addColorStop(1, state.lampLit ? '#193b40' : '#0f282f');
  }
  fillQuad(ctx, [[0, 0], [236, 72], [236, 488], [0, 616]], leftWallGrad);

  // Back wall left wing (236..640) and right wing (640..1036)
  const backGrad = ctx.createLinearGradient(236, 120, 1036, 380);
  if (dawn) {
    backGrad.addColorStop(0, '#274d54');
    backGrad.addColorStop(0.55, '#345e63');
    backGrad.addColorStop(1, '#4c6760');
  } else if (state.lampLit) {
    backGrad.addColorStop(0, '#1d4448');
    backGrad.addColorStop(0.45, '#173a41');
    backGrad.addColorStop(1, '#102a33');
  } else {
    backGrad.addColorStop(0, '#0e242b');
    backGrad.addColorStop(0.55, '#112c36');
    backGrad.addColorStop(1, '#153545');
  }
  fillQuad(ctx, [[236, 72], [640, 64], [1036, 74], [1036, 492], [640, 480], [236, 488]], backGrad);

  // Subtle vertical plaster panel frames on upper back wall
  ctx.strokeStyle = dawn ? 'rgba(255, 224, 172, 0.08)' : 'rgba(170, 220, 230, 0.06)';
  ctx.lineWidth = 1.5;
  for (const px of [262, 405, 535, 745, 836]) {
    ctx.strokeRect(px, 90, 118, 235);
  }

  // Right receding wall (1036..1280)
  const rightWallGrad = ctx.createLinearGradient(1036, 260, 1280, 260);
  if (dawn) {
    rightWallGrad.addColorStop(0, '#3a595c');
    rightWallGrad.addColorStop(1, '#263e45');
  } else {
    rightWallGrad.addColorStop(0, '#12303c');
    rightWallGrad.addColorStop(1, '#0b1e28');
  }
  fillQuad(ctx, [[1036, 74], [1280, 0], [1280, 624], [1036, 492]], rightWallGrad);

  // Carved dark walnut wainscoting across left, back, and right walls
  const wainscotBack = ctx.createLinearGradient(0, 344, 0, 492);
  wainscotBack.addColorStop(0, dawn ? '#2d2620' : '#181e20');
  wainscotBack.addColorStop(1, dawn ? '#1d1713' : '#0d1316');
  fillQuad(ctx, [[0, 412], [236, 350], [640, 342], [1036, 352], [1280, 418], [1280, 624], [1036, 492], [640, 480], [236, 488], [0, 616]], wainscotBack);

  // Chair rail molding with warm/cool specular highlight
  ctx.beginPath();
  ctx.moveTo(0, 412);
  ctx.lineTo(236, 350);
  ctx.lineTo(640, 342);
  ctx.lineTo(1036, 352);
  ctx.lineTo(1280, 418);
  ctx.strokeStyle = dawn
    ? 'rgba(255, 212, 142, 0.45)'
    : state.lampLit
      ? `rgba(232, 184, 102, ${0.32 * flicker})`
      : 'rgba(130, 188, 226, 0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Recessed wainscoting panels on back wall
  for (let x = 254; x < 1000; x += 96) {
    if (x > 828 && x < 1015) continue; // Doorway opening
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 366, 78, 98);
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, 369, 72, 92);
  }

  // Corner vertical creases
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(236, 72);
  ctx.lineTo(236, 488);
  ctx.moveTo(1036, 74);
  ctx.lineTo(1036, 492);
  ctx.stroke();

  // Converging timber floorboards filling all the way to y=720
  const floorGrad = ctx.createLinearGradient(0, 480, 0, 720);
  if (dawn) {
    floorGrad.addColorStop(0, '#3a2a1e');
    floorGrad.addColorStop(0.5, '#2c1f16');
    floorGrad.addColorStop(1, '#1b130d');
  } else {
    floorGrad.addColorStop(0, '#1e1915');
    floorGrad.addColorStop(0.55, '#151210');
    floorGrad.addColorStop(1, '#0c0b0a');
  }
  fillQuad(ctx, [[0, 616], [236, 488], [640, 480], [1036, 492], [1280, 624], [1280, 720], [0, 720]], floorGrad);

  // Perspective plank seams & wood grain highlights converging toward (640, 415)
  const vpX = 640;
  const vpY = 415;
  for (let i = -9; i <= 9; i += 1) {
    const bottomX = 640 + i * 112;
    const tStart = (486 - vpY) / (720 - vpY);
    const topX = vpX + (bottomX - vpX) * tStart;
    ctx.beginPath();
    ctx.moveTo(topX, 486);
    ctx.lineTo(bottomX, 720);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.46)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(topX + 2, 486);
    ctx.lineTo(bottomX + 3, 720);
    ctx.strokeStyle = dawn ? 'rgba(255, 206, 138, 0.08)' : 'rgba(215, 175, 115, 0.05)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Horizontal plank cross-joints & grain arcs
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = 1.2;
  for (const fy of [518, 558, 606, 662]) {
    ctx.beginPath();
    ctx.moveTo(60, fy);
    ctx.lineTo(1220, fy);
    ctx.stroke();
  }

  // Warm floor pool under desk when lamp is lit
  if (state.lampLit && !dawn) {
    const pool = ctx.createRadialGradient(355, 535, 20, 365, 545, 290);
    pool.addColorStop(0, `rgba(255, 192, 92, ${0.28 * flicker})`);
    pool.addColorStop(0.55, `rgba(235, 152, 56, ${0.11 * flicker})`);
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(70, 460, 620, 250);
  }
}

function paintArchedHarbourWindow(ctx, state, t, dawn) {
  // Perspective arched window on right receding wall (x: 1122..1260, y: 84..424),
  // leaving an open plaster wall bay (x: 1040..1118) bathed in the diagonal moonlight shaft.
  ctx.save();

  ctx.beginPath();
  ctx.moveTo(1122, 404);
  ctx.lineTo(1122, 166);
  ctx.quadraticCurveTo(1122, 94, 1188, 82);
  ctx.quadraticCurveTo(1258, 74, 1258, 160);
  ctx.lineTo(1258, 434);
  ctx.closePath();

  const skyGrad = ctx.createLinearGradient(1188, 82, 1188, 390);
  if (dawn) {
    skyGrad.addColorStop(0, '#446684');
    skyGrad.addColorStop(0.48, '#d98a5f');
    skyGrad.addColorStop(0.82, '#ffd089');
    skyGrad.addColorStop(1, '#f7e3ad');
  } else {
    skyGrad.addColorStop(0, '#071628');
    skyGrad.addColorStop(0.55, '#102b46');
    skyGrad.addColorStop(1, '#1d4463');
  }
  ctx.fillStyle = skyGrad;
  ctx.fill();
  ctx.clip();

  if (dawn) {
    const sun = ctx.createRadialGradient(1192, 304, 6, 1192, 304, 88);
    sun.addColorStop(0, 'rgba(255, 250, 218, 0.96)');
    sun.addColorStop(0.45, 'rgba(255, 204, 122, 0.55)');
    sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(1118, 180, 150, 210);
  } else {
    const moonHalo = ctx.createRadialGradient(1164, 152, 9, 1164, 152, 54);
    moonHalo.addColorStop(0, 'rgba(226, 244, 255, 0.95)');
    moonHalo.addColorStop(0.34, 'rgba(162, 212, 248, 0.42)');
    moonHalo.addColorStop(1, 'rgba(110, 175, 230, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(1164, 152, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eef8ff';
    ctx.beginPath();
    ctx.arc(1164, 152, 15.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant harbour sea & breakwater headland with lighthouse
  ctx.fillStyle = dawn ? '#2f4e5c' : '#091a29';
  ctx.fillRect(1118, 326, 146, 112);

  ctx.strokeStyle = dawn ? 'rgba(255, 224, 154, 0.55)' : 'rgba(168, 216, 250, 0.3)';
  ctx.lineWidth = 1.6;
  for (let wy = 340; wy < 405; wy += 11) {
    ctx.beginPath();
    ctx.moveTo(1134 + Math.sin(t + wy) * 4, wy);
    ctx.lineTo(1196 + Math.cos(t + wy) * 5, wy + 2);
    ctx.stroke();
  }

  ctx.fillStyle = dawn ? '#23313a' : '#06111b';
  ctx.beginPath();
  ctx.moveTo(1184, 332);
  ctx.quadraticCurveTo(1216, 308, 1262, 322);
  ctx.lineTo(1262, 342);
  ctx.lineTo(1184, 342);
  ctx.closePath();
  ctx.fill();

  ctx.fillRect(1216, 276, 10, 42);
  ctx.fillStyle = dawn ? '#ffe49e' : '#dff4ff';
  ctx.fillRect(1217, 269, 8, 7);

  if (!dawn) {
    const sweep = Math.sin(t * 0.65) * 0.24;
    const beamGrad = ctx.createLinearGradient(1221, 272, 1118, 235);
    beamGrad.addColorStop(0, 'rgba(220, 245, 255, 0.68)');
    beamGrad.addColorStop(1, 'rgba(165, 215, 255, 0)');
    ctx.save();
    ctx.translate(1221, 272);
    ctx.rotate(sweep);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-140, -32);
    ctx.lineTo(-140, 8);
    ctx.closePath();
    ctx.fillStyle = beamGrad;
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(195, 228, 255, 0.42)';
    ctx.lineWidth = 1.35;
    for (const drop of RAIN_DROPS) {
      const prog = (drop.v + t * drop.speed) % 1;
      const rx = 1126 + drop.u * 130 - prog * 16;
      const ry = 86 + prog * 336;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + drop.len);
      ctx.stroke();
    }
  }

  // Leaded window muntins
  ctx.strokeStyle = '#0a1419';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(1188, 82);
  ctx.lineTo(1188, 424);
  for (const my of [186, 264, 342]) {
    ctx.moveTo(1120, my);
    ctx.lineTo(1260, my + 15);
  }
  ctx.stroke();
  ctx.restore();

  // Heavy moulded window frame & stone sill
  ctx.beginPath();
  ctx.moveTo(1122, 404);
  ctx.lineTo(1122, 166);
  ctx.quadraticCurveTo(1122, 94, 1188, 82);
  ctx.quadraticCurveTo(1258, 74, 1258, 160);
  ctx.lineTo(1258, 434);
  ctx.closePath();
  ctx.strokeStyle = dawn ? '#4b3b2c' : '#1b2c35';
  ctx.lineWidth = 8;
  ctx.stroke();

  fillQuad(ctx, [[1112, 404], [1266, 436], [1266, 450], [1112, 416]], dawn ? '#5c4734' : '#243a47');

  // Moon-painted numerals "19" anchored directly on the upper right plaster wall inside the
  // diagonal moonlight shaft: completely hidden when lamp is ON, glowing brightly when lamp is OFF.
  if (!dawn && !state.lampLit) {
    ctx.save();
    ctx.translate(1078, 274);
    ctx.transform(1, 0.1, 0, 1, 0, 0);

    const wallGlow = ctx.createRadialGradient(0, -4, 4, 0, -4, 54);
    wallGlow.addColorStop(0, 'rgba(150, 238, 255, 0.34)');
    wallGlow.addColorStop(0.55, 'rgba(102, 198, 245, 0.14)');
    wallGlow.addColorStop(1, 'rgba(70, 160, 230, 0)');
    ctx.fillStyle = wallGlow;
    ctx.beginPath();
    ctx.arc(0, -4, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#7cf2ff';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#e5fdff';

    // Hand-painted crescent moon emblem above the painted numerals 19
    ctx.beginPath();
    ctx.arc(0, -28, 10.5, 0.35, Math.PI * 1.72);
    ctx.quadraticCurveTo(-4, -27, 6, -19);
    ctx.closePath();
    ctx.fill();

    ctx.font = '900 38px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('19', 0, 10);
    ctx.restore();
  }
}

function paintBookcaseAndCabinet(ctx, state, anim, dawn, flicker) {
  // Tall bookcase receding on the left wall (x: 102..226, y: 94..512)
  const bcNudge = anim.getNudgeOffset('bookcase', anim.time);
  ctx.save();
  ctx.translate(bcNudge * 0.4, 0);

  fillQuad(ctx, [[102, 92], [226, 114], [226, 492], [102, 536]], '#1c130e');
  fillQuad(ctx, [[110, 102], [220, 122], [220, 482], [110, 522]], '#0e0a08');

  // Four perspective shelves with bold coloured leather book spines
  const shelves = [
    { yL: 174, yR: 185, colors: ['#8e2428', '#c58f36', '#21586e', '#356b48', '#7b2e2e', '#d6bc84', '#2a4768'] },
    { yL: 248, yR: 254, colors: ['#2e5c6e', '#9c2c2c', '#3d7252', '#c8963c', '#5e3b68', '#8b322c', '#d5be8c'] },
    { yL: 322, yR: 323, colors: ['#b6822d', '#244d63', '#842327', '#356847', '#c9b07a', '#6d2a34', '#295768'] },
    { yL: 396, yR: 392, colors: ['#782428', '#2d5d48', '#ba8832', '#264d66', '#8d3528', '#cbb17c'] },
  ];

  for (const shelf of shelves) {
    let curX = 114;
    for (let b = 0; b < shelf.colors.length; b += 1) {
      const bw = 13 + (b % 3) * 2;
      if (curX + bw > 217) break;
      const frac = (curX - 110) / 110;
      const baseY = shelf.yL + (shelf.yR - shelf.yL) * frac;
      const bh = 44 + ((b * 7) % 14);
      ctx.fillStyle = shelf.colors[b];
      ctx.fillRect(curX, baseY - bh, bw - 1.5, bh);
      // Gold spine bands
      ctx.fillStyle = 'rgba(246, 210, 126, 0.72)';
      ctx.fillRect(curX + 1, baseY - bh + 7, bw - 3.5, 2.2);
      ctx.fillRect(curX + 1, baseY - 10, bw - 3.5, 2.2);
      curX += bw;
    }
    // Shelf plank
    ctx.beginPath();
    ctx.moveTo(108, shelf.yL);
    ctx.lineTo(222, shelf.yR);
    ctx.lineTo(222, shelf.yR + 7);
    ctx.lineTo(108, shelf.yL + 7);
    ctx.closePath();
    ctx.fillStyle = '#362317';
    ctx.fill();
  }

  // Bookcase right edge catching warm banker's lamp highlight
  ctx.strokeStyle = state.lampLit || dawn
    ? `rgba(244, 192, 106, ${dawn ? 0.45 : 0.48 * flicker})`
    : 'rgba(130, 180, 210, 0.16)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(225, 114);
  ctx.lineTo(225, 490);
  ctx.stroke();
  ctx.restore();

  // Glass-front instrument cabinet on back wall left (x: 250..374, y: 122..368)
  const cabNudge = anim.getNudgeOffset('glass-cabinet', anim.time);
  ctx.save();
  ctx.translate(cabNudge * 0.5, 0);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(256, 128, 124, 246);

  // Walnut case
  const cabGrad = ctx.createLinearGradient(250, 122, 374, 122);
  cabGrad.addColorStop(0, '#2a1b13');
  cabGrad.addColorStop(1, '#3d281b');
  ctx.fillStyle = cabGrad;
  ctx.fillRect(250, 122, 124, 244);

  // Crown molding
  ctx.fillStyle = '#472f20';
  ctx.fillRect(244, 116, 136, 10);

  // Interior dark velvet backing
  ctx.fillStyle = '#0d1c21';
  ctx.fillRect(260, 136, 104, 216);

  // Interior shelves & maritime artifacts (brass sextant, emerald bottle, ledgers)
  ctx.fillStyle = '#342217';
  ctx.fillRect(260, 204, 104, 6);
  ctx.fillRect(260, 276, 104, 6);

  // Brass sextant silhouette on top shelf
  ctx.strokeStyle = '#e5bc65';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(292, 174, 18, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.moveTo(292, 168);
  ctx.lineTo(279, 196);
  ctx.moveTo(292, 168);
  ctx.lineTo(305, 196);
  ctx.stroke();

  // Sea-glass sounding bottle & brass compass box
  ctx.fillStyle = '#257d6b';
  ctx.fillRect(328, 166, 16, 36);
  ctx.fillRect(332, 158, 8, 9);

  // Middle shelf rolled charts & brass weight
  ctx.fillStyle = '#dfd0ab';
  ctx.fillRect(268, 256, 46, 9);
  ctx.fillRect(272, 246, 40, 8);
  ctx.fillStyle = '#d4a64a';
  ctx.beginPath();
  ctx.arc(336, 263, 11, 0, Math.PI * 2);
  ctx.fill();

  // Bottom shelf archive folios
  for (let fx = 268; fx < 352; fx += 14) {
    ctx.fillStyle = fx % 28 === 0 ? '#792629' : '#264d5e';
    ctx.fillRect(fx, 304, 11, 46);
  }

  // Leaded glass panes & diagonal glass reflection sheen
  ctx.fillStyle = 'rgba(185, 232, 248, 0.08)';
  ctx.fillRect(260, 136, 49, 216);
  ctx.fillRect(315, 136, 49, 216);

  ctx.strokeStyle = 'rgba(225, 245, 255, 0.17)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(268, 152);
  ctx.lineTo(298, 212);
  ctx.moveTo(324, 162);
  ctx.lineTo(354, 224);
  ctx.stroke();

  // Center stile & brass handles
  ctx.fillStyle = '#3b261a';
  ctx.fillRect(309, 134, 6, 220);
  ctx.fillStyle = '#ebb95b';
  ctx.beginPath();
  ctx.arc(305, 245, 3, 0, Math.PI * 2);
  ctx.arc(319, 245, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintWallClockAndChart(ctx, state, anim, t, dawn) {
  // 1. Stopped Wall Clock at 7:42 (x: 424..514, y: 114..274)
  const clkNudge = anim.getNudgeOffset('wall-clock', t);
  ctx.save();
  ctx.translate(clkNudge * 0.5, 0);

  // Cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(430, 120, 90, 156);

  // Carved walnut clock body
  const caseGrad = ctx.createLinearGradient(424, 114, 514, 114);
  caseGrad.addColorStop(0, '#432b1c');
  caseGrad.addColorStop(1, '#26170e');
  ctx.fillStyle = caseGrad;
  ctx.beginPath();
  ctx.roundRect(424, 118, 90, 134, [44, 44, 6, 6]);
  ctx.fill();
  ctx.strokeStyle = '#c8973e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pendulum glass window (y: 204..242) with stopped brass pendulum bob
  ctx.fillStyle = '#111c21';
  ctx.beginPath();
  ctx.roundRect(444, 206, 50, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#a87d31';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(469, 206);
  ctx.lineTo(465, 228);
  ctx.stroke();
  ctx.fillStyle = '#f0c76e';
  ctx.beginPath();
  ctx.arc(465, 230, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Large crisp ivory clock dial (cx=469, cy=164, r=35)
  ctx.beginPath();
  ctx.arc(469, 164, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#d4a348';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(469, 164, 32, 0, Math.PI * 2);
  ctx.fillStyle = '#fbf3de';
  ctx.fill();

  // Hour tick marks around dial
  for (let h = 0; h < 12; h += 1) {
    const ang = (h * Math.PI) / 6 - Math.PI / 2;
    const r1 = h % 3 === 0 ? 23 : 26;
    ctx.beginPath();
    ctx.moveTo(469 + Math.cos(ang) * r1, 164 + Math.sin(ang) * r1);
    ctx.lineTo(469 + Math.cos(ang) * 30, 164 + Math.sin(ang) * 30);
    ctx.strokeStyle = '#1e150c';
    ctx.lineWidth = h % 3 === 0 ? 2.4 : 1.4;
    ctx.stroke();
  }

  // Cardinal numerals 12, 3, 6, 9 on clock face
  ctx.fillStyle = '#24170c';
  ctx.font = '900 8.5px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', 469, 143);
  ctx.fillText('3', 490, 164);
  ctx.fillText('6', 469, 185);
  ctx.fillText('9', 448, 164);

  // Hands stopped unmistakably at 7:42:
  // Hour hand: 7 + 42/60 = 7.7 hours -> 231 deg from 12 o'clock
  const hourAngle = ((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  // Minute hand: 42 minutes -> 252 deg from 12 o'clock
  const minAngle = (42 / 60) * Math.PI * 2 - Math.PI / 2;

  ctx.strokeStyle = '#191109';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(469, 164);
  ctx.lineTo(469 + Math.cos(hourAngle) * 17, 164 + Math.sin(hourAngle) * 17);
  ctx.stroke();

  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(469, 164);
  ctx.lineTo(469 + Math.cos(minAngle) * 26, 164 + Math.sin(minAngle) * 26);
  ctx.stroke();

  // Crimson sweep hand: points to 12 until 3 bells are rung, then twitches to III (3 o'clock)!
  const secAngle = state.clockCompartmentOpen ? 0 : -Math.PI / 2;
  ctx.strokeStyle = '#b42328';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(469, 164);
  ctx.lineTo(469 + Math.cos(secAngle) * 27, 164 + Math.sin(secAngle) * 27);
  ctx.stroke();

  ctx.fillStyle = '#c8973e';
  ctx.beginPath();
  ctx.arc(469, 164, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Clock base plinth + hidden compartment (y: 250..274)
  ctx.fillStyle = '#311e13';
  ctx.fillRect(420, 250, 98, 22);
  ctx.strokeStyle = '#9a712b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(426, 254, 86, 14);

  if (state.clockCompartmentOpen) {
    // Open secret drawer in clock base
    ctx.fillStyle = '#19100a';
    ctx.fillRect(430, 255, 78, 18);
    if (!state.plateTaken) {
      // Gleaming engraved brass plate sticking out of the clock base!
      const pulse = 0.78 + 0.22 * Math.sin(t * 4.5);
      ctx.save();
      ctx.shadowColor = `rgba(255, 215, 110, ${pulse})`;
      ctx.shadowBlur = 14;
      const plateGrad = ctx.createLinearGradient(438, 257, 500, 282);
      plateGrad.addColorStop(0, '#ffe49c');
      plateGrad.addColorStop(1, '#c58f32');
      ctx.fillStyle = plateGrad;
      ctx.fillRect(438, 257, 62, 23);
      ctx.strokeStyle = '#5a3b0c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(441, 260, 56, 17);
      ctx.restore();
    }
  }
  ctx.restore();

  // 2. Crooked Framed Harbour Chart (centre back wall: x: 548..734, y: 116..278, tilted -3.4 deg)
  const chartNudge = anim.getNudgeOffset('harbour-chart', t);
  ctx.save();
  ctx.translate(641 + chartNudge * 0.6, 197);
  ctx.rotate(-0.06);

  // Brass hanging nail & crooked wire above frame
  ctx.strokeStyle = 'rgba(215, 175, 95, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-42, -80);
  ctx.lineTo(2, -94);
  ctx.lineTo(44, -80);
  ctx.stroke();
  ctx.fillStyle = '#e6bd64';
  ctx.beginPath();
  ctx.arc(2, -94, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Angled drop shadow creating unease
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.fillRect(-89, -75, 192, 166);

  // Heavy tarnished gilt & walnut picture frame
  const frameGrad = ctx.createLinearGradient(-95, -82, 95, 82);
  frameGrad.addColorStop(0, '#cfa048');
  frameGrad.addColorStop(0.5, '#7e5920');
  frameGrad.addColorStop(1, '#4c3310');
  ctx.fillStyle = frameGrad;
  ctx.fillRect(-95, -82, 190, 164);

  // Aged parchment map canvas inside frame
  const mapGrad = ctx.createLinearGradient(-83, -70, 83, 70);
  mapGrad.addColorStop(0, state.redLensUsedOnChart ? '#f5d2c8' : '#f5e7c6');
  mapGrad.addColorStop(1, state.redLensUsedOnChart ? '#dfb0a0' : '#d8be8a');
  ctx.fillStyle = mapGrad;
  ctx.fillRect(-83, -70, 166, 140);

  // Inner chart survey border & title ribbon
  ctx.strokeStyle = 'rgba(84, 54, 18, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-77, -64, 154, 128);
  ctx.fillStyle = '#5a3a14';
  ctx.font = '900 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOUR SOUND BEACONS', 0, -51);

  // Coastline headlands & sound channels
  ctx.fillStyle = 'rgba(34, 88, 104, 0.28)';
  ctx.beginPath();
  ctx.moveTo(-77, -14);
  ctx.quadraticCurveTo(-28, -36, 18, -10);
  ctx.quadraticCurveTo(52, 8, 77, -14);
  ctx.lineTo(77, 64);
  ctx.lineTo(-77, 64);
  ctx.closePath();
  ctx.fill();

  // Three prominent lighthouse beacons with flash counts (3 -> 1 -> 4)
  const beacons = [
    { x: -50, y: -6, count: '3', flashes: 3 },
    { x: -2, y: 16, count: '1', flashes: 1 },
    { x: 48, y: -2, count: '4', flashes: 4 },
  ];

  // Red tide route arrow connecting the 3 lighthouses
  ctx.strokeStyle = '#982226';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(-44, -4);
  ctx.quadraticCurveTo(-24, 14, -6, 16);
  ctx.quadraticCurveTo(22, 16, 42, 0);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const b of beacons) {
    // Golden lantern halo + flash rays
    const halo = ctx.createRadialGradient(b.x, b.y - 16, 1, b.x, b.y - 16, 16);
    halo.addColorStop(0, 'rgba(255, 210, 86, 0.65)');
    halo.addColorStop(1, 'rgba(255, 190, 60, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(b.x, b.y - 16, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#cc7e10';
    ctx.lineWidth = 2.4;
    for (let f = 0; f < b.flashes; f += 1) {
      const a = -Math.PI * 0.82 + (f / Math.max(1, b.flashes - 1 || 1)) * Math.PI * 0.64;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - 16);
      ctx.lineTo(b.x + Math.cos(a) * 16, b.y - 16 + Math.sin(a) * 16);
      ctx.stroke();
    }
    // Striped red & white lighthouse tower
    ctx.fillStyle = '#24180e';
    ctx.fillRect(b.x - 4.5, b.y - 14, 9, 18);
    ctx.fillStyle = '#f8f0dc';
    ctx.fillRect(b.x - 3.5, b.y - 9, 7, 5);
    ctx.fillStyle = '#9e2428';
    ctx.fillRect(b.x - 3.5, b.y - 13, 7, 4);
    ctx.fillStyle = '#ffc342';
    ctx.beginPath();
    ctx.arc(b.x, b.y - 16, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Bold readable numeral badge
    ctx.fillStyle = '#7e171b';
    ctx.font = '900 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.count, b.x, b.y + 23);
  }

  // Bottom tide direction legend strip
  ctx.fillStyle = '#3f2811';
  ctx.font = '900 9.5px "Trebuchet MS", sans-serif';
  ctx.fillText('R  →  L  →  R', -12, 54);

  // Compass rose in corner of chart
  ctx.strokeStyle = '#3b2916';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(62, 46, 12, 0, Math.PI * 2);
  ctx.moveTo(62, 31);
  ctx.lineTo(62, 61);
  ctx.moveTo(47, 46);
  ctx.lineTo(77, 46);
  ctx.stroke();

  if (dawn) {
    ctx.fillStyle = 'rgba(255, 205, 130, 0.14)';
    ctx.fillRect(-83, -70, 166, 140);
  }
  ctx.restore();
}

function paintIronSafe(ctx, state, anim, dawn, flicker) {
  // Heavy riveted iron safe directly under the harbour chart (x: 568..716, y: 336..494)
  const safeNudge = anim.getNudgeOffset('iron-safe', anim.time);
  ctx.save();
  ctx.translate(safeNudge, 0);

  // Floor shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.ellipse(642, 496, 86, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iron body with light left side and shadowed right side
  const safeGrad = ctx.createLinearGradient(568, 336, 716, 494);
  safeGrad.addColorStop(0, dawn ? '#36464d' : '#26353c');
  safeGrad.addColorStop(0.55, '#192429');
  safeGrad.addColorStop(1, '#0e1518');
  ctx.fillStyle = safeGrad;
  ctx.beginPath();
  ctx.roundRect(568, 336, 148, 156, 6);
  ctx.fill();

  // Brass trim frame & corner rivets
  ctx.strokeStyle = state.lampLit || dawn
    ? `rgba(222, 174, 88, ${dawn ? 0.8 : 0.75 * flicker})`
    : 'rgba(175, 146, 88, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(574, 342, 136, 144);

  if (state.safeOpen) {
    // Dark recessed safe cavity + open heavy door swung ajar on right hinges
    ctx.fillStyle = '#070d10';
    ctx.fillRect(580, 348, 124, 132);
    ctx.fillStyle = '#202d33';
    ctx.fillRect(580, 412, 124, 5);

    // Swung-open thick door panel on right side
    fillQuad(ctx, [[704, 342], [748, 356], [748, 498], [704, 486]], '#1c282e');
    ctx.strokeStyle = '#d9aa4e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(704, 342);
    ctx.lineTo(748, 356);
    ctx.lineTo(748, 498);
    ctx.lineTo(704, 486);
    ctx.stroke();
  } else {
    // Closed heavy door inset, hinges, T-handle, and large gleaming brass dial
    ctx.fillStyle = '#141e23';
    ctx.fillRect(582, 350, 120, 128);
    ctx.strokeStyle = '#40535c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(582, 350, 120, 128);

    // External hinges on right
    ctx.fillStyle = '#c8973e';
    ctx.fillRect(698, 362, 10, 22);
    ctx.fillRect(698, 444, 10, 22);

    // Corner brass rivets
    for (const [rx, ry] of [[590, 358], [692, 358], [590, 470], [692, 470]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Large circular brass combination dial (pops at 380px!)
    const cx = 636;
    const cy = 414;
    ctx.beginPath();
    ctx.arc(cx, cy, 33, 0, Math.PI * 2);
    const dialRim = ctx.createRadialGradient(cx - 8, cy - 8, 5, cx, cy, 33);
    dialRim.addColorStop(0, '#ffe399');
    dialRim.addColorStop(0.65, '#c99438');
    dialRim.addColorStop(1, '#6b4a14');
    ctx.fillStyle = dialRim;
    ctx.fill();

    // Dark number track & tick marks
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#10181c';
    ctx.fill();

    for (let n = 0; n < 10; n += 1) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.lineTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
      ctx.strokeStyle = '#ffd97d';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Center brass knob
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#f2c76b';
    ctx.fill();

    // Brass T-handle to the right of the dial
    ctx.strokeStyle = '#e4b659';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(682, 398);
    ctx.lineTo(682, 430);
    ctx.moveTo(673, 414);
    ctx.lineTo(682, 414);
    ctx.stroke();
  }
  ctx.restore();
}

function paintBrassFernPot(ctx, anim, dawn, flicker) {
  // Potted parlour fern in hammered brass pot between desk and safe (x: 482..540, y: 392..494)
  const nudge = anim.getNudgeOffset('brass-plant', anim.time);
  ctx.save();
  ctx.translate(510 + nudge * 0.5, 462);

  // Floor shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fern fronds (lit emerald on left, deep teal-green on right)
  const fronds = [
    [-28, -48, -12, -32, '#2d7d52'],
    [-20, -68, -6, -42, '#359462'],
    [0, -74, 2, -44, '#276e4a'],
    [20, -64, 10, -40, '#1d573b'],
    [30, -44, 14, -28, '#17452f'],
  ];
  for (const [tx, ty, cx, cy, col] of fronds) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(cx, cy, tx, ty);
    ctx.stroke();
  }

  // Hammered brass planter pot
  const potGrad = ctx.createLinearGradient(-22, -12, 22, 26);
  potGrad.addColorStop(0, dawn || flicker > 0 ? '#f6cd75' : '#b38c46');
  potGrad.addColorStop(0.55, '#b8832c');
  potGrad.addColorStop(1, '#583b10');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -12);
  ctx.lineTo(22, -12);
  ctx.lineTo(16, 28);
  ctx.lineTo(-16, 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffd984';
  ctx.fillRect(-24, -15, 48, 5);
  ctx.restore();
}

function paintShipsBellBracket(ctx, state, anim, t) {
  // Authentic nautical cast-brass ship's bell: wrought-iron wall scroll bracket, clevis shackle,
  // rounded crown dome, twin sounding ribs, wide flared sound-bow rim, dark hollow mouth,
  // gleaming clapper ball, and braided bell-rope lanyard with monkey's-fist knot (x: 752..828).
  const swing = anim.getBellSwingAngle(t) + Math.sin(t * 0.8) * 0.012;
  const ripple = anim.getBellRippleProgress(t);

  // Cast-iron wall mounting backplate & projecting scroll arm
  ctx.save();
  ctx.fillStyle = '#111b20';
  ctx.beginPath();
  ctx.roundRect(754, 126, 14, 44, 4);
  ctx.fill();
  ctx.strokeStyle = '#384d57';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Brass mounting bolts on wall plate
  ctx.fillStyle = '#e5b95c';
  ctx.beginPath();
  ctx.arc(761, 134, 2.5, 0, Math.PI * 2);
  ctx.arc(761, 162, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Heavy wrought-iron bracket arm & decorative S-scroll brace projecting right to x=792
  ctx.strokeStyle = '#18262d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(764, 134);
  ctx.lineTo(796, 134);
  ctx.stroke();

  ctx.strokeStyle = '#2c404a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(764, 158);
  ctx.quadraticCurveTo(778, 156, 788, 135);
  ctx.stroke();

  // Iron U-clevis shackle hanging at (792, 136..150)
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(786, 136);
  ctx.lineTo(786, 149);
  ctx.lineTo(798, 149);
  ctx.lineTo(798, 136);
  ctx.stroke();
  ctx.restore();

  // Expanding golden sound-wave arcs when rung
  if (ripple !== null) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 217, 120, ${(1 - ripple) * 0.75})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(792, 198, 30 + ripple * 64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Swinging cast-bronze ship's bell pivoting from shackle pin (792, 148)
  ctx.save();
  ctx.translate(792, 148);
  ctx.rotate(swing);

  // Drop shadow on wall behind bell
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-4, 38, 28, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top brass crown staple / canon ear
  ctx.strokeStyle = '#ffe396';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 4, 5.5, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c89232';
  ctx.fillRect(-8, 5, 16, 6);

  // Rounded hemispherical bell dome -> waist -> wide flared sound-bow rim
  const bellGrad = ctx.createLinearGradient(-32, 12, 34, 58);
  bellGrad.addColorStop(0, '#fff2ba');
  bellGrad.addColorStop(0.24, '#f3c45d');
  bellGrad.addColorStop(0.58, '#c88e2b');
  bellGrad.addColorStop(1, '#5e3c0b');
  ctx.fillStyle = bellGrad;

  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.bezierCurveTo(-19, 12, -21, 22, -22, 36);
  ctx.bezierCurveTo(-23, 47, -33, 53, -35, 58);
  ctx.lineTo(35, 58);
  ctx.bezierCurveTo(33, 53, 23, 47, 22, 36);
  ctx.bezierCurveTo(21, 22, 19, 12, 8, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#472c06';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Curved specular highlight down the left side of the bell dome
  ctx.strokeStyle = 'rgba(255, 250, 220, 0.72)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 16);
  ctx.quadraticCurveTo(-16, 32, -24, 52);
  ctx.stroke();

  // Twin raised horizontal sounding ribs around bell shoulder & waist
  ctx.strokeStyle = '#ffe59c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 25);
  ctx.quadraticCurveTo(0, 28, 20, 25);
  ctx.moveTo(-23, 43);
  ctx.quadraticCurveTo(0, 46, 23, 43);
  ctx.stroke();

  // Dark hollow bell mouth opening + gleaming flared brass rim
  ctx.fillStyle = '#211304';
  ctx.beginPath();
  ctx.ellipse(0, 58, 34, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe79e';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Round gleaming brass clapper ball suspended inside/below the dark bell mouth
  ctx.strokeStyle = '#8c611e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 53);
  ctx.lineTo(0, 63);
  ctx.stroke();

  const clapGrad = ctx.createRadialGradient(-2, 62, 1, 0, 64, 7);
  clapGrad.addColorStop(0, '#fff4c2');
  clapGrad.addColorStop(0.6, '#dfa842');
  clapGrad.addColorStop(1, '#6b450e');
  ctx.fillStyle = clapGrad;
  ctx.beginPath();
  ctx.arc(0, 64, 6.8, 0, Math.PI * 2);
  ctx.fill();

  // Thick braided cream bell-rope lanyard with monkey's-fist knot & tassel
  ctx.strokeStyle = '#efe0bc';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(0, 71);
  ctx.quadraticCurveTo(4, 96, 0, 120);
  ctx.stroke();

  // Rope braid twist marks
  ctx.strokeStyle = '#9c7c4c';
  ctx.lineWidth = 1.4;
  for (let ry = 76; ry <= 114; ry += 7) {
    ctx.beginPath();
    ctx.moveTo(-2.5, ry);
    ctx.lineTo(3, ry + 3);
    ctx.stroke();
  }

  // Monkey's-fist knot + splayed hemp tassel
  ctx.fillStyle = '#f5e6c4';
  ctx.strokeStyle = '#8c6d3e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 122, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#ead8b1';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-2, 128);
  ctx.lineTo(-5, 137);
  ctx.moveTo(0, 128);
  ctx.lineTo(0, 138);
  ctx.moveTo(2, 128);
  ctx.lineTo(5, 137);
  ctx.stroke();
  ctx.restore();

  // Brass Bell Plaque mounted below rope (x: 754..826, y: 298..334)
  const plaqueNudge = anim.getNudgeOffset('bell-plaque', t);
  ctx.save();
  ctx.translate(plaqueNudge * 0.4, 0);
  const plqGrad = ctx.createLinearGradient(754, 298, 826, 334);
  plqGrad.addColorStop(0, '#e3b65a');
  plqGrad.addColorStop(1, '#986c22');
  ctx.fillStyle = plqGrad;
  ctx.beginPath();
  ctx.roundRect(754, 298, 72, 34, 4);
  ctx.fill();
  ctx.strokeStyle = '#3b2608';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(758, 302, 64, 26);

  ctx.fillStyle = '#231504';
  ctx.font = '900 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RING FOR', 790, 314);
  ctx.fillText('EACH LIGHT', 790, 325);
  ctx.restore();
}

function paintTideDoor(ctx, state, anim, t, dawn) {
  // Goal anchor in right third: stone/brass doorframe + Locks 0/3 plaque + oxblood red door + 3 big brass locks
  const openCount = countOpenDoorLocks(state);
  const doorNudge = anim.getNudgeOffset('tide-door', t);

  // 1. Prominent illuminated brass status plaque above the door (x: 852..1016, y: 62..100)
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.roundRect(855, 66, 164, 38, 6);
  ctx.fill();

  const headerGrad = ctx.createLinearGradient(852, 62, 1016, 100);
  headerGrad.addColorStop(0, '#271c0c');
  headerGrad.addColorStop(1, '#151008');
  ctx.fillStyle = headerGrad;
  ctx.beginPath();
  ctx.roundRect(852, 62, 164, 38, 6);
  ctx.fill();
  ctx.strokeStyle = openCount === 3 ? '#7ef7b2' : '#f4ca6e';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = openCount === 3 ? '#96ffd0' : '#ffe49e';
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`LOCKS  ${openCount} / 3`, 934, 82);
  ctx.restore();

  // Heavy iron-and-stone flood coaming frame around door (x: 838..1030, y: 104..504)
  ctx.fillStyle = '#182125';
  ctx.fillRect(836, 104, 196, 400);
  ctx.strokeStyle = '#c8973e';
  ctx.lineWidth = 3;
  ctx.strokeRect(840, 108, 188, 392);

  if (dawn) {
    // DOOR OPEN TO DAWN HARBOUR LIGHT + STONE HARBOUR QUAY LANDING!
    const doorwayGrad = ctx.createLinearGradient(934, 112, 934, 430);
    doorwayGrad.addColorStop(0, '#5a7f9c');
    doorwayGrad.addColorStop(0.42, '#ee9b6c');
    doorwayGrad.addColorStop(0.75, '#ffd88e');
    doorwayGrad.addColorStop(0.8, '#3d6978');
    doorwayGrad.addColorStop(1, '#29505e');
    ctx.fillStyle = doorwayGrad;
    ctx.fillRect(846, 112, 176, 318);

    // Rising sun disc & golden water reflection above the stone quay
    const sunDisc = ctx.createRadialGradient(940, 304, 6, 940, 304, 76);
    sunDisc.addColorStop(0, '#fffdf0');
    sunDisc.addColorStop(0.35, 'rgba(255, 224, 145, 0.85)');
    sunDisc.addColorStop(1, 'rgba(255, 180, 95, 0)');
    ctx.fillStyle = sunDisc;
    ctx.fillRect(846, 200, 176, 160);

    // Distant headland & lighthouse across the harbour water
    ctx.fillStyle = '#303f47';
    ctx.beginPath();
    ctx.moveTo(846, 340);
    ctx.quadraticCurveTo(896, 322, 938, 338);
    ctx.lineTo(846, 342);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(886, 304, 7, 24);
    ctx.fillStyle = '#fff5c8';
    ctx.fillRect(886, 299, 7, 5);

    // Shimmering dawn tide ripples beyond the stone quay edge (y: 350..418)
    ctx.strokeStyle = 'rgba(255, 240, 185, 0.72)';
    ctx.lineWidth = 2;
    for (let ry = 352; ry < 418; ry += 12) {
      const span = 18 + (ry - 352) * 0.42;
      ctx.beginPath();
      ctx.moveTo(940 - span, ry);
      ctx.lineTo(940 + span, ry);
      ctx.stroke();
    }

    // Solid weathered granite harbour quay / stone landing threshold outside the open door (y: 420..496)
    ctx.fillStyle = '#edd2a4';
    ctx.fillRect(846, 420, 176, 7); // Sunlit granite curb coping
    const quayGrad = ctx.createLinearGradient(934, 427, 934, 496);
    quayGrad.addColorStop(0, '#787166');
    quayGrad.addColorStop(1, '#49453f');
    ctx.fillStyle = quayGrad;
    ctx.fillRect(846, 427, 176, 69);

    // Flagstone paving joints & perspective lines on the stone quay landing
    ctx.strokeStyle = 'rgba(28, 24, 20, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(846, 450);
    ctx.lineTo(1022, 450);
    ctx.moveTo(846, 474);
    ctx.lineTo(1022, 474);
    for (const qx of [884, 934, 984]) {
      ctx.moveTo(qx, 427);
      ctx.lineTo(qx + (qx - 934) * 0.25, 496);
    }
    ctx.stroke();

    // Cast-iron harbour mooring bollard on the stone quay edge
    ctx.fillStyle = '#1f282d';
    ctx.fillRect(990, 396, 12, 26);
    ctx.beginPath();
    ctx.ellipse(996, 396, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 222, 152, 0.5)';
    ctx.fillRect(991, 397, 3, 23);

    // Swung-open oxblood door leaf seen foreshortened on left hinge, showing its 3 solved green locks!
    fillQuad(ctx, [[846, 112], [790, 128], [790, 514], [846, 496]], '#6b191d');
    ctx.strokeStyle = '#e5b85b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(846, 112);
    ctx.lineTo(790, 128);
    ctx.lineTo(790, 514);
    ctx.lineTo(846, 496);
    ctx.stroke();

    // Side-profile of the 3 unlocked brass locks on the open door (including glowing green keypad lamp!)
    ctx.fillStyle = '#c8973e';
    ctx.fillRect(796, 198, 16, 48); // Lock 1 open housing
    ctx.fillStyle = '#2ee87a';
    ctx.beginPath();
    ctx.arc(804, 222, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c8973e';
    ctx.beginPath();
    ctx.ellipse(805, 316, 10, 28, 0, 0, Math.PI * 2); // Lock 2 ring + seated crank
    ctx.fill();
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(805, 316);
    ctx.lineTo(778, 332);
    ctx.stroke();

    ctx.fillStyle = '#c8973e';
    ctx.fillRect(796, 382, 18, 68); // Lock 3 keypad box with bright GREEN solved lamp
    ctx.save();
    ctx.fillStyle = '#2ff27e';
    ctx.shadowColor = '#2ff27e';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(805, 396, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // CLOSED OXBLOOD-RED TIDE DOOR with 3 distinct gleaming brass locks stacked on right stile
  ctx.save();
  ctx.translate(doorNudge, 0);

  const doorGrad = ctx.createLinearGradient(846, 112, 1022, 496);
  doorGrad.addColorStop(0, '#9e292e');
  doorGrad.addColorStop(0.52, '#751a1e');
  doorGrad.addColorStop(1, '#440c0f');
  ctx.fillStyle = doorGrad;
  ctx.fillRect(846, 112, 176, 384);

  // Recessed timber panels & vertical oak plank seams on left half of door
  ctx.strokeStyle = 'rgba(28, 4, 6, 0.42)';
  ctx.lineWidth = 1.5;
  for (const px of [876, 902, 932, 964, 996]) {
    ctx.beginPath();
    ctx.moveTo(px, 114);
    ctx.lineTo(px, 494);
    ctx.stroke();
  }
  ctx.strokeStyle = '#33080a';
  ctx.lineWidth = 3;
  ctx.strokeRect(858, 128, 38, 162);
  ctx.strokeRect(858, 308, 38, 168);

  // Drop shadows beneath the 3 stacked brass locks so they pop in 3D relief
  ctx.fillStyle = 'rgba(18, 3, 4, 0.62)';
  ctx.beginPath();
  ctx.roundRect(908, 192, 96, 62, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(955, 317, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(910, 380, 92, 84, 7);
  ctx.fill();

  // Iron strap hinges on left edge
  ctx.fillStyle = '#182024';
  for (const hy of [146, 298, 446]) {
    ctx.fillRect(846, hy, 42, 14);
    ctx.fillStyle = '#d9ab50';
    ctx.beginPath();
    ctx.arc(880, hy + 7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182024';
  }

  // === LOCK 1 (TOP): BRASS WAVE-KEYHOLE ESCUTCHEON PLATE (y: 186..248) ===
  const l1Nudge = anim.getNudgeOffset('door-keyhole', t);
  ctx.save();
  ctx.translate(l1Nudge, 0);

  // Lock backing housing
  ctx.fillStyle = '#1f1608';
  ctx.beginPath();
  ctx.roundRect(904, 186, 96, 62, 7);
  ctx.fill();
  ctx.strokeStyle = state.lock1Open ? '#6bf2a4' : '#ffe08d';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (state.lock1Open) {
    // Empty strike pocket on doorframe + bolt visibly retracted leftward + swung plate + green OPEN tag!
    ctx.fillStyle = '#120b05';
    ctx.fillRect(1002, 207, 22, 20);
    ctx.fillStyle = '#d8a648';
    ctx.fillRect(968, 209, 24, 16); // Bolt slid back inside housing

    // Brass escutcheon flap swung wide open to the left on hinges
    fillQuad(ctx, [[906, 189], [866, 198], [866, 252], [906, 245]], '#d8a648');
    ctx.strokeStyle = '#fff0bc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(906, 189);
    ctx.lineTo(866, 198);
    ctx.lineTo(866, 252);
    ctx.lineTo(906, 245);
    ctx.stroke();

    // Bright emerald OPEN indicator inside the unbolted lock box
    ctx.fillStyle = '#1aa858';
    ctx.beginPath();
    ctx.roundRect(914, 202, 54, 30, 5);
    ctx.fill();
    ctx.strokeStyle = '#a2ffca';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#f5fff9';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OPEN', 941, 218);
  } else {
    // Heavy brass deadbolt locked deep into doorframe
    ctx.fillStyle = '#e6b85c';
    ctx.fillRect(998, 208, 28, 18);

    // Gleaming brass cover plate with unmistakable wave-shaped keyhole
    const plate1 = ctx.createLinearGradient(906, 188, 998, 246);
    plate1.addColorStop(0, '#ffe69e');
    plate1.addColorStop(0.55, '#d49f3d');
    plate1.addColorStop(1, '#8c611b');
    ctx.fillStyle = plate1;
    ctx.beginPath();
    ctx.roundRect(908, 190, 88, 54, 5);
    ctx.fill();

    ctx.fillStyle = '#170d04';
    ctx.beginPath();
    ctx.arc(952, 209, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(948, 214);
    ctx.quadraticCurveTo(958, 222, 947, 230);
    ctx.quadraticCurveTo(957, 235, 950, 239);
    ctx.lineTo(956, 239);
    ctx.quadraticCurveTo(964, 234, 955, 228);
    ctx.quadraticCurveTo(965, 221, 956, 214);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // === LOCK 2 (MIDDLE): ROTATING BRASS TIDE-DIAL RING (cx=952, cy=312, r=38) ===
  const l2Nudge = anim.getNudgeOffset('tide-ring', t);
  ctx.save();
  ctx.translate(952 + l2Nudge, 312);

  if (state.lock2Open) {
    // Empty doorframe strike pocket + retracted emerald bolt collar
    ctx.fillStyle = '#120b05';
    ctx.fillRect(50, -10, 22, 20);
    ctx.fillStyle = '#2ee87a';
    ctx.fillRect(32, -7, 12, 14);
  } else {
    ctx.fillStyle = '#d6a449';
    ctx.fillRect(38, -9, 36, 18);
  }

  // Outer brass ring
  const ringGrad = ctx.createRadialGradient(-10, -10, 6, 0, 0, 40);
  ringGrad.addColorStop(0, '#fff0b8');
  ringGrad.addColorStop(0.6, '#cfa03f');
  ringGrad.addColorStop(1, '#6f4c14');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 39, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.lock2Open ? '#7ef7b2' : '#291a05';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner channel (emerald-lit when rotated open) + spokes rotated 45 deg when open
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fillStyle = state.lock2Open ? '#156b40' : '#161f24';
  ctx.fill();

  ctx.save();
  ctx.rotate(state.lock2Open ? Math.PI / 4 : 0);
  ctx.strokeStyle = state.lock2Open ? '#9effc8' : '#ffe08d';
  ctx.lineWidth = 4;
  for (let s = 0; s < 4; s += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(27, 0);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#f2c76b';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();

  if (state.lock2Open) {
    // Heavy brass & iron crank handle seated in hub and turned open!
    ctx.strokeStyle = '#3a2208';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-30, 22);
    ctx.stroke();

    ctx.strokeStyle = '#ffe6a3';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-30, 22);
    ctx.stroke();
    ctx.fillStyle = '#7a491d';
    ctx.strokeStyle = '#ffe6a3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-32, 24, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#140e06';
    ctx.fillRect(-5.5, -5.5, 11, 11);
  }
  ctx.restore();

  // === LOCK 3 (BOTTOM): 4-DIGIT BRASS KEYPAD (x: 906..998, y: 374..458) ===
  const l3Nudge = anim.getNudgeOffset('door-keypad', t);
  ctx.save();
  ctx.translate(l3Nudge, 0);

  if (state.lock3Open) {
    ctx.fillStyle = '#120b05';
    ctx.fillRect(1002, 407, 22, 20);
    ctx.fillStyle = '#2ee87a';
    ctx.fillRect(994, 410, 10, 14);
  } else {
    ctx.fillStyle = '#d6a449';
    ctx.fillRect(996, 408, 30, 18);
  }

  const kpGrad = ctx.createLinearGradient(906, 374, 998, 458);
  kpGrad.addColorStop(0, '#f5cb70');
  kpGrad.addColorStop(0.55, '#be8b31');
  kpGrad.addColorStop(1, '#6e4c14');
  ctx.fillStyle = kpGrad;
  ctx.beginPath();
  ctx.roundRect(906, 374, 92, 84, 7);
  ctx.fill();
  ctx.strokeStyle = state.lock3Open ? '#82f7b5' : '#fff0bc';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#091317';
  ctx.fillRect(915, 383, 54, 18);
  ctx.fillStyle = state.lock3Open ? '#7dffb3' : '#ffd982';
  ctx.font = '900 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.lock3Open ? 'OPEN' : '----', 942, 396);

  // Glowing jewel lamp (ruby locked / bright emerald GREEN when solved!)
  ctx.save();
  ctx.beginPath();
  ctx.arc(982, 392, 8, 0, Math.PI * 2);
  ctx.fillStyle = state.lock3Open ? '#2ff27e' : '#ff424b';
  ctx.shadowColor = state.lock3Open ? '#2ff27e' : '#ff3842';
  ctx.shadowBlur = 13;
  ctx.fill();
  ctx.restore();

  // Crisp 3x4 gold button grid
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      ctx.fillStyle = '#1b1409';
      ctx.fillRect(915 + col * 19, 408 + row * 15, 14, 11);
      ctx.fillStyle = '#ffe59c';
      ctx.fillRect(916 + col * 19, 408 + row * 15, 12, 9);
    }
  }
  ctx.restore();

  ctx.restore();
}

function paintRugAndWaveKey(ctx, state, anim, t, dawn, flicker) {
  // Patterned maritime crimson-and-indigo carpet across central floor (y: 506..592)
  const rugNudge = anim.getNudgeOffset('rug-corner', t);

  ctx.save();
  // Main rug body (clipped slightly when corner is lifted)
  const rugPts = state.rugLifted
    ? [[286, 506], [716, 506], [768, 586], [534, 586], [462, 534], [244, 586]]
    : [[286, 506], [716, 506], [768, 586], [492, 586], [456, 558], [244, 586]];

  const rugGrad = ctx.createLinearGradient(250, 506, 760, 588);
  rugGrad.addColorStop(0, dawn || flicker > 0 ? '#7d2327' : '#4a171c');
  rugGrad.addColorStop(0.6, '#5c191e');
  rugGrad.addColorStop(1, '#381014');
  fillQuad(ctx, rugPts, rugGrad);

  // Gold & navy woven border pattern + central diamond medallion
  ctx.strokeStyle = '#d4a34a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rugPts[0][0] + 12, rugPts[0][1] + 7);
  ctx.lineTo(rugPts[1][0] - 12, rugPts[1][1] + 7);
  ctx.lineTo(rugPts[2][0] - 18, rugPts[2][1] - 8);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 184, 96, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(575, 522);
  ctx.lineTo(638, 545);
  ctx.lineTo(582, 568);
  ctx.lineTo(518, 545);
  ctx.closePath();
  ctx.stroke();

  // Revealed Brass Wave-Key gleaming on dark floorboards when rug is lifted and key not yet taken!
  if (state.rugLifted && !state.keyTaken) {
    ctx.save();
    ctx.translate(486, 560);
    const glint = 0.75 + 0.25 * Math.sin(t * 5.2);
    const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 30);
    halo.addColorStop(0, `rgba(255, 224, 128, ${0.55 * glint})`);
    halo.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(-0.22);
    ctx.strokeStyle = '#ffe596';
    ctx.fillStyle = '#eab854';
    ctx.lineWidth = 3.5;
    // Key bow
    ctx.beginPath();
    ctx.arc(-15, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    // Shaft & wave teeth
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(18, 7);
    ctx.lineTo(12, 4);
    ctx.lineTo(8, 8);
    ctx.stroke();
    ctx.restore();
  }

  // Turned-up / curled corner flap of the rug revealing dark floorboards underneath
  ctx.save();
  ctx.translate(rugNudge * 0.6, 0);
  if (state.rugLifted) {
    // Dark exposed floorboard triangle + cast shadow under the turned-up rug flap
    fillQuad(ctx, [[444, 586], [536, 586], [472, 534]], '#0e0b09');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.beginPath();
    ctx.moveTo(472, 534);
    ctx.lineTo(558, 550);
    ctx.lineTo(536, 586);
    ctx.closePath();
    ctx.fill();

    // 3D curved rug corner curled up and back, showing woven tan backing & crimson binding
    const curlGrad = ctx.createLinearGradient(470, 560, 546, 526);
    curlGrad.addColorStop(0, '#785d37');
    curlGrad.addColorStop(0.55, '#e6ca96');
    curlGrad.addColorStop(1, '#b89762');
    ctx.fillStyle = curlGrad;
    ctx.beginPath();
    ctx.moveTo(462, 534);
    ctx.quadraticCurveTo(506, 512, 554, 530);
    ctx.quadraticCurveTo(546, 562, 534, 586);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#7d2025';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Cream woven rug-fringe tassels at the curled corner tip
    ctx.strokeStyle = '#f3e4c2';
    ctx.lineWidth = 2;
    for (let tf = 0; tf < 4; tf += 1) {
      ctx.beginPath();
      ctx.moveTo(548 - tf * 3, 528 + tf * 5);
      ctx.lineTo(558 - tf * 2, 523 + tf * 5);
      ctx.stroke();
    }
  } else {
    // Conspicuously curled-up corner waiting to be lifted further
    fillQuad(ctx, [[444, 586], [504, 586], [462, 556]], '#0d0a08');
    const curlSmall = ctx.createLinearGradient(456, 572, 496, 544);
    curlSmall.addColorStop(0, '#7b5f39');
    curlSmall.addColorStop(0.6, '#e5c996');
    curlSmall.addColorStop(1, '#b5945e');
    ctx.fillStyle = curlSmall;
    ctx.beginPath();
    ctx.moveTo(454, 554);
    ctx.quadraticCurveTo(476, 538, 502, 548);
    ctx.quadraticCurveTo(498, 568, 494, 586);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#862529';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function paintArchivistDesk(ctx, state, anim, t, dawn, flicker) {
  // Heavy mahogany archivist desk in left third (x: 156..458, y: 372..566)
  ctx.save();

  // Floor shadow under desk
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  fillQuad(ctx, [[146, 558], [468, 552], [482, 578], [134, 582]], 'rgba(0, 0, 0, 0.58)');

  // Perspective bevelled desktop leather & mahogany top + open ledger & quill
  fillQuad(ctx, [[184, 366], [442, 366], [464, 396], [154, 398]], '#4a2e1d');
  fillQuad(ctx, [[192, 371], [432, 371], [448, 391], [168, 392]], '#173832');
  fillQuad(ctx, [[252, 374], [306, 374], [312, 389], [248, 389]], '#efe1be');
  ctx.strokeStyle = '#f8f3e6';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(398, 381);
  ctx.quadraticCurveTo(412, 364, 422, 355);
  ctx.stroke();
  ctx.fillStyle = '#d8a84e';
  ctx.beginPath();
  ctx.arc(397, 383, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Desk left pedestal, knee-hole shadow, and right drawer pedestal
  const frontGrad = ctx.createLinearGradient(156, 398, 462, 556);
  frontGrad.addColorStop(0, '#3a2315');
  frontGrad.addColorStop(0.55, '#28170e');
  frontGrad.addColorStop(1, '#180d08');

  // Left pedestal
  ctx.fillStyle = frontGrad;
  ctx.fillRect(158, 398, 102, 160);
  ctx.strokeStyle = '#5c3923';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(168, 410, 82, 62);
  ctx.strokeRect(168, 482, 82, 62);
  ctx.fillStyle = '#c89840';
  ctx.beginPath();
  ctx.arc(209, 441, 4, 0, Math.PI * 2);
  ctx.arc(209, 513, 4, 0, Math.PI * 2);
  ctx.fill();

  // Dark knee-hole recess
  ctx.fillStyle = '#0d0907';
  ctx.fillRect(260, 398, 66, 134);

  // Right pedestal
  ctx.fillStyle = frontGrad;
  ctx.fillRect(326, 396, 134, 162);
  ctx.strokeStyle = '#5c3923';
  ctx.strokeRect(336, 474, 114, 68);

  // Interactive Upper-Right Desk Drawer (x: 334..450, y: 406..460)
  const drwNudge = anim.getNudgeOffset('desk-drawer', t);
  ctx.save();
  ctx.translate(drwNudge, 0);
  if (state.drawerOpen) {
    // Slid open forward in 3D perspective
    fillQuad(ctx, [[336, 406], [448, 406], [458, 424], [344, 424]], '#6b472b');
    ctx.fillStyle = '#20130b';
    ctx.fillRect(346, 410, 102, 14);
    ctx.fillStyle = '#472b1a';
    ctx.fillRect(342, 422, 116, 46);
    ctx.strokeStyle = '#d9a94e';
    ctx.lineWidth = 2;
    ctx.strokeRect(342, 422, 116, 46);
    // Gleaming brass bail handle
    ctx.strokeStyle = '#ffe294';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(400, 444, 12, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3f2617';
    ctx.fillRect(336, 406, 114, 52);
    ctx.strokeStyle = '#8b5e2e';
    ctx.lineWidth = 2;
    ctx.strokeRect(336, 406, 114, 52);
    // Bright brass bail pull catching lamplight
    ctx.fillStyle = '#ffd97d';
    ctx.beginPath();
    ctx.arc(381, 430, 3.5, 0, Math.PI * 2);
    ctx.arc(405, 430, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(393, 430, 12, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  // Maritime Globe on left side of desk (cx=216, cy=332, r=26)
  const glbNudge = anim.getNudgeOffset('globe', t);
  ctx.save();
  ctx.translate(216 + glbNudge * 0.5, 332);
  // Turned wood base
  ctx.fillStyle = '#2d1b10';
  ctx.beginPath();
  ctx.ellipse(0, 40, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-4, 26, 8, 14);

  // Shaded maritime sphere
  const globeGrad = ctx.createRadialGradient(-8, -8, 3, 0, 0, 26);
  globeGrad.addColorStop(0, '#7cc0b8');
  globeGrad.addColorStop(0.55, '#2f6f73');
  globeGrad.addColorStop(1, '#122c33');
  ctx.fillStyle = globeGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();

  // Continents & brass meridian ring
  ctx.fillStyle = 'rgba(214, 178, 112, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-6, -5, 9, 6, 0.4, 0, Math.PI * 2);
  ctx.ellipse(9, 7, 7, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#edc164';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 28, -Math.PI * 0.62, Math.PI * 0.62);
  ctx.stroke();
  ctx.restore();

  // Iconic Green Banker's Lamp on desk (x: 306..378, y: 284..376)
  const lampNudge = anim.getNudgeOffset('banker-lamp', t);
  ctx.save();
  ctx.translate(342 + lampNudge * 0.6, 374);

  // Weighted stepped brass base & stem
  ctx.fillStyle = '#d9a84c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9872e';
  ctx.fillRect(-4, -64, 8, 62);

  // Pull chain hanging under shade
  ctx.strokeStyle = '#ffe394';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  ctx.moveTo(14, -56);
  ctx.lineTo(14, -26);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe8a3';
  ctx.beginPath();
  ctx.arc(14, -24, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Warm bulb bloom beneath emerald shade when ON
  if (state.lampLit) {
    const bulb = ctx.createRadialGradient(0, -56, 4, 0, -42, 72);
    bulb.addColorStop(0, `rgba(255, 248, 210, ${0.95 * flicker})`);
    bulb.addColorStop(0.4, `rgba(255, 198, 96, ${0.42 * flicker})`);
    bulb.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = bulb;
    ctx.beginPath();
    ctx.arc(0, -46, 72, 0, Math.PI * 2);
    ctx.fill();
  }

  // Curved emerald glass banker's shade
  const shadeGrad = ctx.createLinearGradient(-34, -86, 34, -56);
  if (state.lampLit) {
    shadeGrad.addColorStop(0, '#3cf096');
    shadeGrad.addColorStop(0.55, '#169c5b');
    shadeGrad.addColorStop(1, '#0b5933');
  } else {
    shadeGrad.addColorStop(0, '#184a36');
    shadeGrad.addColorStop(1, '#0a241a');
  }
  ctx.fillStyle = shadeGrad;
  ctx.beginPath();
  ctx.moveTo(-34, -58);
  ctx.quadraticCurveTo(-28, -88, 0, -88);
  ctx.quadraticCurveTo(28, -88, 34, -58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e7ba5e';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function paintCoatStandWithHat(ctx, anim, dawn) {
  // Foreground-left coat stand with dark oilskin coat & wide-brimmed archivist hat (x: 28..94, y: 210..568)
  const nudge = anim.getNudgeOffset('coat-stand', anim.time);
  ctx.save();
  ctx.translate(60 + nudge * 0.5, 222);

  // Tripod wooden feet & turned pole
  ctx.strokeStyle = '#24150d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 338);
  ctx.moveTo(0, 320);
  ctx.lineTo(-26, 348);
  ctx.moveTo(0, 320);
  ctx.lineTo(26, 346);
  ctx.stroke();

  // Brass coat hooks
  ctx.strokeStyle = '#be8f3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, 26);
  ctx.quadraticCurveTo(0, 18, 18, 28);
  ctx.stroke();

  // Draped dark oilskin harbour coat with brass buttons & warm rim edge
  const coatGrad = ctx.createLinearGradient(-24, 34, 24, 210);
  coatGrad.addColorStop(0, dawn ? '#273940' : '#16242d');
  coatGrad.addColorStop(1, '#090f13');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-12, 34);
  ctx.lineTo(14, 34);
  ctx.lineTo(26, 184);
  ctx.lineTo(-24, 190);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(218, 174, 92, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(14, 34);
  ctx.lineTo(26, 184);
  ctx.stroke();
  ctx.fillStyle = '#d4a34a';
  for (const by of [68, 96, 124]) {
    ctx.beginPath();
    ctx.arc(6, by, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Archivist's wide-brimmed harbour hat perched on top
  ctx.fillStyle = '#18242b';
  ctx.beginPath();
  ctx.ellipse(2, 10, 30, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-15, -12, 34, 20, [10, 10, 2, 2]);
  ctx.fill();
  ctx.fillStyle = '#b98935';
  ctx.fillRect(-15, 3, 34, 3.5);
  ctx.restore();
}

function paintLightShaftsAndMotes(ctx, state, t, dawn, flicker) {
  ctx.save();
  if (dawn) {
    // Warm golden morning sunbeams streaming in through the open tide door!
    const dawnBeam = ctx.createLinearGradient(960, 240, 460, 650);
    dawnBeam.addColorStop(0, 'rgba(255, 216, 134, 0.34)');
    dawnBeam.addColorStop(0.55, 'rgba(255, 190, 102, 0.14)');
    dawnBeam.addColorStop(1, 'rgba(255, 180, 90, 0)');
    fillQuad(ctx, [[846, 114], [1022, 114], [1022, 496], [520, 700], [340, 610]], dawnBeam);
  } else {
    // Cold moon-blue diagonal window shaft pouring across the upper-right wall bay (x=1040..1120) & floor
    const moonAlpha = state.lampLit ? 0.14 : 0.27;
    const moonShaft = ctx.createLinearGradient(1200, 165, 820, 600);
    moonShaft.addColorStop(0, `rgba(145, 210, 255, ${moonAlpha})`);
    moonShaft.addColorStop(0.55, `rgba(110, 178, 238, ${moonAlpha * 0.58})`);
    moonShaft.addColorStop(1, 'rgba(80, 145, 215, 0)');
    fillQuad(ctx, [[1124, 118], [1256, 148], [1256, 430], [920, 650], [740, 545], [1036, 210]], moonShaft);

    // Warm amber lamp cone on desk & left-centre study
    if (state.lampLit) {
      const cone = ctx.createLinearGradient(342, 305, 360, 565);
      cone.addColorStop(0, `rgba(255, 216, 124, ${0.26 * flicker})`);
      cone.addColorStop(0.6, `rgba(255, 176, 74, ${0.1 * flicker})`);
      cone.addColorStop(1, 'rgba(255, 160, 55, 0)');
      fillQuad(ctx, [[310, 316], [374, 316], [545, 565], [165, 565]], cone);
    }
  }

  // Deterministic drifting dust motes in the active light shafts
  for (const mote of MOTES) {
    if (!dawn && mote.zone === 'amber' && !state.lampLit) continue;
    const driftX = Math.sin(t * mote.speed + mote.seedY * 12) * 14;
    const driftY = ((mote.seedY + t * mote.speed * 0.06) % 1);

    let mx;
    let my;
    if (dawn) {
      mx = 520 + mote.seedX * 520 + driftX;
      my = 180 + driftY * 410;
      ctx.fillStyle = 'rgba(255, 232, 168, 0.48)';
    } else if (mote.zone === 'amber') {
      mx = 225 + mote.seedX * 265 + driftX;
      my = 315 + driftY * 235;
      ctx.fillStyle = 'rgba(255, 220, 140, 0.45)';
    } else {
      mx = 860 + mote.seedX * 350 + driftX;
      my = 155 + driftY * 380;
      ctx.fillStyle = 'rgba(182, 228, 255, 0.42)';
    }
    ctx.beginPath();
    ctx.arc(mx, my, mote.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintHotspotHoverGlow(ctx, hoveredProp, t) {
  if (!hoveredProp) return;
  const { rect } = hoveredProp;
  const pulse = 0.65 + 0.35 * Math.sin(t * 5);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 220, 128, ${0.78 * pulse})`;
  ctx.lineWidth = 2.4;
  ctx.shadowColor = 'rgba(255, 209, 102, 0.9)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 8);
  ctx.stroke();
  ctx.restore();
}

function paintRoomVignette(ctx, dawn, lampLit) {
  const vig = ctx.createRadialGradient(640, 350, 340, 640, 360, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.75, dawn ? 'rgba(10, 16, 18, 0.16)' : 'rgba(3, 9, 12, 0.32)');
  vig.addColorStop(1, dawn ? 'rgba(6, 12, 15, 0.48)' : lampLit ? 'rgba(2, 7, 10, 0.68)' : 'rgba(2, 8, 14, 0.76)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 720);
}
