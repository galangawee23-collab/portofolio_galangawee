---
name: scroll-scrub
description: >-
  Use this skill when the user asks for scroll animation, scroll-scrub, parallax, or scroll-based reveal effects on a static HTML/CSS/JS website without libraries. It covers a requestAnimationFrame loop with lerp smoothing, per-element progress from viewport position, and reduced-motion support.
---

# Scroll-Scrub

Animasi yang progresnya (0 sampai 1) dihitung dari posisi elemen terhadap viewport,
sehingga bergerak maju saat scroll turun dan mundur saat scroll naik.

## Prinsip
1. Satu loop requestAnimationFrame, berhenti otomatis saat scroll diam.
2. Posisi scroll dihaluskan dengan lerp: curY += (targetY - curY) * 0.16.
3. Progres per elemen: p = clamp((viewportH * 1.02 - rect.top) / (viewportH * 0.5), 0, 1).
4. Hanya animasikan transform dan opacity (translate3d, scale, rotateX). Jangan animasikan top/left/width/height.
5. Baca layout (getBoundingClientRect) semua elemen dulu, baru tulis style. Jangan selang-seling.
6. Stagger ringan per kolom grid lewat offset kecil pada p.
7. Setelah p mencapai 1, hapus inline transform supaya hover dan drag-and-drop tidak bentrok.
8. Elemen di dasar halaman dipaksa p = 1 saat scroll mencapai bawah dokumen.

## Penanda HTML
- [data-reveal] pada elemen yang ingin di-scrub.
- Hero: teks dan portrait bergerak dengan kedalaman berbeda (parallax).
- Progress bar tipis di atas layar dengan transform: scaleX(progres dokumen).

## Aksesibilitas dan performa
- Nonaktifkan semua animasi jika prefers-reduced-motion: reduce.
- Gunakan will-change: transform hanya saat animasi aktif.
- Jangan ubah layout, ukuran, warna, atau desain yang sudah ada.

## Verifikasi
- Scroll turun lalu naik: elemen harus bergerak mundur, bukan hanya muncul sekali.
- Cek di mobile dan dengan reduced-motion aktif.
- Pastikan tidak ada layout shift dan horizontal scroll.
