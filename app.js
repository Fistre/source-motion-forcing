/* ==========================================================================
   Source Motion Forcing — Interactive Project Page Controller
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- Verified Media & Metrics Catalog ---------- */
  const HERO_CLIPS = {
    billiards: {
      src: 'assets/videos/billiards_2k_8600_ImpactZone.mp4',
      poster: 'assets/figures/poster_billiards_8600.png',
      fps: 6,
      frames: 21,
      obsLast: 8,
      obsLabel: 't = 0..8',
      genLabel: 't = 9..20',
      cue: '<strong>What to watch:</strong> Follow the light ball moving toward the upper-left corner after impact. By <code>t = 20</code>, Flow Matching loses it out of frame, whereas SMF keeps the trajectory aligned with Ground Truth under identical noise and history.',
      metrics: [
        ['ADE', '24.6 → 11.3 px'],
        ['FDE', '64.1 → 6.7 px'],
        ['LPIPS', '0.091 → 0.062']
      ]
    },
    parabolic: {
      src: 'assets/videos/parabolic_5ep_downward.mp4',
      poster: 'assets/figures/poster_parabolic.png',
      fps: 4,
      frames: 9,
      obsLast: 4,
      obsLabel: 't = 0..4',
      genLabel: 't = 5..8',
      cue: '<strong>What to watch:</strong> All three disks accelerate downward. Right after the apex at <code>t = 4</code>, Flow Matching bends the red and blue disks <em>upward</em>, while 5-epoch SMF smoothly follows the downward parabolic arc.',
      metrics: [
        ['ADE', '30.7 → 10.1 px'],
        ['Latent MSE', '0.162 → 0.071'],
        ['8 px Acc.', '25% → 50%']
      ]
    }
  };

  const GALLERY_ITEMS = [
    // ImpactZone (Primary)
    {
      id: '8600_2k', group: 'ImpactZone', kind: 'billiards',
      title: 'Scene 8600 · ImpactZone (2k updates)',
      cue: 'At t = 20, the upper-left light ball stays near Ground Truth in SMF while disappearing off-frame in Flow Matching.',
      video: 'assets/videos/billiards_2k_8600_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 24.61, fde: 64.12, lpips: 0.0910 },
      smf: { ade: 11.33, fde: 6.72, lpips: 0.0624 }
    },
    {
      id: '5853_6k', group: 'ImpactZone', kind: 'billiards',
      title: 'Scene 5853 · ImpactZone (6k updates)',
      cue: 'Watch the yellow ball moving left: FM lags well inside the frame at t = 20, while SMF reaches the left edge right with Ground Truth.',
      video: 'assets/videos/billiards_6k_5853_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 18.93, fde: 34.20, lpips: 0.0991 },
      smf: { ade: 9.80, fde: 14.89, lpips: 0.0711 }
    },
    {
      id: '7229_6k', group: 'ImpactZone', kind: 'billiards',
      title: 'Scene 7229 · ImpactZone (6k updates)',
      cue: 'From t = 12 to t = 20, the white and small gray balls keep constant spacing in GT and SMF; in FM the white ball drifts upper-left.',
      video: 'assets/videos/billiards_6k_7229_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 15.67, fde: 41.39, lpips: 0.1426 },
      smf: { ade: 8.71, fde: 11.57, lpips: 0.0831 }
    },
    {
      id: '7922_6k', group: 'ImpactZone', kind: 'billiards',
      title: 'Scene 7922 · ImpactZone (6k updates)',
      cue: 'Follow the pale speckled ball entering from the right: at t = 20 it passes cleanly below the large white ball in GT and SMF, but stalls in FM.',
      video: 'assets/videos/billiards_6k_7922_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 23.12, fde: 46.33, lpips: 0.1017 },
      smf: { ade: 14.99, fde: 24.84, lpips: 0.0924 }
    },
    {
      id: '7074_6k', group: 'ImpactZone', kind: 'billiards',
      title: 'Scene 7074 · ImpactZone (6k updates)',
      cue: 'After collision, compare the relative spacing and momentum of the black and clear glass balls across all three rollouts.',
      video: 'assets/videos/billiards_6k_7074_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 13.95, fde: 21.93, lpips: 0.0873 },
      smf: { ade: 9.98, fde: 12.32, lpips: 0.0821 }
    },
    // Multi-View
    {
      id: '7619_td', group: 'OtherViews', kind: 'billiards',
      title: 'Scene 7619 · TopDown View (6k updates)',
      cue: 'Follow the left blue ball from t = 8: Flow Matching over-separates the two blue balls by t = 20 while SMF preserves their spacing.',
      video: 'assets/videos/billiards_6k_7619_TopDown.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 11.69, fde: 21.12, lpips: 0.0446 },
      smf: { ade: 5.21, fde: 8.98, lpips: 0.0323 }
    },
    {
      id: '1063_td', group: 'OtherViews', kind: 'billiards',
      title: 'Scene 1063 · TopDown View (6k updates)',
      cue: 'At t = 20, the white ball passes above the yellow ball in all three panels, with FM drifting farthest horizontally.',
      video: 'assets/videos/billiards_6k_1063_TopDown.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 8.86, fde: 16.75, lpips: 0.0384 },
      smf: { ade: 4.18, fde: 7.03, lpips: 0.0334 }
    },
    {
      id: '2790_bc', group: 'OtherViews', kind: 'billiards',
      title: 'Scene 2790 · BehindCue View (6k updates)',
      cue: 'Look just left of the yellow ball at t = 20: the small blue ball remains clearly visible in GT and SMF, while FM drops it.',
      video: 'assets/videos/billiards_6k_2790_BehindCue.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 16.36, fde: 24.88, lpips: 0.0370 },
      smf: { ade: 6.72, fde: 10.45, lpips: 0.0334 }
    },
    {
      id: '2158_bc', group: 'OtherViews', kind: 'billiards',
      title: 'Scene 2158 · BehindCue View (6k updates)',
      cue: 'After contact, watch the horizontal ordering of the brown and clear glass balls — FM reverses their left–right order relative to GT.',
      video: 'assets/videos/billiards_6k_2158_BehindCue.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 10.16, fde: 14.31, lpips: 0.0719 },
      smf: { ade: 4.93, fde: 5.35, lpips: 0.0640 }
    },
    // Parabolic
    {
      id: 'parabolic_5ep', group: 'Parabolic', kind: 'parabolic',
      title: 'Parabolic Downward Acceleration (5-Epoch EMA)',
      cue: 'All three disks accelerate downward. After the apex at t = 4, FM curves upward for the red and blue disks while SMF follows gravity.',
      video: 'assets/videos/parabolic_5ep_downward.mp4',
      fps: 4, frames: 9, obsLast: 4,
      fm: { ade: 30.69, succ: 25.0, mse: 0.1617 },
      smf: { ade: 10.07, succ: 50.0, mse: 0.0710 }
    },
    // Unselected ID-Order Cohort
    {
      id: '97_id', group: 'IDOrder', kind: 'billiards',
      title: 'Scene 97 · ImpactZone (ID-Order #1)',
      cue: 'Unselected sequential test sample (first four scene IDs in numerical order), shown with TAPNext++ tracking dots from t = 8.',
      video: 'assets/videos/billiards_6k_97_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 25.78, fde: 32.86, lpips: 0.1215 },
      smf: { ade: 26.07, fde: 35.68, lpips: 0.1324 }
    },
    {
      id: '101_id', group: 'IDOrder', kind: 'billiards',
      title: 'Scene 101 · ImpactZone (ID-Order #2)',
      cue: 'Unselected sequential test sample with TAPNext++ surface-point tracking markers from t = 8 onward.',
      video: 'assets/videos/billiards_6k_101_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 18.07, fde: 30.76, lpips: 0.1122 },
      smf: { ade: 21.13, fde: 29.02, lpips: 0.1076 }
    },
    {
      id: '108_id', group: 'IDOrder', kind: 'billiards',
      title: 'Scene 108 · ImpactZone (ID-Order #3)',
      cue: 'Unselected sequential test sample comparing multi-ball collision scattering under identical history and sampling noise.',
      video: 'assets/videos/billiards_6k_108_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 21.58, fde: 22.75, lpips: 0.1329 },
      smf: { ade: 19.81, fde: 23.42, lpips: 0.1273 }
    },
    {
      id: '130_id', group: 'IDOrder', kind: 'billiards',
      title: 'Scene 130 · ImpactZone (ID-Order #4)',
      cue: 'Unselected sequential test sample shown transparently alongside curated comparisons.',
      video: 'assets/videos/billiards_6k_130_ImpactZone.mp4',
      fps: 6, frames: 21, obsLast: 8,
      fm: { ade: 15.39, fde: 25.81, lpips: 0.1024 },
      smf: { ade: 22.36, fde: 34.35, lpips: 0.1135 }
    }
  ];

  const KV_SCENES = [
    { id: '6558', label: 'Scene 6558 (Sharpest L11–20 drop)', video: 'assets/videos/cache_intervention_6558.mp4', d4: [0.01, 29.6, 21.7, 0.04, 23.4] },
    { id: '4438', label: 'Scene 4438 (High-speed impact)', video: 'assets/videos/cache_intervention_4438.mp4', d4: [0.43, 70.9, 50.4, 41.6, 68.0] },
    { id: '4732', label: 'Scene 4732 (Strong mid-band drop)', video: 'assets/videos/cache_intervention_4732.mp4', d4: [3.44, 59.4, 40.5, 27.7, 54.7] },
    { id: '7786', label: 'Scene 7786 (46.4 → 10.1 px)', video: 'assets/videos/cache_intervention_7786.mp4', d4: [0.23, 46.4, 31.8, 10.1, 44.1] },
    { id: '4451', label: 'Scene 4451 (41.4 → 17.7 px)', video: 'assets/videos/cache_intervention_4451.mp4', d4: [0.04, 41.4, 22.1, 17.7, 38.7] },
    { id: '2273', label: 'Scene 2273 (30.3 → 13.0 px)', video: 'assets/videos/cache_intervention_2273.mp4', d4: [0.08, 30.3, 22.5, 13.0, 27.5] },
    { id: '2001', label: 'Scene 2001 (20.3 → 8.0 px)', video: 'assets/videos/cache_intervention_2001.mp4', d4: [0.03, 20.3, 13.2, 8.0, 18.7] },
    { id: '3821', label: 'Scene 3821 (19.5 → 6.7 px)', video: 'assets/videos/cache_intervention_3821.mp4', d4: [0.04, 19.5, 14.1, 6.7, 17.1] },
    { id: '5614', label: 'Scene 5614 (11.8 → 4.3 px)', video: 'assets/videos/cache_intervention_5614.mp4', d4: [0.04, 11.8, 3.7, 4.3, 10.7] },
    { id: '6540', label: 'Scene 6540 (Near-static edge case)', video: 'assets/videos/cache_intervention_6540.mp4', d4: [0.02, 0.12, 0.10, 0.01, 0.12] }
  ];

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---------- Seamless Localhost Preview Cross-Links ---------- */
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    const localHome = `${location.protocol}//${location.hostname}:8081/`;
    $$('a[href="https://fistre.github.io/"]').forEach((a) => {
      a.href = localHome;
    });
  }

  /* ---------- Scroll Reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- Act I: Hero Cinema Player ---------- */
  let heroKey = 'billiards';
  const heroVideo = $('#hero-video');
  const heroPlay = $('#hero-play');
  const heroScrubber = $('#hero-scrubber');
  const heroFill = $('#hero-scrubber-fill');
  const heroThumb = $('#hero-scrubber-thumb');
  const heroObsBar = $('#hero-scrubber-obs');
  const heroGenBar = $('#hero-scrubber-gen');
  const heroDivBar = $('#hero-scrubber-divider');
  const heroClock = $('#hero-clock');

  function heroMeta() { return HERO_CLIPS[heroKey]; }

  function updateHeroPhaseBars() {
    const m = heroMeta();
    const splitPct = ((m.obsLast + 0.5) / m.frames) * 100;
    heroObsBar.style.width = `${splitPct}%`;
    heroGenBar.style.left = `${splitPct}%`;
    heroDivBar.style.left = `${splitPct}%`;
    $('#hero-obs-range').textContent = m.obsLabel;
    $('#hero-gen-range').textContent = m.genLabel;
    heroScrubber.setAttribute('aria-valuemax', String(m.frames - 1));
  }

  function updateHeroHUD() {
    const m = heroMeta();
    const dur = heroVideo.duration || (m.frames / m.fps);
    const pct = dur ? Math.min(100, Math.max(0, (heroVideo.currentTime / dur) * 100)) : 0;
    heroFill.style.width = `${pct}%`;
    heroThumb.style.left = `${pct}%`;
    const idx = Math.min(m.frames - 1, Math.floor(heroVideo.currentTime * m.fps));
    const isGen = idx > m.obsLast;
    heroClock.innerHTML = `
      <span class="clock-phase ${isGen ? 'gen' : 'obs'}">${isGen ? `Generated +${idx - m.obsLast}` : 'Observed'}</span>
      <span class="clock-frame">t = ${idx} / ${m.frames - 1}</span>
    `;
    heroScrubber.setAttribute('aria-valuenow', String(idx));
  }

  function selectHero(key) {
    heroKey = key;
    const m = heroMeta();
    $$('.hero-tab').forEach((btn) => {
      const on = btn.dataset.hero === key;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    heroVideo.poster = m.poster;
    heroVideo.src = m.src;
    const activeSpeed = parseFloat($('.speed-btn.active')?.dataset.speed || '1');
    heroVideo.playbackRate = activeSpeed;
    heroVideo.play().catch(() => {});
    heroPlay.textContent = 'Pause';
    $('#hero-cue').innerHTML = m.cue;
    $('#hero-metrics').innerHTML = m.metrics.map(([k, v]) => `<span class="m-chip">${k} <b>${v}</b></span>`).join('');
    updateHeroPhaseBars();
    updateHeroHUD();
  }

  $$('.hero-tab').forEach((btn) => btn.addEventListener('click', () => selectHero(btn.dataset.hero)));

  heroPlay.addEventListener('click', () => {
    if (heroVideo.paused) {
      heroVideo.play().catch(() => {});
      heroPlay.textContent = 'Pause';
    } else {
      heroVideo.pause();
      heroPlay.textContent = 'Play';
    }
  });
  heroVideo.addEventListener('play', () => { heroPlay.textContent = 'Pause'; });
  heroVideo.addEventListener('pause', () => { heroPlay.textContent = 'Play'; });
  heroVideo.addEventListener('timeupdate', updateHeroHUD);

  function stepHero(delta) {
    const m = heroMeta();
    heroVideo.pause();
    const cur = Math.min(m.frames - 1, Math.floor(heroVideo.currentTime * m.fps));
    const next = Math.max(0, Math.min(m.frames - 1, cur + delta));
    heroVideo.currentTime = (next + 0.5) / m.fps;
    updateHeroHUD();
  }
  $('#hero-back').addEventListener('click', () => stepHero(-1));
  $('#hero-fwd').addEventListener('click', () => stepHero(1));

  $$('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.speed-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      heroVideo.playbackRate = parseFloat(btn.dataset.speed);
    });
  });

  let scrubbing = false;
  function seekHeroFromClientX(clientX) {
    const rect = heroScrubber.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const m = heroMeta();
    const dur = heroVideo.duration || (m.frames / m.fps);
    heroVideo.currentTime = ratio * dur;
    updateHeroHUD();
  }
  heroScrubber.addEventListener('pointerdown', (e) => {
    scrubbing = true;
    heroScrubber.setPointerCapture(e.pointerId);
    heroVideo.pause();
    seekHeroFromClientX(e.clientX);
  });
  heroScrubber.addEventListener('pointermove', (e) => {
    if (scrubbing) seekHeroFromClientX(e.clientX);
  });
  heroScrubber.addEventListener('pointerup', () => { scrubbing = false; });
  heroScrubber.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepHero(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); stepHero(1); }
  });
  updateHeroPhaseBars();

  /* ---------- Act II: Interactive Spatial Credit Explainer ---------- */
  let explainerMode = 'fm';
  const attnSlider = $('#attn-slider');
  const attnVal = $('#attn-val');
  const sliderBox = $('#attn-slider-box');
  const fmGradPath = $('#fm-grad-path');
  const fmGradLabel = $('#fm-grad-label');
  const smfHeadGroup = $('#smf-head-group');
  const smfGradPath = $('#smf-grad-path');
  const smfTargetPath = $('#smf-target-path');
  const smfTargetLabel = $('#smf-target-label');
  const smfHeadBox = $('#smf-head-box');
  const smfHeadTitle = $('#smf-head-title');
  const smfHeadSub = $('#smf-head-sub');
  const smfHeadEq = $('#smf-head-eq');
  const fmLossGroup = $('#fm-loss-group');
  const gradMeterFill = $('#grad-meter-fill');
  const gradMeterText = $('#grad-meter-text');
  const explainerNote = $('#explainer-note');

  function renderExplainer() {
    const a = parseFloat(attnSlider.value);
    attnVal.textContent = a.toFixed(2);
    const pct = Math.round(a * 100);

    if (explainerMode === 'fm') {
      sliderBox.style.opacity = '1';
      attnSlider.disabled = false;
      fmLossGroup.style.opacity = '1';
      fmGradPath.style.opacity = String(Math.max(0.14, a));
      fmGradPath.style.strokeWidth = String(1.2 + a * 3.0);
      fmGradLabel.style.opacity = '1';
      fmGradLabel.textContent = `Indirect gradient ∝ A_ji = ${a.toFixed(2)} ${a < 0.2 ? '(credit starved!)' : ''}`;

      smfHeadGroup.style.opacity = '0.16';
      smfGradPath.style.opacity = '0';
      smfTargetPath.style.opacity = '0';
      smfTargetLabel.style.opacity = '0';

      gradMeterFill.style.width = `${Math.max(4, pct)}%`;
      gradMeterFill.style.background = a < 0.25 ? '#B8332A' : '#D97706';
      gradMeterText.innerHTML = `${pct}% · Attenuated by A<sub>ji</sub>`;
      explainerNote.innerHTML = a < 0.22
        ? '<strong>Credit-assignment bottleneck:</strong> When future query <code>j</code> attends weakly to source patch <code>i</code> (<code>A<sub>ji</sub> = ' + a.toFixed(2) + '</code>), indirect Flow Matching feedback into clean history nearly vanishes.'
        : 'Even with higher cross-chunk alignment (<code>A<sub>ji</sub> = ' + a.toFixed(2) + '</code>), clean history states still rely on noisy future gradients routed backwards through attention rather than a direct motion objective.';
    } else if (explainerMode === 'smf') {
      sliderBox.style.opacity = '1';
      attnSlider.disabled = false;
      fmLossGroup.style.opacity = '0.9';
      fmGradPath.style.opacity = String(Math.max(0.12, a * 0.65));
      fmGradPath.style.strokeWidth = String(1.1 + a * 1.8);
      fmGradLabel.style.opacity = '0.75';
      fmGradLabel.textContent = `FM gradient still active (A_ji = ${a.toFixed(2)})`;

      smfHeadGroup.style.opacity = '1';
      smfHeadBox.setAttribute('stroke-dasharray', 'none');
      smfHeadTitle.textContent = 'SMF Motion Head (Training Only)';
      smfHeadSub.textContent = 'LayerNorm + 2-layer MLP → 4×4 sub-frame offsets';
      smfHeadEq.innerHTML = 'Direct ∇L<tspan baseline-shift="sub" font-size="75%">SMF</tspan> · independent of A<tspan baseline-shift="sub" font-size="75%">ji</tspan>';
      smfGradPath.style.opacity = '1';
      smfTargetPath.style.opacity = '0.6';
      smfTargetLabel.style.opacity = '0.9';

      gradMeterFill.style.width = '100%';
      gradMeterFill.style.background = '#0D7A64';
      gradMeterText.innerHTML = '100% · Direct Source Credit at L20';
      explainerNote.innerHTML = '<strong>Direct source supervision:</strong> Even if <code>A<sub>ji</sub> → 0</code> early in training, <code>L<sub>SMF</sub></code> delivers full-strength displacement gradients directly to intermediate clean-history token <code>h<sup>(20)</sup><sub>k,i</sub></code>, shaping downstream K/V caches immediately.';
    } else {
      sliderBox.style.opacity = '0.35';
      attnSlider.disabled = true;
      fmLossGroup.style.opacity = '0.12';
      fmGradPath.style.opacity = '0';
      fmGradLabel.style.opacity = '0';

      smfHeadGroup.style.opacity = '0.38';
      smfHeadBox.setAttribute('stroke-dasharray', '6 5');
      smfHeadTitle.textContent = 'SMF Head Discarded at Inference';
      smfHeadSub.textContent = 'Zero extra parameters · Zero extra latency';
      smfHeadEq.textContent = 'Native Wan2.1 KV caching preserved 100%';
      smfGradPath.style.opacity = '0';
      smfTargetPath.style.opacity = '0';
      smfTargetLabel.style.opacity = '0';

      gradMeterFill.style.width = '100%';
      gradMeterFill.style.background = '#0D7A64';
      gradMeterText.textContent = '0% Overhead · Native KV Cache Active';
      explainerNote.innerHTML = '<strong>Zero inference cost:</strong> At test time, the 2-layer MLP head is discarded entirely. The model runs standard block-causal streaming generation with native KV caching — benefiting purely from the sharper motion representations learned inside L1–20.';
    }
  }

  $$('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      explainerMode = btn.dataset.mode;
      $$('.mode-btn').forEach((b) => {
        const on = b.dataset.mode === explainerMode;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderExplainer();
    });
  });
  attnSlider.addEventListener('input', renderExplainer);
  renderExplainer();

  /* ---------- Act III: KV Cache Intervention Theatre ---------- */
  const kvSelect = $('#kv-select');
  const kvVideo = $('#kv-video');
  const kvPlay = $('#kv-play');
  const kvClock = $('#kv-clock');
  const kvD4 = $('#kv-d4-strip');
  const D4_LABELS = ['Static V', 'Moving V', 'Reset L1–10', 'Reset L11–20', 'Reset L21–30'];

  KV_SCENES.forEach((s, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = s.label;
    kvSelect.appendChild(opt);
  });

  function loadKVScene(index) {
    const s = KV_SCENES[index];
    $('#kv-title').textContent = `Scene ${s.id} · Incoming Ball Value Reset`;
    kvVideo.src = s.video;
    kvVideo.play().catch(() => {});
    kvPlay.textContent = 'Pause';
    kvD4.innerHTML = s.d4.map((val, i) => {
      const cls = i === 1 ? 'moving' : (i === 3 ? 'highlight' : '');
      const fmt = val < 0.1 ? '<0.1 px' : `${val.toFixed(1)} px`;
      return `<div class="d4-cell ${cls}"><span>${D4_LABELS[i]}</span><strong>${fmt}</strong></div>`;
    }).join('');
  }

  kvSelect.addEventListener('change', () => loadKVScene(Number(kvSelect.value)));
  kvPlay.addEventListener('click', () => {
    if (kvVideo.paused) { kvVideo.play().catch(() => {}); kvPlay.textContent = 'Pause'; }
    else { kvVideo.pause(); kvPlay.textContent = 'Play'; }
  });
  function stepKV(delta) {
    kvVideo.pause();
    kvPlay.textContent = 'Play';
    const cur = Math.min(20, Math.floor(kvVideo.currentTime * 6));
    const next = Math.max(0, Math.min(20, cur + delta));
    kvVideo.currentTime = (next + 0.5) / 6;
  }
  $('#kv-back').addEventListener('click', () => stepKV(-1));
  $('#kv-fwd').addEventListener('click', () => stepKV(1));
  kvVideo.addEventListener('timeupdate', () => {
    const idx = Math.min(20, Math.floor(kvVideo.currentTime * 6));
    kvClock.textContent = `t = ${idx} / 20 · ${idx <= 8 ? 'Observed' : `Generated +${idx - 8}`}`;
  });
  loadKVScene(0);

  /* ---------- RoPE Patching Bars ---------- */
  const ROPE_DATA = [
    { name: 'L3 history hidden state', peak: 251, pred: 224, key: false },
    { name: 'L4H1 full history key', peak: 251, pred: 222, key: false },
    { name: 'L4H1 phase-only patching', peak: 238, pred: 163, key: true },
    { name: 'L4H1 magnitude-only', peak: 0, pred: 0, key: false },
    { name: 'Linear probe min-norm edit', peak: 0, pred: 0, key: false }
  ];
  const ropeEl = $('#rope-bars');
  ropeEl.innerHTML = `
    <div class="rope-legend">
      <span><i style="background:#0D7A64"></i>Prediction shifted (of 256)</span>
      <span><i style="background:rgba(13,122,100,0.28)"></i>Attention peak shifted</span>
    </div>
    ${ROPE_DATA.map((r) => `
      <div class="rope-row ${r.key ? 'key' : ''}">
        <span class="rope-name">${r.name}</span>
        <div class="rope-track">
          <div class="rope-fill-peak" style="width:${(r.peak / 256 * 100).toFixed(1)}%"></div>
          <div class="rope-fill-pred" style="width:${(r.pred / 256 * 100).toFixed(1)}%"></div>
        </div>
        <span class="rope-num">${r.peak} / ${r.pred}</span>
      </div>
    `).join('')}
  `;

  /* ---------- Act IV: Multi-View Gallery ---------- */
  let galGroup = 'ImpactZone';
  let galFiltered = [];
  let galActive = GALLERY_ITEMS[0];
  const galVideo = $('#gal-video');
  const galPlay = $('#gal-play');
  const galSpeed = $('#gal-speed');
  const galList = $('#gal-list');

  function renderGalleryList() {
    galFiltered = GALLERY_ITEMS.filter((x) => x.group === galGroup);
    galList.innerHTML = '';
    galFiltered.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-item' + (galActive.id === item.id ? ' active' : '');
      const summary = item.kind === 'parabolic'
        ? `ADE ${item.fm.ade.toFixed(1)} → ${item.smf.ade.toFixed(1)} px · 5-ep EMA`
        : `ADE ${item.fm.ade.toFixed(1)} → ${item.smf.ade.toFixed(1)} px · FDE ${item.fm.fde.toFixed(1)} → ${item.smf.fde.toFixed(1)}`;
      btn.innerHTML = `<span class="rail-title">${item.title}</span><span class="rail-meta">${summary}</span>`;
      btn.addEventListener('click', () => selectGalleryItem(item));
      galList.appendChild(btn);
    });
  }

  function selectGalleryItem(item) {
    galActive = item;
    $('#gal-title').textContent = item.title;
    $('#gal-desc').textContent = item.cue;
    galVideo.src = item.video;
    galVideo.playbackRate = parseFloat(galSpeed.value);
    galVideo.play().catch(() => {});
    galPlay.textContent = 'Pause';
    if (item.kind === 'parabolic') {
      $('#gal-metrics').innerHTML = `
        <span class="m-chip">ADE <b>${item.fm.ade.toFixed(1)} → ${item.smf.ade.toFixed(1)} px</b></span>
        <span class="m-chip">8 px Success <b>${item.fm.succ.toFixed(0)}% → ${item.smf.succ.toFixed(0)}%</b></span>
        <span class="m-chip">Latent MSE <b>${item.fm.mse.toFixed(3)} → ${item.smf.mse.toFixed(3)}</b></span>
      `;
    } else {
      $('#gal-metrics').innerHTML = `
        <span class="m-chip">ADE <b>${item.fm.ade.toFixed(2)} → ${item.smf.ade.toFixed(2)} px</b></span>
        <span class="m-chip">FDE <b>${item.fm.fde.toFixed(2)} → ${item.smf.fde.toFixed(2)} px</b></span>
        <span class="m-chip">LPIPS <b>${item.fm.lpips.toFixed(3)} → ${item.smf.lpips.toFixed(3)}</b></span>
      `;
    }
    renderGalleryList();
  }

  $$('.g-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      galGroup = btn.dataset.group;
      $$('.g-tab').forEach((b) => {
        const on = b.dataset.group === galGroup;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderGalleryList();
      if (galFiltered.length) selectGalleryItem(galFiltered[0]);
    });
  });

  $('#gal-prev').addEventListener('click', () => {
    const i = galFiltered.findIndex((x) => x.id === galActive.id);
    selectGalleryItem(galFiltered[(i - 1 + galFiltered.length) % galFiltered.length]);
  });
  $('#gal-next').addEventListener('click', () => {
    const i = galFiltered.findIndex((x) => x.id === galActive.id);
    selectGalleryItem(galFiltered[(i + 1) % galFiltered.length]);
  });
  galPlay.addEventListener('click', () => {
    if (galVideo.paused) { galVideo.play().catch(() => {}); galPlay.textContent = 'Pause'; }
    else { galVideo.pause(); galPlay.textContent = 'Play'; }
  });
  function stepGal(delta) {
    galVideo.pause();
    galPlay.textContent = 'Play';
    const cur = Math.min(galActive.frames - 1, Math.floor(galVideo.currentTime * galActive.fps));
    const next = Math.max(0, Math.min(galActive.frames - 1, cur + delta));
    galVideo.currentTime = (next + 0.5) / galActive.fps;
  }
  $('#gal-back').addEventListener('click', () => stepGal(-1));
  $('#gal-fwd').addEventListener('click', () => stepGal(1));
  galSpeed.addEventListener('change', () => { galVideo.playbackRate = parseFloat(galSpeed.value); });
  galVideo.addEventListener('timeupdate', () => {
    const idx = Math.min(galActive.frames - 1, Math.floor(galVideo.currentTime * galActive.fps));
    const phase = idx <= galActive.obsLast ? 'Observed' : `Generated +${idx - galActive.obsLast}`;
    $('#gal-clock').textContent = `t = ${idx} / ${galActive.frames - 1} · ${phase}`;
  });
  renderGalleryList();
  selectGalleryItem(galFiltered[0]);

  /* ---------- Crisp Vector Data Visualizations ---------- */
  function buildInterpChart() {
    // Wan2.1 value interpolation alpha -> mean displacement across 10 scenes
    const pts = [
      { a: 0.0, y: 0.4, lo: 0.1, hi: 1.0 },
      { a: 0.25, y: 3.0, lo: 0.5, hi: 7.4 },
      { a: 0.5, y: 11.7, lo: 6.1, hi: 18.0 },
      { a: 0.75, y: 22.9, lo: 14.5, hi: 32.1 },
      { a: 1.0, y: 33.0, lo: 20.8, hi: 45.6 }
    ];
    const x = (a) => 48 + a * 344;
    const y = (v) => 152 - (v / 48) * 124;
    const bandTop = pts.map((p) => `${x(p.a)},${y(p.hi)}`).join(' ');
    const bandBot = pts.slice().reverse().map((p) => `${x(p.a)},${y(p.lo)}`).join(' ');
    const line = pts.map((p) => `${x(p.a)},${y(p.y)}`).join(' ');
    $('#interp-svg').innerHTML = `
      ${[0, 15, 30, 45].map((t) => `
        <line x1="48" y1="${y(t)}" x2="394" y2="${y(t)}" stroke="#ECE8E0" stroke-width="1"/>
        <text x="40" y="${y(t) + 4}" text-anchor="end" font-family="var(--mono)" font-size="10.5" fill="#7A756D">${t}</text>
      `).join('')}
      <polygon points="${bandTop} ${bandBot}" fill="#0D7A64" opacity="0.14"/>
      <polyline points="${line}" fill="none" stroke="#0D7A64" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map((p) => `
        <circle cx="${x(p.a)}" cy="${y(p.y)}" r="4.5" fill="#FFFFFF" stroke="#0D7A64" stroke-width="2.5"/>
        <text x="${x(p.a)}" y="172" text-anchor="middle" font-family="var(--mono)" font-size="10.5" fill="#7A756D">${p.a.toFixed(2)}</text>
      `).join('')}
      <text x="${x(1.0) - 8}" y="${y(33.0) - 12}" text-anchor="end" font-family="var(--mono)" font-size="12" font-weight="700" fill="#0D7A64">33.0 px</text>
      <text x="220" y="187" text-anchor="middle" font-family="var(--sans)" font-size="11" fill="#7A756D">Value Interpolation α (Static V_s → Moving V_m)</text>
    `;
  }

  function buildBandChart() {
    const bars = [
      { label: 'No Reset', v: 33.0, color: '#475569' },
      { label: 'L1–10', v: 22.0, color: '#0D7A64' },
      { label: 'L11–20', v: 12.9, color: '#B8332A', focus: true },
      { label: 'L21–30', v: 30.3, color: '#0D7A64' }
    ];
    const y = (v) => 138 - (v / 44) * 112;
    $('#band-svg').innerHTML = `
      ${[0, 15, 30].map((t) => `
        <line x1="46" y1="${y(t)}" x2="394" y2="${y(t)}" stroke="#ECE8E0" stroke-width="1"/>
        <text x="38" y="${y(t) + 4}" text-anchor="end" font-family="var(--mono)" font-size="10.5" fill="#7A756D">${t}</text>
      `).join('')}
      <line x1="46" y1="${y(33.0)}" x2="394" y2="${y(33.0)}" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="5 4"/>
      ${bars.map((b, i) => {
        const bx = 68 + i * 82;
        const bh = 138 - y(b.v);
        const labelY = b.label === 'L21–30' ? y(b.v) + 17 : y(b.v) - 8;
        const labelFill = b.label === 'L21–30' ? '#FFFFFF' : (b.focus ? '#B8332A' : '#171614');
        return `
          <rect x="${bx}" y="${y(b.v)}" width="46" height="${bh}" rx="6" fill="${b.color}" opacity="${b.focus ? '0.94' : '0.86'}"/>
          <text x="${bx + 23}" y="${labelY}" text-anchor="middle" font-family="var(--mono)" font-size="11.5" font-weight="700" fill="${labelFill}">${b.v.toFixed(1)}</text>
          <text x="${bx + 23}" y="156" text-anchor="middle" font-family="var(--mono)" font-size="10.5" font-weight="${b.focus ? '700' : '500'}" fill="${b.focus ? '#B8332A' : '#57534E'}">${b.label}</text>
        `;
      }).join('')}
      <text x="220" y="172" text-anchor="middle" font-family="var(--sans)" font-size="11" fill="#7A756D">Layer Band Reset to Static Values (Struck-Ball px)</text>
    `;
  }

  function buildParabolicCurves() {
    // Parabolic validation 8px success curve through epoch 70 (verified paper table)
    const epochs = [5, 10, 20, 30, 40, 50, 60, 70];
    const fm = [37.1, 50.0, 62.2, 66.0, 66.5, 70.4, 72.6, 75.7];
    const smf = [47.3, 60.2, 68.0, 70.7, 74.2, 75.8, 76.5, 78.9];
    const x = (ep) => 46 + ((ep - 5) / 65) * 356;
    const y = (v) => 176 - ((v - 30) / 55) * 144;
    const fmPts = epochs.map((e, i) => `${x(e)},${y(fm[i])}`).join(' ');
    const smfPts = epochs.map((e, i) => `${x(e)},${y(smf[i])}`).join(' ');
    $('#curve-svg').innerHTML = `
      <text x="46" y="18" font-family="var(--sans)" font-size="12" font-weight="700" fill="#171614">(a) Parabolic Validation · 8 px Success (%) ↑</text>
      ${[40, 55, 70, 80].map((t) => `
        <line x1="46" y1="${y(t)}" x2="404" y2="${y(t)}" stroke="#ECE8E0" stroke-width="1"/>
        <text x="38" y="${y(t) + 4}" text-anchor="end" font-family="var(--mono)" font-size="10" fill="#7A756D">${t}%</text>
      `).join('')}
      <!-- Reference line for 70-epoch FM matched by epoch 50 -->
      <line x1="${x(50)}" y1="${y(75.7)}" x2="${x(70)}" y2="${y(75.7)}" stroke="#B45309" stroke-width="1.3" stroke-dasharray="4 3"/>
      <text x="${x(50) - 4}" y="${y(75.7) - 9}" text-anchor="end" font-family="var(--sans)" font-size="10.5" font-weight="700" fill="#0D7A64">Matches 70-ep FM by ep 50</text>
      <polyline points="${fmPts}" fill="none" stroke="#64748B" stroke-width="2.2" stroke-dasharray="6 4"/>
      <polyline points="${smfPts}" fill="none" stroke="#0D7A64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${epochs.map((e, i) => `
        <circle cx="${x(e)}" cy="${y(fm[i])}" r="3.2" fill="#64748B"/>
        <circle cx="${x(e)}" cy="${y(smf[i])}" r="3.8" fill="#FFFFFF" stroke="#0D7A64" stroke-width="2.2"/>
        ${[10, 30, 50, 70].includes(e) ? `<text x="${x(e)}" y="195" text-anchor="middle" font-family="var(--mono)" font-size="10.5" fill="#7A756D">${e}</text>` : ''}
      `).join('')}
      <text x="225" y="213" text-anchor="middle" font-family="var(--sans)" font-size="11" fill="#7A756D">Training Epochs</text>
      <!-- Legend -->
      <line x1="278" y1="145" x2="298" y2="145" stroke="#0D7A64" stroke-width="3"/>
      <text x="304" y="149" font-family="var(--sans)" font-size="11" font-weight="600" fill="#0D7A64">SMF (Ours)</text>
      <line x1="278" y1="162" x2="298" y2="162" stroke="#64748B" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="304" y="166" font-family="var(--sans)" font-size="11" fill="#57534E">Flow Matching</text>
    `;
  }

  function buildEp5Chart() {
    const rows = [
      { name: 'SMF (Ours)', val: 48.32, color: '#0D7A64', bold: true },
      { name: 'Dest. Disp.', val: 39.39, color: '#64748B' },
      { name: 'VideoREPA', val: 38.34, color: '#64748B' },
      { name: 'GAD', val: 38.07, color: '#6D42A4' },
      { name: 'FM', val: 37.99, color: '#64748B' },
      { name: 'Weighted FM', val: 37.40, color: '#64748B' }
    ];
    const w = (v) => (v / 56) * 238;
    $('#ep5-svg').innerHTML = `
      <text x="108" y="18" font-family="var(--sans)" font-size="12" font-weight="700" fill="#171614">(b) 5-Epoch Held-Out Test (N=256) ↑</text>
      ${rows.map((r, i) => {
        const ry = 36 + i * 28;
        return `
          <text x="100" y="${ry + 14}" text-anchor="end" font-family="var(--sans)" font-size="11.5" font-weight="${r.bold ? '700' : '500'}" fill="${r.bold ? '#0D7A64' : '#4A4640'}">${r.name}</text>
          <rect x="108" y="${ry + 2}" width="${w(r.val)}" height="17" rx="4" fill="${r.color}" opacity="${r.bold ? '0.95' : '0.78'}"/>
          <text x="${114 + w(r.val)}" y="${ry + 14.5}" font-family="var(--mono)" font-size="11.5" font-weight="${r.bold ? '700' : '500'}" fill="${r.bold ? '#0D7A64' : '#57534E'}">${r.val.toFixed(1)}%</text>
        `;
      }).join('')}
      <text x="228" y="213" text-anchor="middle" font-family="var(--sans)" font-size="11" fill="#7A756D">8 px Trajectory Success Rate (%)</text>
    `;
  }

  function buildBilliardsChart() {
    const groups = [
      { title: 'Standard (2k, Single-View)', items: [
        { name: 'FM', v: 31.92, c: '#64748B' },
        { name: 'GAD', v: 33.27, c: '#6D42A4' },
        { name: 'VideoREPA', v: 31.94, c: '#78716C' },
        { name: 'SMF (GT)', v: 29.99, c: '#0D7A64', bold: true }
      ]},
      { title: 'Extended (6k, Multi-View)', items: [
        { name: 'FM', v: 29.35, c: '#64748B' },
        { name: 'SMF (VGGT-Ω)', v: 27.41, c: '#0F9D81', bold: true },
        { name: 'SMF (GT)', v: 27.72, c: '#0D7A64', bold: true }
      ]}
    ];
    let rowY = 20;
    let html = '';
    const barW = (v) => ((v - 22) / 14) * 235;
    groups.forEach((g) => {
      html += `<text x="108" y="${rowY}" font-family="var(--mono)" font-size="10.5" font-weight="600" fill="#7A756D">${g.title}</text>`;
      rowY += 10;
      g.items.forEach((it) => {
        html += `
          <text x="100" y="${rowY + 13}" text-anchor="end" font-family="var(--sans)" font-size="11.5" font-weight="${it.bold ? '700' : '500'}" fill="${it.bold ? '#0D7A64' : '#4A4640'}">${it.name}</text>
          <rect x="108" y="${rowY + 2}" width="${barW(it.v)}" height="15" rx="4" fill="${it.c}" opacity="${it.bold ? '0.95' : '0.75'}"/>
          <text x="${114 + barW(it.v)}" y="${rowY + 13.5}" font-family="var(--mono)" font-size="11" font-weight="${it.bold ? '700' : '500'}" fill="${it.bold ? '#0D7A64' : '#57534E'}">${it.v.toFixed(2)} px</text>
        `;
        rowY += 23;
      });
      rowY += 12;
    });
    html += `<text x="228" y="238" text-anchor="middle" font-family="var(--sans)" font-size="11" fill="#7A756D">Final Displacement Error (FDE, px) ↓ Lower is Better</text>`;
    $('#billiards-svg').innerHTML = html;
  }

  function buildProbeChart() {
    const rows = [
      { name: 'FM', ridge: 12.78, mlp: 11.23 },
      { name: 'GAD', ridge: 12.42, mlp: 10.83 },
      { name: 'Weighted FM', ridge: 13.12, mlp: 11.41 },
      { name: 'VideoREPA', ridge: 12.77, mlp: 11.50 },
      { name: 'SMF (Ours)', ridge: 8.37, mlp: 7.78, bold: true }
    ];
    const w = (v) => (v / 15.5) * 238;
    $('#probe-svg').innerHTML = `
      <text x="108" y="18" font-family="var(--mono)" font-size="10.5" fill="#7A756D">Top bar: Ridge Probe · Bottom bar: MLP Probe</text>
      ${rows.map((r, i) => {
        const y0 = 32 + i * 33;
        const c1 = r.bold ? '#0D7A64' : '#64748B';
        const c2 = r.bold ? '#14B8A6' : '#94A3B8';
        return `
          <text x="100" y="${y0 + 17}" text-anchor="end" font-family="var(--sans)" font-size="11.5" font-weight="${r.bold ? '700' : '500'}" fill="${r.bold ? '#0D7A64' : '#4A4640'}">${r.name}</text>
          <rect x="108" y="${y0 + 2}" width="${w(r.ridge)}" height="10" rx="3" fill="${c1}"/>
          <text x="${114 + w(r.ridge)}" y="${y0 + 10.5}" font-family="var(--mono)" font-size="10.5" font-weight="${r.bold ? '700' : '500'}" fill="${c1}">${r.ridge.toFixed(2)}</text>
          <rect x="108" y="${y0 + 14}" width="${w(r.mlp)}" height="10" rx="3" fill="${c2}"/>
          <text x="${114 + w(r.mlp)}" y="${y0 + 22.5}" font-family="var(--mono)" font-size="10.5" font-weight="${r.bold ? '700' : '500'}" fill="${c2}">${r.mlp.toFixed(2)}</text>
        `;
      }).join('')}
      <text x="228" y="218" text-anchor="middle" font-family="var(--sans)" font-size="11" fill="#7A756D">Frozen L20 Motion Readout Error (ADE, px) ↓</text>
    `;
  }

  buildInterpChart();
  buildBandChart();
  buildParabolicCurves();
  buildEp5Chart();
  buildBilliardsChart();
  buildProbeChart();

  /* ---------- Lightbox Modal ---------- */
  const lightbox = $('#lightbox');
  const lbImg = $('#lightbox-img');
  const lbCap = $('#lightbox-caption');

  function openLightbox(src, caption) {
    lbImg.src = src;
    lbImg.alt = caption || 'Expanded figure';
    lbCap.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  $$('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => openLightbox(el.dataset.lightbox, el.dataset.caption));
  });
  $('#lightbox-close').addEventListener('click', closeLightbox);
  $('#lightbox-backdrop').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
})();
