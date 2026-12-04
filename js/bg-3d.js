/**
 * Interactive 3D Spatial Backdrop
 * Pure Canvas 3D perspective engine responding smoothly to cursor movement and scroll.
 */
(function () {
  "use strict";

  function init3DBackground() {
    var backdrop = document.querySelector(".ambient-backdrop");
    if (!backdrop) return;

    var canvas = document.getElementById("bg-3d-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "bg-3d-canvas";
      canvas.className = "bg-3d-canvas";
      canvas.setAttribute("aria-hidden", "true");
      backdrop.appendChild(canvas);
    }

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var width = 0;
    var height = 0;
    var dpr = 1;
    var focal = 680;

    // Smooth camera & interaction state
    var pointerTargetX = 0;
    var pointerTargetY = 0;
    var pointerX = 0;
    var pointerY = 0;
    var pointerClientX = -9999;
    var pointerClientY = -9999;

    var scrollTarget = window.scrollY || window.pageYOffset || 0;
    var scrollSmooth = scrollTarget;
    var scrollVel = 0;
    var lastScrollY = scrollTarget;

    var time = 0;
    var rafId = null;
    var isRunning = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      focal = Math.max(520, Math.min(920, width * 0.72));
    }

    // ------------------------------------------------------------------------
    // 3D Math Helpers
    // ------------------------------------------------------------------------
    function rotatePoint(p, rx, ry, rz) {
      var x = p[0];
      var y = p[1];
      var z = p[2];

      if (rx) {
        var cx = Math.cos(rx);
        var sx = Math.sin(rx);
        var y1 = y * cx - z * sx;
        var z1 = y * sx + z * cx;
        y = y1;
        z = z1;
      }

      if (ry) {
        var cy = Math.cos(ry);
        var sy = Math.sin(ry);
        var x2 = x * cy + z * sy;
        var z2 = -x * sy + z * cy;
        x = x2;
        z = z2;
      }

      if (rz) {
        var cz = Math.cos(rz);
        var sz = Math.sin(rz);
        var x3 = x * cz - y * sz;
        var y3 = x * sz + y * cz;
        x = x3;
        y = y3;
      }

      return [x, y, z];
    }

    function project(x, y, z) {
      var depth = z + focal;
      if (depth <= 40) return null;
      var scale = focal / depth;
      return {
        x: width * 0.5 + x * scale,
        y: height * 0.5 + y * scale,
        z: z,
        scale: scale
      };
    }

    function sub(a, b) {
      return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    }

    function cross(a, b) {
      return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
      ];
    }

    function normalize(v) {
      var len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }

    // ------------------------------------------------------------------------
    // Polyhedra Geometries (Cube, Octahedron, Icosahedron, Ring)
    // ------------------------------------------------------------------------
    function createCubeGeometry(size) {
      var s = size;
      var verts = [
        [-s, -s, -s],
        [s, -s, -s],
        [s, s, -s],
        [-s, s, -s],
        [-s, -s, s],
        [s, -s, s],
        [s, s, s],
        [-s, s, s]
      ];
      var faces = [
        [0, 1, 2, 3],
        [5, 4, 7, 6],
        [4, 0, 3, 7],
        [1, 5, 6, 2],
        [3, 2, 6, 7],
        [4, 5, 1, 0]
      ];
      return { verts: verts, faces: faces };
    }

    function createOctahedronGeometry(size) {
      var s = size;
      var verts = [
        [0, -s * 1.25, 0],
        [s, 0, 0],
        [0, 0, s],
        [-s, 0, 0],
        [0, 0, -s],
        [0, s * 1.25, 0]
      ];
      var faces = [
        [0, 1, 2],
        [0, 2, 3],
        [0, 3, 4],
        [0, 4, 1],
        [5, 2, 1],
        [5, 3, 2],
        [5, 4, 3],
        [5, 1, 4]
      ];
      return { verts: verts, faces: faces };
    }

    function createIcosahedronGeometry(radius) {
      var t = (1 + Math.sqrt(5)) / 2;
      var raw = [
        [-1, t, 0],
        [1, t, 0],
        [-1, -t, 0],
        [1, -t, 0],
        [0, -1, t],
        [0, 1, t],
        [0, -1, -t],
        [0, 1, -t],
        [t, 0, -1],
        [t, 0, 1],
        [-t, 0, -1],
        [-t, 0, 1]
      ];
      var verts = raw.map(function (v) {
        var n = normalize(v);
        return [n[0] * radius, n[1] * radius, n[2] * radius];
      });
      var faces = [
        [0, 11, 5],
        [0, 5, 1],
        [0, 1, 7],
        [0, 7, 10],
        [0, 10, 11],
        [1, 5, 9],
        [5, 11, 4],
        [11, 10, 2],
        [10, 7, 6],
        [7, 1, 8],
        [3, 9, 4],
        [3, 4, 2],
        [3, 2, 6],
        [3, 6, 8],
        [3, 8, 9],
        [4, 9, 5],
        [2, 4, 11],
        [6, 2, 10],
        [8, 6, 7],
        [9, 8, 1]
      ];
      return { verts: verts, faces: faces };
    }

    // ------------------------------------------------------------------------
    // Scene Entities
    // ------------------------------------------------------------------------
    var shapes = [
      {
        geom: createIcosahedronGeometry(118),
        basePos: [410, -170, 220],
        rot: [0.3, 0.7, 0.1],
        speed: [0.0024, 0.0036, 0.0012],
        parallax: 1.0,
        scrollDrift: 0.28,
        accent: "cyan"
      },
      {
        geom: createOctahedronGeometry(92),
        basePos: [-430, -110, 290],
        rot: [0.5, 0.2, 0.4],
        speed: [-0.002, 0.0032, 0.0018],
        parallax: 0.9,
        scrollDrift: 0.34,
        accent: "cream"
      },
      {
        geom: createCubeGeometry(78),
        basePos: [340, 240, 340],
        rot: [0.8, 0.4, 0.2],
        speed: [0.0018, -0.0026, 0.002],
        parallax: 0.85,
        scrollDrift: 0.24,
        accent: "cobalt"
      },
      {
        geom: createIcosahedronGeometry(74),
        basePos: [-360, 260, 420],
        rot: [0.2, 1.1, 0.3],
        speed: [0.003, 0.0021, -0.0015],
        parallax: 0.7,
        scrollDrift: 0.22,
        accent: "cyan"
      },
      {
        geom: createCubeGeometry(56),
        basePos: [60, -290, 480],
        rot: [0.4, 0.5, 0.6],
        speed: [0.0022, 0.0028, 0.0014],
        parallax: 0.65,
        scrollDrift: 0.3,
        accent: "cream"
      },
      {
        geom: createOctahedronGeometry(62),
        basePos: [-120, 340, 520],
        rot: [0.9, 0.1, 0.5],
        speed: [-0.0025, 0.002, 0.0022],
        parallax: 0.6,
        scrollDrift: 0.26,
        accent: "cobalt"
      }
    ];

    // 3D Orbital Rings
    var rings = [
      {
        radius: 260,
        segments: 48,
        basePos: [380, -130, 260],
        tilt: [1.05, 0.35, 0.2],
        speed: [0.0015, 0.0025, 0.001],
        color: "rgba(56, 189, 248, 0.26)"
      },
      {
        radius: 210,
        segments: 44,
        basePos: [-400, 160, 360],
        tilt: [0.7, -0.5, 0.4],
        speed: [-0.0018, 0.0022, -0.001],
        color: "rgba(245, 230, 184, 0.22)"
      }
    ];

    // 3D Particle Field
    var particles = [];
    var particleCount = 92;
    for (var i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 1680,
        y: (Math.random() - 0.5) * 1240,
        z: Math.random() * 880 - 60,
        size: 1.1 + Math.random() * 2.1,
        warm: i % 5 === 0,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.16,
        driftY: (Math.random() - 0.5) * 0.16
      });
    }

    var lightDir = normalize([0.45, -0.65, -0.62]);

    function getPalette(accent) {
      if (accent === "cream") {
        return {
          stroke: [245, 230, 184],
          fillA: [245, 230, 184],
          fillB: [56, 189, 248]
        };
      }
      if (accent === "cobalt") {
        return {
          stroke: [96, 165, 250],
          fillA: [37, 99, 235],
          fillB: [14, 165, 233]
        };
      }
      return {
        stroke: [56, 189, 248],
        fillA: [14, 165, 233],
        fillB: [37, 99, 235]
      };
    }

    // ------------------------------------------------------------------------
    // Render Subroutines
    // ------------------------------------------------------------------------
    function drawPerspectiveWaveGrid(camRotX, camRotY, camX, camY, scrollPhase) {
      var cols = 15;
      var rows = 9;
      var spacingX = 140;
      var spacingZ = 115;
      var projectedGrid = [];

      for (var r = 0; r < rows; r++) {
        projectedGrid[r] = [];
        for (var c = 0; c < cols; c++) {
          var gx = (c - (cols - 1) * 0.5) * spacingX;
          var gz = 210 + r * spacingZ - ((scrollPhase * 0.45) % spacingZ);
          var wave =
            Math.sin(c * 0.55 + time * 0.85 + scrollPhase * 0.004) * 32 +
            Math.cos(r * 0.65 + time * 0.65) * 26;
          var gy = 265 + wave;

          var p = rotatePoint(
            [gx - camX * 0.55, gy - camY * 0.4, gz],
            camRotX * 0.48 + 0.16,
            camRotY * 0.55,
            0
          );
          projectedGrid[r][c] = project(p[0], p[1], p[2]);
        }
      }

      ctx.lineWidth = 1;
      for (var r2 = 0; r2 < rows; r2++) {
        var rowAlpha = 0.03 + (1 - r2 / rows) * 0.095;
        ctx.strokeStyle = "rgba(56, 189, 248, " + rowAlpha.toFixed(3) + ")";
        ctx.beginPath();
        var started = false;
        for (var c2 = 0; c2 < cols; c2++) {
          var pt = projectedGrid[r2][c2];
          if (!pt) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        ctx.stroke();
      }

      for (var c3 = 0; c3 < cols; c3++) {
        ctx.strokeStyle = "rgba(37, 99, 235, 0.07)";
        ctx.beginPath();
        var startedCol = false;
        for (var r3 = 0; r3 < rows; r3++) {
          var ptCol = projectedGrid[r3][c3];
          if (!ptCol) {
            startedCol = false;
            continue;
          }
          if (!startedCol) {
            ctx.moveTo(ptCol.x, ptCol.y);
            startedCol = true;
          } else {
            ctx.lineTo(ptCol.x, ptCol.y);
          }
        }
        ctx.stroke();
      }
    }

    function drawParticles(camRotX, camRotY, camX, camY, scrollPhase) {
      var projected = [];
      var rangeY = 1240;
      var rangeZ = 880;

      for (var i = 0; i < particles.length; i++) {
        var pt = particles[i];
        if (!reduceMotion) {
          pt.x += pt.driftX;
          pt.y += pt.driftY;
          if (pt.x > 840) pt.x = -840;
          if (pt.x < -840) pt.x = 840;
        }

        var wrappedY =
          ((((pt.y - scrollPhase * 0.38) % rangeY) + rangeY) % rangeY) -
          rangeY * 0.5;
        var wrappedZ =
          ((((pt.z - scrollPhase * 0.18) % rangeZ) + rangeZ) % rangeZ) - 60;

        var pos = rotatePoint(
          [pt.x - camX * 0.7, wrappedY - camY * 0.7, wrappedZ],
          camRotX * 0.65,
          camRotY * 0.65,
          0
        );
        var proj = project(pos[0], pos[1], pos[2]);
        if (!proj) continue;

        var alpha = Math.max(0.08, Math.min(0.75, (1 - proj.z / 900) * 0.72));
        var radius = Math.max(0.7, pt.size * proj.scale * 1.15);

        // Cursor proximity glow
        var dx = proj.x - pointerClientX;
        var dy = proj.y - pointerClientY;
        var distSq = dx * dx + dy * dy;
        var nearBoost = distSq < 26000 ? 1 - distSq / 26000 : 0;

        ctx.fillStyle = pt.warm
          ? "rgba(245, 230, 184, " + Math.min(0.95, alpha + nearBoost * 0.35).toFixed(3) + ")"
          : "rgba(125, 211, 252, " + Math.min(0.92, alpha + nearBoost * 0.35).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, radius + nearBoost * 1.4, 0, Math.PI * 2);
        ctx.fill();

        if (nearBoost > 0.15) {
          ctx.strokeStyle = "rgba(56, 189, 248, " + (nearBoost * 0.25).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(proj.x, proj.y);
          ctx.lineTo(pointerClientX, pointerClientY);
          ctx.stroke();
        }

        projected.push({ x: proj.x, y: proj.y, z: proj.z, alpha: alpha });
      }

      // Subtle 3D constellation links between close foreground particles
      ctx.lineWidth = 0.8;
      for (var a = 0; a < projected.length; a++) {
        var pa = projected[a];
        if (pa.z > 540) continue;
        for (var b = a + 1; b < projected.length; b++) {
          var pb = projected[b];
          if (pb.z > 540) continue;
          var lx = pa.x - pb.x;
          var ly = pa.y - pb.y;
          var d2 = lx * lx + ly * ly;
          if (d2 < 12500) {
            var lineAlpha = (1 - d2 / 12500) * 0.14;
            ctx.strokeStyle = "rgba(56, 189, 248, " + lineAlpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
        }
      }
    }

    function drawRings(camRotX, camRotY, camX, camY, scrollPhase) {
      for (var i = 0; i < rings.length; i++) {
        var ring = rings[i];
        if (!reduceMotion) {
          ring.tilt[0] += ring.speed[0];
          ring.tilt[1] += ring.speed[1];
          ring.tilt[2] += ring.speed[2];
        }

        var rx = ring.tilt[0] + camRotX * 0.8 + scrollPhase * 0.0008;
        var ry = ring.tilt[1] + camRotY * 0.9 + scrollPhase * 0.0011;
        var rz = ring.tilt[2];

        var yOffset = (((ring.basePos[1] - scrollPhase * 0.16) % 920) + 920) % 920 - 460;
        var cx = ring.basePos[0] * (width / 1280) - camX * 0.85;
        var cy = yOffset - camY * 0.85;
        var cz = ring.basePos[2];

        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        var started = false;
        for (var s = 0; s <= ring.segments; s++) {
          var angle = (s / ring.segments) * Math.PI * 2;
          var local = [
            Math.cos(angle) * ring.radius,
            Math.sin(angle) * ring.radius,
            0
          ];
          var rotated = rotatePoint(local, rx, ry, rz);
          var world = rotatePoint(
            [rotated[0] + cx, rotated[1] + cy, rotated[2] + cz],
            camRotX * 0.4,
            camRotY * 0.4,
            0
          );
          var proj = project(world[0], world[1], world[2]);
          if (!proj) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(proj.x, proj.y);
            started = true;
          } else {
            ctx.lineTo(proj.x, proj.y);
          }
        }
        ctx.stroke();
      }
    }

    function drawShapes(camRotX, camRotY, camX, camY, scrollPhase) {
      var faceQueue = [];
      var scaleResp = Math.max(0.65, Math.min(1.12, width / 1280));
      var wrapSpanY = Math.max(900, height + 360);

      for (var i = 0; i < shapes.length; i++) {
        var shape = shapes[i];
        if (!reduceMotion) {
          shape.rot[0] += shape.speed[0] + scrollVel * 0.00018;
          shape.rot[1] += shape.speed[1] + scrollVel * 0.00025;
          shape.rot[2] += shape.speed[2];
        }

        var rx = shape.rot[0] + camRotX * 0.9 + scrollPhase * 0.0012;
        var ry = shape.rot[1] + camRotY * 1.1 + scrollPhase * 0.0015;
        var rz = shape.rot[2];

        var rawY = shape.basePos[1] - scrollPhase * shape.scrollDrift;
        var wrappedY =
          ((((rawY + wrapSpanY * 0.5) % wrapSpanY) + wrapSpanY) % wrapSpanY) -
          wrapSpanY * 0.5;

        var floatY = Math.sin(time * 0.7 + i * 1.4) * 14;
        var centerX = shape.basePos[0] * scaleResp - camX * shape.parallax;
        var centerY = wrappedY + floatY - camY * shape.parallax;
        var centerZ = shape.basePos[2] + Math.sin(scrollPhase * 0.002 + i) * 45;

        var worldVerts = [];
        var projVerts = [];
        for (var v = 0; v < shape.geom.verts.length; v++) {
          var rv = rotatePoint(shape.geom.verts[v], rx, ry, rz);
          var wv = rotatePoint(
            [
              rv[0] * scaleResp + centerX,
              rv[1] * scaleResp + centerY,
              rv[2] * scaleResp + centerZ
            ],
            camRotX * 0.45,
            camRotY * 0.45,
            0
          );
          worldVerts.push(wv);
          projVerts.push(project(wv[0], wv[1], wv[2]));
        }

        var palette = getPalette(shape.accent);

        for (var f = 0; f < shape.geom.faces.length; f++) {
          var idxList = shape.geom.faces[f];
          var p0 = projVerts[idxList[0]];
          var p1 = projVerts[idxList[1]];
          var p2 = projVerts[idxList[2]];
          if (!p0 || !p1 || !p2) continue;

          var allValid = true;
          var avgZ = 0;
          for (var k = 0; k < idxList.length; k++) {
            var pv = projVerts[idxList[k]];
            if (!pv) {
              allValid = false;
              break;
            }
            avgZ += worldVerts[idxList[k]][2];
          }
          if (!allValid) continue;
          avgZ /= idxList.length;

          var v0 = worldVerts[idxList[0]];
          var v1 = worldVerts[idxList[1]];
          var v2 = worldVerts[idxList[2]];
          var normal = normalize(cross(sub(v1, v0), sub(v2, v0)));
          var facing = normal[2]; // negative faces camera
          var light = Math.max(
            0,
            normal[0] * lightDir[0] +
              normal[1] * lightDir[1] +
              normal[2] * lightDir[2]
          );

          faceQueue.push({
            pts: idxList.map(function (id) {
              return projVerts[id];
            }),
            avgZ: avgZ,
            facing: facing,
            light: light,
            palette: palette
          });
        }
      }

      // Painter's algorithm: farthest first
      faceQueue.sort(function (a, b) {
        return b.avgZ - a.avgZ;
      });

      for (var q = 0; q < faceQueue.length; q++) {
        var face = faceQueue[q];
        var depthFade = Math.max(0.18, Math.min(1, 1 - face.avgZ / 980));
        var isFront = face.facing < 0;
        var fillAlpha = (isFront ? 0.045 + face.light * 0.11 : 0.02) * depthFade;
        var strokeAlpha = (isFront ? 0.24 + face.light * 0.24 : 0.075) * depthFade;

        var fillRgb = face.light > 0.35 ? face.palette.fillA : face.palette.fillB;
        var strokeRgb = face.palette.stroke;

        ctx.beginPath();
        ctx.moveTo(face.pts[0].x, face.pts[0].y);
        for (var p = 1; p < face.pts.length; p++) {
          ctx.lineTo(face.pts[p].x, face.pts[p].y);
        }
        ctx.closePath();

        ctx.fillStyle =
          "rgba(" +
          fillRgb[0] +
          "," +
          fillRgb[1] +
          "," +
          fillRgb[2] +
          "," +
          fillAlpha.toFixed(3) +
          ")";
        ctx.fill();

        ctx.lineWidth = isFront ? 1.15 : 0.75;
        ctx.strokeStyle =
          "rgba(" +
          strokeRgb[0] +
          "," +
          strokeRgb[1] +
          "," +
          strokeRgb[2] +
          "," +
          strokeAlpha.toFixed(3) +
          ")";
        ctx.stroke();
      }
    }

    // ------------------------------------------------------------------------
    // Main Frame Loop
    // ------------------------------------------------------------------------
    function renderFrame() {
      if (!isRunning) return;

      time += 0.014;

      // Smooth cursor & scroll interpolation
      pointerX += (pointerTargetX - pointerX) * 0.065;
      pointerY += (pointerTargetY - pointerY) * 0.065;

      var prevScrollSmooth = scrollSmooth;
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.085;
      scrollVel = scrollSmooth - prevScrollSmooth;

      var camRotY = pointerX * 0.34;
      var camRotX = -pointerY * 0.24;
      var camX = pointerX * 85;
      var camY = pointerY * 55;

      ctx.clearRect(0, 0, width, height);

      drawPerspectiveWaveGrid(camRotX, camRotY, camX, camY, scrollSmooth);
      drawParticles(camRotX, camRotY, camX, camY, scrollSmooth);
      drawRings(camRotX, camRotY, camX, camY, scrollSmooth);
      drawShapes(camRotX, camRotY, camX, camY, scrollSmooth);

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        isRunning = false;
      }
    }

    function startLoop() {
      if (isRunning) return;
      isRunning = true;
      rafId = window.requestAnimationFrame(renderFrame);
    }

    function stopLoop() {
      isRunning = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // Events
    window.addEventListener(
      "resize",
      function () {
        resize();
        if (reduceMotion) {
          isRunning = true;
          renderFrame();
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "mousemove",
      function (e) {
        pointerClientX = e.clientX;
        pointerClientY = e.clientY;
        pointerTargetX = (e.clientX / Math.max(1, width) - 0.5) * 2;
        pointerTargetY = (e.clientY / Math.max(1, height) - 0.5) * 2;
        if (reduceMotion) {
          isRunning = true;
          renderFrame();
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "mouseleave",
      function () {
        pointerTargetX = 0;
        pointerTargetY = 0;
        pointerClientX = -9999;
        pointerClientY = -9999;
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      function (e) {
        if (e.touches && e.touches[0]) {
          var t = e.touches[0];
          pointerTargetX = (t.clientX / Math.max(1, width) - 0.5) * 2;
          pointerTargetY = (t.clientY / Math.max(1, height) - 0.5) * 2;
        }
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      function () {
        var current = window.scrollY || window.pageYOffset || 0;
        scrollTarget = current;
        lastScrollY = current;
        if (reduceMotion) {
          isRunning = true;
          renderFrame();
        }
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopLoop();
      } else if (!reduceMotion) {
        startLoop();
      }
    });

    resize();
    if (reduceMotion) {
      isRunning = true;
      renderFrame();
    } else {
      startLoop();
    }
  }

  document.addEventListener("DOMContentLoaded", init3DBackground);
})();
