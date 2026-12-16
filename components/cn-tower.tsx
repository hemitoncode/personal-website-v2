"use client";

import { useEffect, useRef, useState } from "react";

const BG = "#f3f1eb";
const CONCRETE = "#c8c2b6";
const CONCRETE_DARK = "#6e685f";
const CONCRETE_RIB = "#8f897e";
const WINDOW = "#2a3138";
const CORAL = "#c7442e";
const FLAG = "#d80621";
const STEEL = "#9a958c";
const WATER = "#b8b3a6";
const SKY = "#c8c5bc";
const ROAD = "#c2bdb2";
const LANE = "#9a958c";
const GLASS = "#7f9098";

const NEAR = 0.85;

type Vec3 = [number, number, number];
type Cell = [string, string];

class Waterfront {
  paused = false;
  elapsed = 0;

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private last = 0;
  private cssW = 0;
  private cssH = 0;
  private cols = 0;
  private rows = 0;
  private cw = 3;
  private ch = 5;
  private ox = 0;
  private oy = 0;
  private focal = 1;
  private aspect = 0.52;
  private yShift = 0.45;
  private towerX = 0;
  private towerZ = 14;
  private towerH = 12;
  private podR = 2;
  private font = "5px ui-monospace, monospace";
  private grid: (Cell | null)[] = [];
  private depth = new Float64Array();
  private staticGrid: (Cell | null)[] = [];
  private staticDepth = new Float64Array();
  private staticCanvas: HTMLCanvasElement | null = null;
  private dirty: number[] = [];
  private dirtyMark = new Int32Array();
  private rowMin = new Int32Array();
  private rowMax = new Int32Array();
  private r0 = 0;
  private r1 = -1;
  private frameId = 1;
  private marking = false;
  private readonly cars = Array.from({ length: 48 }, (_, i) => ({
      lane: [0.08, 0.24, 0.4, 0.56, 0.72, 0.88][i % 6],
    start: (Math.floor(i / 6) * 17 + (i % 6) * 3.4) % 128,
    speed: 8.5 + (i % 5) * 0.55,
    color: ["#2c3134", "#4c5156", "#1c2124", "#5a4038", "#3d4246", "#8d392c", "#5e6568"][i % 7],
    streetcar: i % 11 === 0,
  }));

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is unavailable");
    this.ctx = ctx;
    this.frame = this.frame.bind(this);
  }

  start() {
    this.resize();
    this.queue();
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  resume() {
    this.paused = false;
    this.last = 0;
    this.queue();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cssW = this.canvas.clientWidth || window.innerWidth;
    this.cssH = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.floor(this.cssW * dpr);
    this.canvas.height = Math.floor(this.cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ch = this.cssW < 700 ? 4 : 5;
    this.font = `${this.ch}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    this.ctx.font = this.font;
    this.ctx.textBaseline = "top";
    this.cw = this.ctx.measureText("M").width || this.ch * 0.62;
    this.cols = Math.max(1, Math.floor(this.cssW / this.cw));
    this.rows = Math.max(1, Math.floor(this.cssH / this.ch));
    const narrow = this.cssW < 700;
    const tablet = !narrow && this.cssW < 1100;
    this.ox = this.cols * (narrow ? 0.46 : 0.34);
    this.focal = Math.min(this.rows * 1.32, this.cols * (narrow ? 0.95 : 0.82));
    this.aspect = narrow ? 0.48 : 0.52;
    this.yShift = 0.45;
    this.towerZ = 14;
    const baseRow = this.rows * (narrow ? 0.86 : 0.8);
    const tipRow = this.rows * (narrow ? 0.03 : 0.05);
    this.oy = baseRow - (this.focal * this.aspect * this.yShift) / this.towerZ;
    this.towerH =
      this.yShift + ((this.oy - tipRow) * this.towerZ) / (this.focal * this.aspect);
    const screenX = this.cols * (narrow ? 0.62 : tablet ? 0.76 : 0.7);
    this.towerX = ((screenX - this.ox) * this.towerZ) / this.focal;
    const podScale = narrow ? 0.055 : 0.04;
    this.podR = Math.min(
      (this.cols * podScale * this.towerZ) / this.focal,
      this.towerH * (narrow ? 0.048 : 0.055),
    );
    this.staticCanvas = null;
    this.render();
  }

  private queue() {
    if (this.raf || this.paused) return;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame(t: number) {
    this.raf = 0;
    if (this.paused) return;
    if (this.last) this.elapsed += Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    this.render();
    this.queue();
  }

  private render() {
    if (!this.staticCanvas) this.buildStatic();
    this.beginDynamic();
    this.drawTraffic();
    this.drawFlag();
    this.drawBeacons();
    this.ctx.drawImage(this.staticCanvas as HTMLCanvasElement, 0, 0, this.cssW, this.cssH);
    this.paintDirty();
  }

  private project(x: number, y: number, z: number): Vec3 {
    return [
      this.ox + (this.focal * x) / z,
      this.oy - (this.focal * this.aspect * (y - this.yShift)) / z,
      z,
    ];
  }

  private plot(x: number, y: number, z: number, ch: string, color: string) {
    if (z < NEAR || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
    const sx = Math.round(x);
    const sy = Math.round(y);
    if (sx < 0 || sy < 0 || sx >= this.cols || sy >= this.rows) return;
    const i = sy * this.cols + sx;
    if (z >= this.depth[i]) return;
    this.depth[i] = z;
    this.grid[i] = [ch, color];
    if (!this.marking || this.dirtyMark[i] === this.frameId) return;
    this.dirtyMark[i] = this.frameId;
    this.dirty.push(i);
    if (sx < this.rowMin[sy]) this.rowMin[sy] = sx;
    if (sx > this.rowMax[sy]) this.rowMax[sy] = sx;
    if (sy < this.r0) this.r0 = sy;
    if (sy > this.r1) this.r1 = sy;
  }

  private line(a: Vec3, b: Vec3, ch: string, color: string) {
    const seg = this.clip(a, b);
    if (!seg) return;
    const A = this.project(...seg[0]);
    const B = this.project(...seg[1]);
    const steps = Math.min(
      900,
      Math.ceil(Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1]))),
    );
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const iz = (1 - t) / A[2] + t / B[2];
      this.plot(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 1 / iz, ch, color);
    }
  }

  private face(verts: Vec3[], ch: string, color: string) {
    if (verts.some((v) => v[2] < NEAR)) return;
    const p = verts.map((v) => this.project(...v));
    let yMin = Infinity;
    let yMax = -Infinity;
    for (const q of p) {
      yMin = Math.min(yMin, q[1]);
      yMax = Math.max(yMax, q[1]);
    }
    const y0 = Math.max(0, Math.floor(yMin));
    const y1 = Math.min(this.rows - 1, Math.ceil(yMax));
    for (let y = y0; y <= y1; y++) {
      const xs: { x: number; iz: number }[] = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i];
        const b = p[(i + 1) % p.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          const t = (y - a[1]) / (b[1] - a[1]);
          xs.push({
            x: a[0] + t * (b[0] - a[0]),
            iz: 1 / a[2] + t * (1 / b[2] - 1 / a[2]),
          });
        }
      }
      xs.sort((a, b) => a.x - b.x);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = xs[i];
        const b = xs[i + 1];
        const x0 = Math.max(0, Math.ceil(a.x));
        const x1 = Math.min(this.cols - 1, Math.floor(b.x));
        for (let x = x0; x <= x1; x++) {
          const t = (x - a.x) / (b.x - a.x || 1);
          this.plot(x, y, 1 / (a.iz + t * (b.iz - a.iz)), ch, color);
        }
      }
    }
  }

  private box(x: number, y: number, z: number, w: number, h: number, d: number, ch: string, color: string, side = color) {
    const X = x + w;
    const Y = y + h;
    const Z = z + d;
    this.face(
      [
        [x, y, z],
        [X, y, z],
        [X, Y, z],
        [x, Y, z],
      ],
      ch,
      color,
    );
    this.face(
      [
        [x, y, z],
        [x, Y, z],
        [x, Y, Z],
        [x, y, Z],
      ],
      ":",
      side,
    );
    this.face(
      [
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
        [X, y, Z],
      ],
      ":",
      side,
    );
    this.face(
      [
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      "=",
      color,
    );
    this.face(
      [
        [x, y, Z],
        [X, y, Z],
        [X, Y, Z],
        [x, Y, Z],
      ],
      ch,
      side,
    );
  }

  private clip(a: Vec3, b: Vec3): [Vec3, Vec3] | null {
    const az = a[2] >= NEAR;
    const bz = b[2] >= NEAR;
    if (az && bz) return [a, b];
    if (!az && !bz) return null;
    const t = (NEAR - a[2]) / (b[2] - a[2]);
    const hit: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR];
    return az ? [a, hit] : [hit, b];
  }

  private lathe(
    samples: { y: number; r: number }[],
    palette: (y: number, facing: number) => Cell,
    sides = 16,
  ) {
    const rings = samples.map((sample) => {
      const pts: Vec3[] = [];
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2 + Math.PI / sides;
        pts.push([
          this.towerX + Math.cos(angle) * sample.r,
          sample.y,
          this.towerZ + Math.sin(angle) * sample.r * 0.78,
        ]);
      }
      return pts;
    });
    for (let s = 0; s < samples.length - 1; s++) {
      const yMid = (samples[s].y + samples[s + 1].y) / 2;
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        const angle = ((i + 0.5) / sides) * Math.PI * 2 - Math.PI / 2 + Math.PI / sides;
        const [ch, color] = palette(yMid, -Math.sin(angle));
        this.face([rings[s][i], rings[s][j], rings[s + 1][j], rings[s + 1][i]], ch, color);
      }
    }
  }

  private support(angle: number) {
    const spread = this.podR * 0.72;
    const y1 = this.towerH * 0.11;
    const x0 = this.towerX + Math.cos(angle) * spread;
    const z0 = this.towerZ + Math.sin(angle) * spread * 0.78;
    const x1 = this.towerX + Math.cos(angle) * spread * 0.08;
    const z1 = this.towerZ + Math.sin(angle) * spread * 0.06;
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz) || 1;
    const px = -dz / len;
    const pz = dx / len;
    const w0 = spread * 0.28;
    const w1 = spread * 0.07;
    this.face(
      [
        [x0 + px * w0, 0, z0 + pz * w0],
        [x0 - px * w0, 0, z0 - pz * w0],
        [x1 - px * w1, y1, z1 - pz * w1],
        [x1 + px * w1, y1, z1 + pz * w1],
      ],
      "#",
      CONCRETE,
    );
    this.line([x0 + px * w0, 0, z0 + pz * w0], [x1 + px * w1, y1, z1 + pz * w1], "|", CONCRETE_DARK);
    this.line([x0 - px * w0, 0, z0 - pz * w0], [x1 - px * w1, y1, z1 - pz * w1], "|", CONCRETE_DARK);
  }

  private buildStatic() {
    const count = this.cols * this.rows;
    this.grid = new Array(count).fill(null);
    this.depth = new Float64Array(count).fill(Infinity);
    this.marking = false;
    this.drawSkyAndLake();
    this.drawRoad();
    this.drawSkyline();
    this.drawTower();
    this.staticGrid = this.grid.slice();
    this.staticDepth = this.depth.slice();
    this.dirty = [];
    this.dirtyMark = new Int32Array(count).fill(-1);
    this.rowMin = new Int32Array(this.rows).fill(this.cols);
    this.rowMax = new Int32Array(this.rows).fill(-1);
    this.r0 = this.rows;
    this.r1 = -1;
    this.bake();
  }

  private drawSkyAndLake() {
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const v = y / this.rows;
        const hash = (x * 73 + y * 137 + x * y) % 173;
        if (v < 0.22 && hash < 3) this.plot(x, y, 980, ".", SKY);
      }
    }
    const shore = this.towerX - this.podR * 4.6;
    for (let z = 2; z < 120; z += 1.15) {
      for (let x = shore - 16; x < shore; x += 0.62) {
        const hash = Math.abs(Math.floor(x * 19 + z * 13)) % 11;
        if (hash < 4) {
          const p = this.project(x, -0.04, z);
          this.plot(p[0], p[1], p[2], hash < 2 ? "~" : ".", WATER);
        }
      }
    }
  }

  private roadEdges() {
    const right = this.towerX - this.podR * 2.7;
    const left = right - 10.5;
    return { left, right, far: this.towerZ + 16 };
  }

  private drawRoad() {
    const { left, right, far } = this.roadEdges();
    for (let z = 1.35; z < far; z += 2) {
      this.face(
        [
          [left, 0.02, z],
          [right, 0.02, z],
          [right, 0.02, z + 2],
          [left, 0.02, z + 2],
        ],
        z % 6 < 3 ? "." : ":",
        ROAD,
      );
    }
    this.line([left, 0.06, 1.35], [left, 0.06, far], "=", "#a99a85");
    this.line([right, 0.06, 1.35], [right, 0.06, far], "=", "#a99a85");
    const span = right - left;
    for (const t of [0.2, 0.36, 0.5, 0.64, 0.8]) {
      const x = left + span * t;
      for (let z = 2; z < far; z += 7.2) {
        this.line([x, 0.07, z], [x, 0.07, Math.min(far, z + 2.8)], "=", LANE);
      }
    }
  }

  private drawSkyline() {
    const h = this.towerH;
    const p = this.podR;
    const x = this.towerX;
    const z = this.towerZ;
    const blocks: [number, number, number, number, number, string, string][] = [
      [-2.3, 3.2, 0.22, 0.9, 0.7, "#4a515a", "#2e343b"],
      [-1.35, 2.4, 0.3, 0.72, 0.62, "#3c434c", "#262b31"],
      [-0.55, 4.1, 0.18, 0.55, 0.5, "#5a616a", "#3a4048"],
      [0.85, 2.2, 0.46, 0.78, 0.7, "#ddd8cc", "#b7b1a4"],
      [1.7, 3.4, 0.34, 0.7, 0.62, "#2f363e", "#1e2328"],
      [2.45, 2.8, 0.27, 0.62, 0.55, "#4e565f", "#323840"],
      [3.2, 5.2, 0.16, 0.85, 0.6, "#6a655e", "#4a453f"],
      [-3.1, 6.5, 0.14, 1.1, 0.7, "#5c636c", "#3e444c"],
    ];
    for (const [dx, dz, frac, w, d, color, side] of blocks) {
      this.box(x + dx * p, 0, z + dz, w * p, h * frac, d * p, "#", color, side);
    }
  }

  private drawTower() {
    const h = this.towerH;
    const pod = this.podR;
    for (const angle of [-Math.PI / 2, -Math.PI / 2 + (2 * Math.PI) / 3, -Math.PI / 2 + (4 * Math.PI) / 3]) {
      this.support(angle);
    }

    const shaft: { y: number; r: number }[] = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      shaft.push({ y: h * (0.07 + t * 0.62), r: pod * (0.58 - t * 0.42) });
    }
    this.lathe(shaft, (_y, facing) => {
      if (facing > 0.55) return ["#", CONCRETE];
      if (facing > 0.12) return ["|", CONCRETE_RIB];
      return [":", CONCRETE_DARK];
    }, 6);

    for (const angle of [-2.2, -1.35, -0.55, 0.35, 1.15, 2.05]) {
      this.line(
        [
          this.towerX + Math.cos(angle) * pod * 0.56,
          h * 0.08,
          this.towerZ + Math.sin(angle) * pod * 0.44,
        ],
        [
          this.towerX + Math.cos(angle) * pod * 0.17,
          h * 0.688,
          this.towerZ + Math.sin(angle) * pod * 0.13,
        ],
        "|",
        CONCRETE_DARK,
      );
    }

    const main: { y: number; r: number }[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const bulge = Math.sin(Math.PI * t);
      main.push({ y: h * (0.688 + t * 0.058), r: pod * (0.15 + Math.pow(bulge, 0.38) * 0.85) });
    }
    this.lathe(main, (y, facing) => {
      if (y > h * 0.706 && y < h * 0.73) return ["%", facing > 0 ? WINDOW : "#3d4650"];
      if (facing > 0.25) return ["#", "#d9d3c6"];
      return [":", "#b7b0a2"];
    }, 18);

    const upper: { y: number; r: number }[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const bulge = Math.sin(Math.PI * t);
      upper.push({ y: h * (0.744 + t * 0.028), r: pod * (0.12 + bulge * 0.22) });
    }
    this.lathe(upper, (y, facing) => {
      if (y > h * 0.754 && y < h * 0.764) return ["%", WINDOW];
      return [facing > 0.2 ? "#" : ":", facing > 0.2 ? "#e4dfd3" : "#c9c2b4"];
    }, 12);

    const mast: { y: number; r: number }[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      mast.push({ y: h * (0.77 + t * 0.23), r: Math.max(0.015, pod * (0.035 - t * 0.028)) });
    }
    this.lathe(mast, (y, facing) => [facing > 0 || y > h * 0.96 ? "|" : ":", STEEL], 4);
    this.line([this.towerX, h * 0.77, this.towerZ], [this.towerX, h, this.towerZ], "|", "#7d7870");
  }

  private beginDynamic() {
    for (const i of this.dirty) {
      this.grid[i] = this.staticGrid[i];
      this.depth[i] = this.staticDepth[i];
    }
    for (let r = this.r0; r <= this.r1; r++) {
      this.rowMin[r] = this.cols;
      this.rowMax[r] = -1;
    }
    this.dirty.length = 0;
    this.r0 = this.rows;
    this.r1 = -1;
    this.frameId++;
    this.marking = true;
  }

  private drawTraffic() {
    for (const car of this.cars) {
      const dir = car.lane < 0.45 ? -1 : 1;
      const { left, right, far } = this.roadEdges();
      const span = Math.max(far - 2.4, 4);
      const z = ((car.start + dir * this.elapsed * car.speed) % span + span) % span + 2.4;
      if (z < NEAR || z > far - 0.3) continue;
      const length = car.streetcar ? 4.4 : 2.6;
      const height = car.streetcar ? 0.72 : 0.46;
      const width = car.streetcar ? 0.95 : 1.05;
      const color = car.streetcar ? CORAL : car.color;
      const x = left + (right - left) * car.lane - width / 2;
      if ((this.focal * width) / z > 14) continue;
      const towerScreen = this.ox + (this.focal * this.towerX) / this.towerZ;
      if (this.ox + (this.focal * (x + width)) / z > towerScreen - 4) continue;
      this.box(x, 0.16, z, width, height, length, "#", color, "#3e4346");
      this.box(
        x + 0.18,
        0.16 + height,
        z + length * (car.streetcar ? 0.18 : 0.32),
        width - 0.36,
        car.streetcar ? 0.42 : 0.38,
        length * (car.streetcar ? 0.62 : 0.38),
        "%",
        GLASS,
        "#68808a",
      );
    }
  }

  private drawFlag() {
    const leaf = [
      "     #     ",
      "    ###    ",
      "   #####   ",
      "  ## # ##  ",
      " ######### ",
      "#### # ####",
      " ###   ### ",
      "  ## # ##  ",
      "   ## ##   ",
      "    # #    ",
      "     #     ",
    ];
    const bar = 5;
    const leafW = leaf[0].length;
    const width = bar + leafW + bar;
    const px = this.towerX + this.podR * 1.45;
    const pz = this.towerZ - 0.55;
    const yHoist = this.towerH * 0.5;
    this.line([px, 0, pz], [px, yHoist, pz], "|", "#5c564e");
    const hoist = this.project(px, yHoist, pz);
    const x0 = Math.round(hoist[0]) + 1;
    const y0 = Math.round(hoist[1]);
    const depth = hoist[2] - 0.02;
    for (let row = 0; row < leaf.length; row++) {
      for (let col = 0; col < width; col++) {
        const fly = col / (width - 1);
        const wave = Math.sin(this.elapsed * 2.2 + fly * 3.4) * fly * 0.85;
        const leafX = col - bar;
        const red =
          col < bar ||
          col >= bar + leafW ||
          leaf[row][leafX] === "#";
        if (!red) continue;
        this.plot(x0 + col, Math.round(y0 + row + wave), depth, "#", FLAG);
      }
    }
  }

  private drawBeacons() {
    const on = Math.floor(this.elapsed * 1.7) % 2 === 0;
    if (!on) return;
    this.line(
      [this.towerX, this.towerH * 0.975, this.towerZ],
      [this.towerX, this.towerH, this.towerZ],
      "*",
      CORAL,
    );
  }

  private bake() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(this.cssW * dpr);
    canvas.height = Math.floor(this.cssH * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = this.font;
    ctx.textBaseline = "top";
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, this.cssW, this.cssH);
    for (let r = 0; r < this.rows; r++) {
      const base = r * this.cols;
      const y = r * this.ch;
      let x = 0;
      while (x < this.cols) {
        const cell = this.staticGrid[base + x];
        if (!cell) {
          x++;
          continue;
        }
        const [ch, color] = cell;
        let n = 1;
        let text = ch;
        while (x + n < this.cols) {
          const next = this.staticGrid[base + x + n];
          if (!next || next[0] !== ch || next[1] !== color) break;
          text += ch;
          n++;
        }
        ctx.fillStyle = color;
        ctx.fillText(text, x * this.cw, y);
        x += n;
      }
    }
    this.staticCanvas = canvas;
  }

  private paintDirty() {
    const ctx = this.ctx;
    ctx.font = this.font;
    ctx.textBaseline = "top";
    for (let r = this.r0; r <= this.r1; r++) {
      let x = this.rowMin[r];
      const end = this.rowMax[r];
      if (x > end) continue;
      const base = r * this.cols;
      const y = r * this.ch;
      while (x <= end) {
        const cell = this.grid[base + x];
        if (!cell) {
          x++;
          continue;
        }
        const [ch, color] = cell;
        let n = 1;
        let text = ch;
        while (x + n <= end) {
          const next = this.grid[base + x + n];
          if (!next || next[0] !== ch || next[1] !== color) break;
          text += ch;
          n++;
        }
        const px = x * this.cw;
        ctx.fillStyle = BG;
        ctx.fillRect(px, y, n * this.cw, this.ch);
        ctx.fillStyle = color;
        ctx.fillText(text, px, y);
        x += n;
      }
    }
  }
}

export function CnTower() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Waterfront | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new Waterfront(canvas);
    sceneRef.current = scene;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scene.paused = true;
      queueMicrotask(() => setPaused(true));
    }
    scene.start();
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => scene.resize(), 80);
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(canvas);
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      scene.stop();
      sceneRef.current = null;
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="scene"
        aria-label="Animated ASCII view of the CN Tower from the Toronto waterfront"
      />
      <button
        type="button"
        className="pause"
        aria-pressed={paused}
        onClick={() => {
          const scene = sceneRef.current;
          if (!scene) return;
          if (scene.paused) {
            scene.resume();
            setPaused(false);
          } else {
            scene.paused = true;
            setPaused(true);
          }
        }}
      >
        {paused ? "PLAY" : "PAUSE"}
      </button>
    </>
  );
}
