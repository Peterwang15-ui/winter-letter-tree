const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d'),
  R = Math.random,
  T = Math.PI * 2
let current = 0,
  angle = 0,
  spin = true,
  drag = null,
  hit = [],
  w,
  h,
  s,
  last = 0
const url = (i) => photos[i % photos.length]
let origin = null,
  closing = false,
  photoVersion = 0
const mount = document.getElementById('mount')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function travel() {
  if (!origin) return 'scale(.84)'
  const box = big.getBoundingClientRect()
  const ratio = Math.min(box.width / big.naturalWidth, box.height / big.naturalHeight)
  const size = Math.max(1, ratio * big.naturalWidth)
  return (
    'translate(' +
    (origin.x - box.left - box.width / 2) +
    'px,' +
    (origin.y - box.top - box.height / 2) +
    'px) rotate(' +
    origin.tilt +
    'rad) scale(' +
    (origin.r * 2.1 * origin.squash) / size +
    ')'
  )
}
async function showPhoto(i, anchor = null) {
  if (closing) return
  const opening = !viewer.open,
    version = ++photoVersion,
    dir = i < current ? -1 : 1
  if (opening) origin = anchor
  current = (i + photos.length) % photos.length
  const img = new Image()
  img.src = url(current)
  if (opening) {
    viewer.showModal()
    mount.style.visibility = 'hidden'
    viewer.animate([{ backgroundColor: 'transparent' }, { backgroundColor: '#031118f5' }], {
      duration: reduced.matches ? 0 : 470,
      fill: 'forwards',
    })
    for (const b of viewer.querySelectorAll('button'))
      b.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 180, duration: 230, fill: 'backwards' })
  }
  try {
    await img.decode()
  } catch {
    if (version === photoVersion) closePhoto()
    return
  }
  if (version !== photoVersion || !viewer.open) return
  big.src = img.src
  try {
    await big.decode()
  } catch {}
  if (version !== photoVersion || !viewer.open) return
  mount.style.visibility = 'visible'
  mount.getAnimations().forEach((a) => a.cancel())
  const start = opening ? travel() : 'translateX(' + dir * 44 + 'px) scale(.97)'
  mount.animate(
    [
      { transform: start, opacity: opening ? 0.85 : 0, filter: 'brightness(1.5)' },
      { transform: 'none', opacity: 1, filter: 'brightness(1)' },
    ],
    { duration: reduced.matches ? 0 : opening ? 570 : 300, easing: 'cubic-bezier(.2,.75,.18,1)' },
  )
}
async function closePhoto() {
  if (!viewer.open || closing) return
  closing = true
  photoVersion++
  const duration = reduced.matches ? 0 : 360
  viewer.animate([{ backgroundColor: '#031118f5' }, { backgroundColor: 'transparent' }], {
    duration,
    fill: 'forwards',
  })
  const anim = mount.animate(
    [
      { transform: getComputedStyle(mount).transform, opacity: 1 },
      { transform: travel(), opacity: 0 },
    ],
    { duration, easing: 'cubic-bezier(.55,.05,.8,.4)', fill: 'forwards' },
  )
  await Promise.race([
    anim.finished.catch(() => {}),
    new Promise((done) => setTimeout(done, duration + 65)),
  ])
  viewer.close()
  anim.cancel()
  viewer.getAnimations().forEach((a) => a.cancel())
  closing = false
  origin = null
}
viewer.oncancel = (e) => {
  e.preventDefault()
  closePhoto()
}
viewer.onclick = (e) => {
  if (e.target === viewer) closePhoto()
}
album.onclick = () => {
  if (!grid.children.length)
    photos.forEach((_, i) => {
      let a = new Image()
      a.loading = 'lazy'
      a.src = url(i)
      a.onclick = () => showPhoto(i)
      grid.append(a)
    })
  gallery.showModal()
}
document.onkeydown = (e) => {
  if (viewer.open && ['ArrowLeft', 'ArrowRight'].includes(e.key))
    showPhoto(current + (e.key === 'ArrowLeft' ? -1 : 1))
}
const { sin, cos, pow } = Math,
  clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const make = (x, y) => {
  let a = document.createElement('canvas')
  a.width = x
  a.height = y
  return a
}
let t = 0,
  sky,
  water,
  base,
  d,
  timer
const menu = document.querySelector('footer'),
  title = document.querySelector('header')
const toggle = document.getElementById('controlsToggle')
function panel(open) {
  clearTimeout(timer)
  if (!open && seeking) return
  menu.classList.toggle('active', open)
  toggle.setAttribute('aria-expanded', String(open))
}
function dismiss(delay = 500) {
  clearTimeout(timer)
  timer = setTimeout(() => panel(false), delay)
}
toggle.onpointerenter = (e) => {
  if (e.pointerType === 'mouse') panel(true)
}
toggle.onclick = (e) => {
  panel(e.pointerType === 'mouse' || !menu.classList.contains('active'))
  if (e.pointerType === 'touch') dismiss(4500)
}
toggle.onpointerleave = menu.onpointerleave = (e) => {
  if (e.pointerType === 'mouse') dismiss()
}
menu.onpointerenter = () => clearTimeout(timer)
menu.onpointerdown = () => clearTimeout(timer)
menu.onpointerup = (e) => {
  if (e.pointerType !== 'mouse') dismiss(4500)
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!menu.contains(e.target) && e.target !== toggle) panel(false)
  },
  true,
)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') panel(false)
  if (e.key === 'Tab' && document.activeElement === toggle && !e.shiftKey) panel(true)
})
menu.addEventListener('focusout', (e) => {
  if (!menu.contains(e.relatedTarget)) dismiss()
})
pause.onclick = () => {
  spin = !spin
  pause.textContent = spin ? '暂停' : '继续'
}

full.onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => (full.textContent = document.fullscreenElement ? '退出全屏' : '全屏')
const sprites = ['#99bcff', '#fffaff', '#ffc477', '#ff8ecb', '#57ffd9'].map((color) => {
  let a = make(96, 96),
    q = a.getContext('2d'),
    g = q.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (let [p, v] of [
    [0, '#ffffff'],
    [0.09, color],
    [0.18, color + '88'],
    [0.4, color + '29'],
    [1, color + '00'],
  ])
    g.addColorStop(p, v)
  q.fillStyle = g
  q.fillRect(0, 0, 96, 96)
  return a
})
function glow(x, y, r, k, a) {
  c.globalAlpha = clamp(a)
  c.drawImage(sprites[k], x - r, y - r, 2 * r, 2 * r)
}
function resize() {
  w = innerWidth
  h = innerHeight
  s = Math.min(h * 0.7, w * 0.96)
  base = h * 0.81
  water = h * 0.67
  d = Math.min(devicePixelRatio, 1.75)
  canvas.width = w * d
  canvas.height = h * d
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'
  sky = make(canvas.width, canvas.height)
  let q = sky.getContext('2d')
  q.scale(d, d)
  let g = q.createLinearGradient(0, 0, 0, h)
  ;['#020619', '#091936', '#193563', '#49628a', '#152541', '#020614'].forEach((v, i) =>
    g.addColorStop([0, 0.34, 0.6, 0.67, 0.68, 1][i], v),
  )
  q.fillStyle = g
  q.fillRect(0, 0, w, h)
  for (let i = 0; i < 280; i++) {
    q.fillStyle = 'rgba(197,220,255,' + R() * 0.19 + ')'
    q.fillRect(R() * w, R() * water, R() * 1.5, 1)
  }
  for (let j = 0; j < 4; j++) {
    let noise = 0
    for (let x = 0; x < w; x += 0.7) {
      let u = x / w,
        peak = Math.abs(u - 0.5) * 0.35 + 0.035 * sin(17 * u + j) + 0.016 * sin(54 * u + j * 7)
      noise = noise * 0.969 + (R() - 0.5) * 0.011
      let y = water - h * Math.max(0.015, (peak + noise) * (1 - j * 0.24) + 0.035 - j * 0.011)
      q.fillStyle = ['#14294a', '#0c1c37', '#081429', '#040d20'][j]
      q.fillRect(x, y, 1, water - y)
      if (j < 2) {
        q.fillStyle = 'rgba(161,195,255,' + R() * 0.14 + ')'
        q.fillRect(x, y, 1, h * 0.02 * (1 + sin(x * 0.12)) + R() * h * 0.026)
      } else {
        let l = R() * h * 0.031
        q.fillStyle = '#050f21'
        q.beginPath()
        q.moveTo(x, y - l)
        q.lineTo(x - l * 0.16, y + 2)
        q.lineTo(x + l * 0.16, y + 2)
        q.fill()
      }
    }
  }
  for (let i = 0; i < 9000; i++) {
    q.fillStyle = 'rgba(152,192,255,' + R() * 0.066 + ')'
    q.fillRect(w * R(), water + R() * (h - water), R() * 38, 0.6)
  }
  c.setTransform(d, 0, 0, d, 0, 0)
}
onresize = resize
resize()

let seeking = false,
  audible = Boolean(gift.music),
  blocked = false,
  manual = false
const finale = 46
function updateSound() {
  sound.textContent = blocked || !audible ? '开启原声' : '静音'
  sound.style.opacity = '1'
}
function sync() {
  if (audible && spin && !seeking && !gallery.open && !viewer.open && t < duration && !music.ended) {
    if (t < 49.5 && Math.abs(music.currentTime - t) > 0.25) music.currentTime = t
    music
      .play()
      .then(() => {
        blocked = false
        updateSound()
      })
      .catch((e) => {
        if (e.name === 'NotAllowedError') {
          blocked = true
          updateSound()
        }
      })
  } else music.pause()
  updateSound()
}
sound.onclick = () => {
  audible = blocked || !audible
  blocked = false
  sync()
}
for (const event of ['pointerdown', 'pointerup', 'keydown'])
  document.addEventListener(
    event,
    (e) => {
      if (blocked && e.target !== sound) sync()
    },
    true,
  )
replay.onclick = () => {
  t = angle = 0
  manual = false
  hit = []
  if (gift.music) music.currentTime = 0
  spin = true
  pause.textContent = '暂停'
  sync()
}
for (let b of [pause, album]) b.addEventListener('click', sync)
gallery.onclose = viewer.onclose = sync
const ornaments = []
async function loadTree() {
  for (let i = 0; i < photos.length; i++) {
    const img = new Image()
    if (
      !(await new Promise((done) => {
        img.onload = () => done(true)
        img.onerror = () => done(false)
        img.src = url(i)
      }))
    )
      continue
    const thumb = make(240, 180),
      q = thumb.getContext('2d')
    const scale = Math.max(240 / img.width, 180 / img.height)
    q.drawImage(
      img,
      (240 - img.width * scale) / 2,
      (180 - img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    )
    ornaments[i] = thumb
  }
}
loadTree()
const hint = document.createElement('div')
hint.textContent = '左右拖动旋转  ·  点击照片查看'
hint.style.cssText =
  'position:fixed;top:3%;left:14px;text-align:left;width:auto;pointer-events:none;color:#fff0ce;font-size:13px;letter-spacing:2px;text-shadow:0 1px 6px #000;opacity:0'
document.body.append(hint)
let framed = true
const seek = document.getElementById('seek'),
  elapsed = document.getElementById('elapsed')
const duration = Number(seek.max)
function progressUI() {
  if (!seeking) seek.value = Math.min(duration, t)
  elapsed.textContent = '0:' + String(Math.floor(Math.min(duration, t))).padStart(2, '0')
}
function scrub() {
  t = Number(seek.value)
  oldTime = 0
  manual = false
  angle = 0.42 * Math.min(t, 45) + 0.1 * Math.max(0, t - 45)
  if (gift.music) music.currentTime = Math.min(t, music.duration || duration)
  last = performance.now()
  render()
}
seek.onpointerdown = (e) => {
  seeking = true
  seek.setPointerCapture(e.pointerId)
  music.pause()
}
seek.oninput = () => {
  scrub()
  if (!seeking) sync()
}
seek.onlostpointercapture = () => {
  if (!seeking) return
  scrub()
  seeking = false
  sync()
  if (!menu.matches(':hover')) dismiss(1800)
}
swap.onclick = () => {
  framed = !framed
  swap.textContent = framed ? '换挂球' : '换相框'
  render()
}
function picture(r, i) {
  const W = r * 2.25,
    H = r * 1.78
  const gold = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2)
  ;['#ba7730', '#fff3c2', '#c18b40', '#805122', '#ffdc88'].forEach((v, j) => gold.addColorStop(j / 4, v))
  c.strokeStyle = '#ffdf9e'
  c.lineWidth = r * 0.045
  c.beginPath()
  c.moveTo(-W * 0.38, -H / 2)
  c.lineTo(0, -r * 1.29)
  c.lineTo(W * 0.38, -H / 2)
  c.stroke()
  c.fillStyle = gold
  c.beginPath()
  c.arc(0, -r * 1.29, 0.09 * r, 0, T)
  c.fill()
  c.shadowColor = '#030715'
  c.shadowBlur = r * 0.38
  c.shadowOffsetY = r * 0.16
  c.fillRect(-W / 2, -H / 2, W, H)
  c.shadowBlur = c.shadowOffsetY = 0
  c.fillStyle = '#402811'
  c.fillRect(-W / 2 + r * 0.065, -H / 2 + r * 0.065, W - r * 0.13, H - r * 0.13)
  c.fillStyle = '#fff1cc'
  c.fillRect(-W / 2 + r * 0.095, -H / 2 + r * 0.095, W - r * 0.19, H - r * 0.19)
  c.drawImage(ornaments[i], -0.967 * r, -0.725 * r, 1.934 * r, 1.45 * r)
  const sheen = c.createLinearGradient(-r, -r, r, r)
  sheen.addColorStop(0, '#fffbea54')
  sheen.addColorStop(0.46, '#ffffff00')
  sheen.addColorStop(1, '#10183822')
  c.fillStyle = sheen
  c.fillRect(-0.967 * r, -0.725 * r, 1.934 * r, 1.45 * r)
}
let sway = 0,
  oldAngle = 0,
  oldTime = 0
const slots = Math.max(36, photos.length)
function trinkets(knot) {
  const reveal = ease((t - finale - 0.3) / 2)
  if (!reveal) return
  c.save()
  // Drape one fine strand between successive pairs of suspension points.
  for (let j = 0; j < slots - 2; j += 2) {
    const u = Math.sqrt(0.016 + (0.787 * (j + 0.5)) / slots)
    const v = Math.sqrt(0.016 + (0.787 * (j + 2.5)) / slots)
    if (u > 0.79) break
    const [x, y, z] = knot(u),
      [X, Y, Z] = knot(v)
    const visibility = reveal * ease((Math.min(z, Z) + 0.1) / 0.59)
    if (!visibility) continue
    const width = Math.abs(x - X)
    const sag = Math.min(s * 0.045, width * 0.25)
    const top = s * 0.087
    const n = Math.max(6, 2 * Math.round(width / (s * 0.017)))
    let previous
    for (let k = 0; k <= n; k++) {
      const f = k / n
      const a = x + (X - x) * f,
        b = y + (Y - y) * f + top + 4 * f * (1 - f) * sag
      if (previous) line(...previous, a, b, visibility * 0.54, '#edcc94', s * 0.001)
      previous = [a, b]
      const flash = Math.pow(0.5 + 0.5 * cos(t * 1.7 - j - k * 0.39), 12)
      glow(a, b, s * (0.0038 + flash * 0.004), 2, visibility * (0.46 + flash * 0.45))
      if (k === n / 2 && width > s * 0.083) {
        const r = s * (0.014 + 0.0025 * cos(j * 2)) * visibility
        c.save()
        c.translate(a, b)
        c.rotate(0.09 * sin(t * 1.8 + j) + sway * 0.65)
        line(0, 0, 0, r * 0.84, visibility * 0.88, '#ffe0a3', s * 0.001)
        glow(0, r * 1.98, r * 3, 0, visibility * (0.2 + 0.24 * flash))
        c.translate(0, r * 2)
        c.scale(r, r)
        c.globalCompositeOperation = 'source-over'
        const kind = (j / 2 + (u > 0.61 ? 2 : 0)) % 5
        const metal = c.createLinearGradient(-0.85, -1, 0.85, 1)
        ;['#b57934', '#fff6cc', '#dfad5c', '#fff1b6', '#965820'].forEach((color, i) =>
          metal.addColorStop(i / 4, color),
        )
        c.globalAlpha = visibility
        c.strokeStyle = metal
        c.fillStyle = metal
        c.lineWidth = 0.105
        c.lineJoin = 'round'
        c.lineCap = 'round'
        c.beginPath()
        c.arc(0, -1.08, 0.14, 0, T)
        c.stroke()
        if (kind === 0) {
          c.beginPath()
          for (let m = 0; m < 10; m++) {
            const u = (m * T) / 10,
              len = m % 2 ? 0.49 : 1.06
            c.lineTo(sin(u) * len, -cos(u) * len)
          }
          c.closePath()
          c.lineWidth = 0.205
          c.stroke()
          c.beginPath()
          c.arc(0, 0, 0.125, 0, T)
          c.fill()
        } else if (kind === 1) {
          c.fillRect(-0.19, -1.05, 0.38, 0.29)
          const pearl = c.createRadialGradient(-0.33, -0.42, 0.03, 0, 0, 0.91)
          ;['#ffffff', '#fff6df', '#becfe6', '#657a98', '#f7e2bd'].forEach((v, m) =>
            pearl.addColorStop([0, 0.29, 0.57, 0.86, 1][m], v),
          )
          c.fillStyle = pearl
          c.beginPath()
          c.arc(0, 0, 0.9, 0, T)
          c.fill()
          c.lineWidth = 0.048
          c.stroke()
          c.strokeStyle = '#ffffff'
          c.lineWidth = 0.09
          c.beginPath()
          c.arc(0, 0, 0.7, 3.8, 4.32)
          c.stroke()
        } else if (kind === 2) {
          c.beginPath()
          c.moveTo(0.09, -1)
          c.bezierCurveTo(-1.46, -0.85, -1.04, 1.6, 0.67, 0.77)
          c.bezierCurveTo(-0.21, 0.74, -0.67, -0.34, 0.09, -1)
          c.fill()
          c.strokeStyle = '#ffe7ad'
          c.lineWidth = 0.045
          c.stroke()
          c.beginPath()
          c.moveTo(0.45, -0.53)
          c.lineTo(0.56, -0.22)
          c.lineTo(0.84, -0.12)
          c.lineTo(0.56, -0.02)
          c.lineTo(0.45, 0.25)
          c.lineTo(0.35, -0.02)
          c.lineTo(0.09, -0.12)
          c.lineTo(0.35, -0.22)
          c.fill()
        } else if (kind === 3) {
          c.beginPath()
          for (let m = 0; m < 6; m++) {
            c.moveTo(0, 0)
            c.lineTo(0, 1.03)
            c.moveTo(-0.255, 0.83)
            c.lineTo(0, 0.56)
            c.lineTo(0.255, 0.83)
            c.rotate(T / 6)
          }
          c.lineWidth = 0.185
          c.strokeStyle = '#a36c33'
          c.stroke()
          c.lineWidth = 0.105
          c.strokeStyle = metal
          c.stroke()
          c.beginPath()
          c.arc(0, 0, 0.19, 0, T)
          c.fillStyle = '#fff9dc'
          c.fill()
        } else {
          const verts = [
            [0, -1.27],
            [0.61, -0.16],
            [0.43, 0.63],
            [0, 1.12],
            [-0.43, 0.63],
            [-0.61, -0.16],
          ]
          const shades = ['#93adca', '#fcf9df', '#708caf', '#c2e3ff', '#42618e', '#fff6dd']
          for (let l = 0; l < 6; l++) {
            c.beginPath()
            c.moveTo(0.18 * sin(t + j), 0.14)
            c.lineTo(...verts[l])
            c.lineTo(...verts[(l + 1) % 6])
            c.closePath()
            c.globalAlpha = visibility * 0.88
            c.fillStyle = shades[l]
            c.fill()
            c.lineWidth = 0.055
            c.strokeStyle = '#fff4d8'
            c.stroke()
          }
        }
        c.globalCompositeOperation = 'lighter'
        glow(-0.33, -0.25, 1.65, 1, visibility * (0.3 + 0.68 * flash))
        c.restore()
      }
    }
    for (const [a, b] of [
      [x, y],
      [X, Y],
    ])
      line(a, b, a, b + top, 0.35 * visibility, '#f9da9f', s * 0.00085)
  }
  c.restore()
}
function drawTreePhotos() {
  hit = []
  hint.style.opacity = manual || w < 720 ? 0 : ease(t - finale)
  if (t < finale) {
    oldTime = 0
    return
  }
  const dt = oldTime ? Math.min(0.1, t - oldTime) : 0
  sway = oldTime
    ? Math.max(-0.36, Math.min(0.36, sway * Math.exp(-dt * 4) + (angle - oldAngle) * 0.72))
    : 0
  oldAngle = angle
  oldTime = t
  c.save()
  // The same helix, radius and vertical ripple as the luminous ribbon.
  function knot(y) {
    const z = y * 34 + angle + 0.114,
      r = s * 0.509 * y
    return [
      w / 2 + r * sin(z),
      base + s * (y - 1) + r * (0.125 * cos(z) + 0.031 * sin(42 * y + z)),
      cos(z),
    ]
  }
  const progress = ease((t - finale) / 2.3)
  let prev = knot(0.095)
  for (let j = 1; j <= 550 * progress; j++) {
    const v = knot(0.095 + (0.813 * j) / 550)
    line(prev[0], prev[1], v[0], v[1], 0.48 + 0.45 * v[2], '#ffd893', s * 0.002)
    prev = v
  }
  for (let i = 0; i < slots; i++) {
    const y = Math.sqrt(0.016 + (0.787 * (i + 0.5)) / slots)
    const [ax, ay, depth] = knot(y)
    const age = t - finale - (2.3 * (y - 0.095)) / 0.813
    const open = ease(age / 0.55)
    if (depth < 0.04 || !ornaments[i % photos.length] || !open) continue
    const r = s * (framed ? 0.92 : 1) * (0.039 + 0.005 * sin(i * 7.7)) * (0.78 + 0.22 * depth) * open
    const L = r + s * (0.024 + 0.009 * sin(i * 4.32) + 0.022 * (i % 2))
    const tilt =
      0.085 * sin(t * 2.3 + i * 5) + 0.37 * Math.exp(-age * 1.6) * sin(age * 6 + i) + sway * depth
    const x = ax - L * sin(tilt),
      Y = ay + L * cos(tilt)
    hit.push({
      i: i % photos.length,
      ax,
      ay,
      x,
      y: Y,
      r,
      L,
      tilt,
      depth,
      alpha: open * ease((depth - 0.04) / 0.38),
      squash: 0.59 + 0.41 * depth,
    })
  }
  trinkets(knot)
  hit.sort((a, b) => a.depth - b.depth)
  for (const p of hit) {
    const { ax, ay, r, L, tilt, alpha, i, squash } = p
    c.save()
    c.translate(ax, ay)
    c.rotate(tilt)
    c.globalCompositeOperation = 'lighter'
    glow(0, 0, s * 0.021, 2, alpha)
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = alpha
    c.strokeStyle = '#ffdf97'
    c.lineWidth = Math.max(0.8, s * 0.00165)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, L - r * (framed ? 1.29 : 1.13))
    c.stroke()
    if (!framed) {
      c.beginPath()
      c.arc(0, L - r * 1.1, r * 0.106, 0, T)
      c.stroke()
    }
    c.translate(0, L)
    c.scale(squash, 1)
    if (framed) {
      picture(r, i)
      c.restore()
      continue
    }
    const metal = c.createLinearGradient(-r, -r, r, r)
    ;['#b87832', '#fff9cd', '#e1a551', '#855121', '#ffeaab'].forEach((v, j) =>
      metal.addColorStop(j / 4, v),
    )
    c.fillStyle = metal
    c.fillRect(-r * 0.21, -r * 1.09, r * 0.42, r * 0.22)
    c.shadowColor = '#030c20'
    c.shadowBlur = r * 0.42
    c.shadowOffsetY = r * 0.13
    c.beginPath()
    c.arc(0, 0, r, 0, T)
    c.fill()
    c.shadowBlur = c.shadowOffsetY = 0
    c.beginPath()
    c.arc(0, 0, r * 0.924, 0, T)
    c.clip()
    c.drawImage(ornaments[i], -1.24 * r, -0.93 * r, 2.48 * r, 1.86 * r)
    const glass = c.createRadialGradient(-r * 0.14, -r * 0.2, r * 0.28, 0, 0, r)
    glass.addColorStop(0, '#ffffff00')
    glass.addColorStop(0.63, '#18315711')
    glass.addColorStop(1, '#061022bb')
    c.fillStyle = glass
    c.fillRect(-r, -r, r * 2, r * 2)
    c.strokeStyle = '#ffffffe0'
    c.lineWidth = r * 0.052
    c.beginPath()
    c.arc(0, 0, r * 0.816, 3.68, 4.39)
    c.stroke()
    c.restore()
  }
  c.restore()
}
function pick(e) {
  return hit.findLast((p) => {
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y
    if (framed)
      return (
        p.alpha > 0.25 &&
        Math.abs(dx * cos(p.tilt) + dy * sin(p.tilt)) < 1.125 * p.r * p.squash + 2 &&
        Math.abs(dy * cos(p.tilt) - dx * sin(p.tilt)) < 0.89 * p.r + 2
      )
    return (
      p.alpha > 0.25 &&
      Math.hypot((dx * cos(p.tilt) + dy * sin(p.tilt)) / p.squash, dy * cos(p.tilt) - dx * sin(p.tilt)) <
        p.r + 3
    )
  })
}
canvas.onpointerdown = (e) => {
  drag = { x: e.clientX, y: e.clientY, start: angle, moved: false }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  if (!drag) {
    canvas.style.cursor = (typeof onCrown === 'function' && onCrown(e)) || pick(e) ? 'pointer' : 'grab'
    return
  }
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true
  if (drag.moved) {
    manual = t >= finale
    angle = drag.start + ((e.clientX - drag.x) * 5) / s
    if (!spin) render()
  }
}
canvas.onpointercancel = () => (drag = null)
canvas.onpointerup = (e) => {
  if (drag && !drag.moved && typeof onCrown === 'function' && onCrown(e)) {
    drag = null
    sendStar()
    return
  }
  const p = drag && !drag.moved && pick(e)
  drag = null
  if (p) {
    manual = true
    showPhoto(p.i, p)
    sync()
  }
}
const featuredPhotos = Array.from({ length: 8 }, (_, i) => i + 1)
const cards = new Map()
async function prepareCards() {
  cards.clear()
  for (let i = 0; i < featuredPhotos.length; i++) {
    const img = new Image()
    img.src = url(featuredPhotos[i] - 1)
    try {
      await img.decode()
    } catch {
      continue
    }

    const scale = Math.min(1, 720 / Math.max(img.width, img.height))
    const thumb = make(img.width * scale, img.height * scale)
    thumb.getContext('2d').drawImage(img, 0, 0, thumb.width, thumb.height)
    cards.set(i, thumb)
  }
}
prepareCards()
// The opacity mask and moving sparks share an arrival/departure time field.
const veil = make(144, 96),
  vc = veil.getContext('2d'),
  pixels = vc.createImageData(144, 96)
const layer = make(600, 600),
  lc = layer.getContext('2d')
function field(u, v, n) {
  const edge = Math.max(Math.abs(u), Math.abs(v))
  return [
    0.22 + (0.45 * (u + 1)) / 2 + 0.12 * edge + 0.055 * sin(8 * v + u * 4) + n * 0.17,
    0.58 * (1 - edge) + 0.08 * sin(7 * v - 3 * u) + n * 0.22,
    ease((1 - edge) / 0.24) * ease((1.24 - Math.hypot(u, v)) / 0.28),
  ]
}
const maskTimes = Array.from({ length: 144 * 96 }, (_, j) =>
  field((j % 144) / 72 - 1, Math.floor(j / 144) / 48 - 1, R()),
)
const sparks = Array.from({ length: 1150 }, () => {
  const u = 2 * R() - 1,
    v = 2 * R() - 1
  return [u, v, ...field(u, v, R()), R(), R() * T]
})
const dust = Array.from({ length: 12500 }, () => [R() ** 0.68, R() * T, R() ** 0.45, R() ** 3, R() * T])
function line(x, y, X, Y, a, color = '#c4dfff', size = 0.6) {
  c.strokeStyle = color
  c.lineWidth = size
  c.globalAlpha = clamp(a)
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.stroke()
}
function star(x, y, r, k = 0) {
  glow(x, y, r * 3, k, 0.43)
  glow(x, y, r, k, 1)
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 8; i++) {
    let l = r * (i % 2 ? 0.55 : i % 4 ? 0.88 : 1.08)
    c.globalAlpha = 0.9
    c.fillStyle = '#ebf7ff'
    c.beginPath()
    c.moveTo(-r * 0.086, 0)
    c.lineTo(0, l)
    c.lineTo(r * 0.086, 0)
    c.fill()
    c.rotate(T / 8)
  }
  c.restore()
}
function memories() {
  if (t < 18 || t > 28.4) return
  c.save()
  for (const [i, img] of cards) {
    const q = ((i + 0.5) * Math.PI) / 26,
      age = t - 18 - 6 * q
    if (age < 0 || age > 4.8) continue
    const side = i % 2 ? -1 : 1,
      row = Math.floor(i / 2) % 3
    const size = Math.min(w * 0.35, h * 0.38) * (row === 1 ? 0.88 : 1)
    const scale = Math.min(size / img.width, (h * 0.246) / img.height)
    const W = img.width * scale,
      H = img.height * scale
    const x = w * (0.5 + side * (row === 1 ? 0.33 : 0.302)),
      y = h * (0.24 + 0.252 * row) - age * h * 0.006
    const sx = w / 2 + side * s * 0.49 * q,
      sy = base + s * (q - 1)
    const time = age / 1.36,
      out = (age - 3.48) / 1.36
    for (let j = 0; j < maskTimes.length; j++) {
      const [arrive, leave, soft] = maskTimes[j]
      pixels.data[j * 4 + 3] =
        255 * soft * ease((time - arrive + 0.06) / 0.17) * (1 - ease((out - leave) / 0.17))
    }
    vc.putImageData(pixels, 0, 0)
    const A = Math.round((600 * W) / Math.max(W, H)),
      B = Math.round((600 * H) / Math.max(W, H))
    lc.globalCompositeOperation = 'source-over'
    lc.drawImage(img, 0, 0, A, B)
    lc.fillStyle = '#18366120'
    lc.fillRect(0, 0, A, B)
    lc.globalCompositeOperation = 'destination-in'
    lc.save()
    lc.translate(i % 2 ? A : 0, 0)
    lc.scale(side, 1)
    lc.drawImage(veil, 0, 0, A, B)
    lc.restore()
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 0.96
    c.drawImage(layer, 0, 0, A, B, x - W / 2, y - H / 2, W, H)
    c.globalCompositeOperation = 'lighter'
    for (const [u, v, arrive, leave, soft, b, p] of sparks) {
      const tx = x + (side * u * W) / 2,
        ty = y + (v * H) / 2
      let X = tx,
        Y = ty,
        a = 0
      if (time < arrive + 0.13) {
        const f = clamp((time - arrive * 0.19) / (0.81 * arrive)),
          bend = sin(Math.PI * f)
        X = sx + (tx - sx) * f + W * 0.14 * bend * cos(p + f * 4)
        Y = sy + (ty - sy) * f + bend * (H * 0.36 * sin(p + f * 3) - h * 0.065)
        a = ease(f * 4) * (1 - ease((time - arrive) / 0.13))
      } else if (out > leave) {
        const f = clamp((out - leave) / 0.49)
        X += W * f * (u * 0.36 + 0.46 * cos(p + f))
        Y += H * f * (v * 0.45 + 0.56 * sin(p + f) - 0.95)
        a = ease(f * 8) * (1 - ease(f)) * (0.7 + 0.3 * sin(18 * f + p))
      } else if (soft < 0.94) a = 0.21 * (0.5 + 0.5 * cos(age * 4 + p))
      if (a > 0.01) glow(X, Y, size * (0.004 + 0.018 * b ** 3), b > 0.32 ? 2 : 0, a * (0.35 + 0.65 * b))
    }
  }
  c.restore()
}
// All launch effects sample this same path, including when seeking or replaying.
function growth(time) {
  const q = clamp((time - 6.3) / 11.4)
  if (time <= 10) return (0.55 * q + 0.45 * ease(q)) * ease((time - 8) / 2)
  // Match the incoming velocity, then settle at the crown with zero velocity.
  const start = 3.7 / 11.4,
    initial = 0.55 * start + 0.45 * ease(start)
  const f = clamp((time - 10) / 7.7)
  return (
    initial +
    (1 - initial) * ease(f) +
    ((7.7 * (0.55 + 2.7 * start * (1 - start))) / 11.4) * f * (1 - f) ** 2
  )
}
function starPath(time) {
  const hitX = -0.17 * s
  if (time < 4) {
    const f = clamp((time - 2) / 2),
      a = f * f
    return [
      hitX + s * (0.44 * (1 - a) + 0.18 * sin(Math.PI * a)),
      h * 0.19 - base + (base - h * 0.19) * a,
    ]
  }
  if (time < 6) {
    const f = (time - 4) / 2
    return [hitX - 0.11 * s * (1 - (1 - f) ** 3), -0.062 * s * 4 * f * (1 - f) ** 2]
  }
  const r = growth(time),
    u = 1 - r,
    rot = angle + (time - t) * 0.42
  const f = clamp((time - 6) / 2)
  const z = 34 * u + rot + 0.115 + T * (1 - ease(f))
  const radius = 0.509 * s * u
  const mix = ease((time - 6) / 0.56)
  const wave = radius * (0.125 * cos(z) + 0.031 * sin(42 * u + z))
  return [-0.28 * s * (1 - mix) + mix * radius * sin(z), -s * r + wave * mix]
}
// Trace the lit edge in the rotating tree's coordinate system.
function ascendingLight(rise, X, Y) {
  const energy = ease((t - 9) / 2) * (1 - ease((t - 16.9) / 1.1))
  let prev = [X, Y]
  for (let j = 1; j <= 128; j++) {
    const f = j / 128,
      y = 1 - rise + 0.164 * f,
      z = 34 * y + angle + 0.115
    const radius = 0.509 * s * y,
      x = radius * sin(z)
    const v = s * (y - 1) + radius * (0.125 * cos(z) + 0.031 * sin(42 * y + z))
    const fade = energy * (1 - f) ** 2
    line(...prev, x, v, fade * 0.88, '#fff8df', s * 0.0023)
    glow(x, v, s * 0.018, 0, fade * 0.082)
    const [, a, r, b] = dust[j]
    const spread = s * 0.036 * f * r
    glow(
      x + spread * cos(a + t),
      v + spread * sin(a + t),
      s * (0.002 + 0.008 * b),
      j % 7 ? 0 : 2,
      fade * 0.89,
    )
    prev = [x, v]
  }
  const pulse = ease((t - 16.75) / 0.94) * (1 - ease((t - 17.7) / 0.61))
  glow(X, Y, s * 0.164, 2, pulse * 0.56)
}
function openingFX() {
  const impact = t - 4
  if (impact > 0 && impact < 5.5) {
    for (let j = 0; j < 5; j++) {
      const f = clamp((impact - 0.22 * j) / 4.4),
        radius = s * 0.93 * (1 - (1 - f) ** 2)
      if (f <= 0 || f >= 1) continue
      c.beginPath()
      c.ellipse(-0.17 * s, 0, radius, radius * 0.129, 0, 0, T)
      c.strokeStyle = '#b1dcff'
      c.lineWidth = s * (0.0015 + 0.004 * f)
      c.globalAlpha = 0.39 * (1 - f) ** 2 * ease(f * 22)
      c.stroke()
    }
    for (let i = 0; i < 220; i++) {
      const [u, a, r, b] = dust[i],
        f = impact / (0.38 + 0.97 * r)
      if (f > 1) continue
      glow(
        s * (-0.17 + 0.32 * f * cos(a)),
        s * (0.038 * f * sin(a) - 0.52 * u * f * (1 - f)),
        s * (0.002 + b * 0.01),
        0,
        (1 - f) * 0.95,
      )
    }
    glow(-0.17 * s, 0, s * 0.22, 1, 0.7 * Math.exp(-impact * 5))
  }
  if (t > 6 && t < 12) {
    const fade = 1 - ease((t - 8.6) / 3)
    for (let i = 0; i < 1800; i++) {
      const [u, a, r, b] = dust[i],
        f = ease((ease((t - 6) / 2) - u + 0.015) / 0.075)
      if (!f) continue
      const z = 34 + angle + 0.115 + T * (1 - u),
        rad = s * (0.509 + (r - 0.69) * 0.043)
      glow(
        rad * sin(z),
        rad * (0.125 * cos(z) + 0.031 * sin(42 + z)) + (b - 0.4) * s * 0.015,
        s * (0.0025 + b * 0.008),
        0,
        f * fade * 0.83,
      )
    }
  }
  if (t > 2 && t < 12) {
    const fade = 1 - ease((t - 10) / 2)
    let prev = starPath(t)
    for (let i = 1; i <= 145; i++) {
      const f = i / 145,
        at = t - f * (0.55 + 0.37 * ease((t - 5) / 2))
      if (at < 2) break
      const [x, y] = starPath(at),
        alpha = fade * (1 - f) ** 1.8
      line(...prev, x, y, alpha * 0.74, '#ebf7ff', s * 0.0028)
      glow(x, y, s * 0.022, 0, alpha * 0.083)
      const [, a, r, b] = dust[i]
      glow(
        x + s * f * r * 0.055 * sin(a),
        y + s * f * r * 0.05 * cos(a),
        s * (0.002 + b * 0.007),
        1,
        alpha,
      )
      prev = [x, y]
    }
  }
}
function render() {
  progressUI()
  const rise = growth(t),
    pink = ease((t - 22) / 3) * (1 - ease((t - 30) / 3)),
    gold = ease((t - 35) / 3),
    k = pink > 0.48 ? 3 : gold > 0.5 ? 2 : 0
  const fade = 1,
    write = ease((t - 38.7) / 5.2)
  canvas.style.opacity = fade
  title.style.opacity = fade
  title.firstElementChild.style.clipPath = 'inset(0 ' + 100 * (1 - write) + '% 0 0)'
  title.lastElementChild.style.opacity = ease((t - 43.4) / 1.6)
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  c.drawImage(sky, 0, 0, w, h)
  c.globalCompositeOperation = 'lighter'
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < w; x += 2) {
      let u = (x / w) * 10 + t * 0.16 + j * 0.84,
        y =
          h *
          (0.095 +
            0.072 * sin(u) +
            0.033 * cos(2.6 * u) +
            0.007 * sin(11 * u) +
            0.004 * sin(29 * u) +
            0.042 * j)
      c.globalAlpha =
        (0.17 + 0.078 * sin(u * 4) + 0.022 * sin(x * 0.21)) * (0.8 + 0.2 * cos(t * 0.7 + j))
      c.drawImage(
        sprites[j === 0 || pink > 0.6 ? 3 : j === 1 ? 4 : 0],
        43,
        0,
        10,
        96,
        x,
        y - h * 0.21,
        2,
        h * 0.34,
      )
    }
  c.save()
  c.translate(w / 2, base)
  const rad = s * (1 + 0.19 * pink)
  if (t < 12) openingFX()
  const [X, Y] = starPath(t)
  for (let i = 0; i < 3500; i++) {
    let [u, a, r, b, p] = dust[i],
      z = a + t * 0.18,
      dist = s * (0.53 + 0.67 * u + 0.086 * r + 0.09 * sin(z * 2 + t * 0.36))
    glow(
      dist * cos(z),
      dist * 0.129 * sin(z),
      s * (0.0015 + b * 0.005),
      k,
      ease((t - 5) / 4) * b * (0.46 + 0.37 * cos(p + t)),
    )
  }
  for (let i = 0; i < dust.length && rise > 0; i++) {
    let [y, a, r, b, p] = dust[i],
      u = 1 - y
    if (u > rise) continue
    let ribbon = i < 4200,
      z = ribbon ? y * 34 + angle + (i % 3) * 0.115 + 0.04 * r : a + angle
    let rr = rad * 0.495 * y * (ribbon ? 1.01 + 0.037 * r : r)
    let v = -s * u + rr * (0.125 * cos(z) + 0.031 * sin(42 * y + z) + pink * 0.115 * sin(6 * z + 2 * y))
    let x = rr * sin(z),
      light = ease((t - 8) / 0.65) * (0.65 + 0.32 * cos(z)) * (0.67 + 0.32 * sin(p + t * 2.5))
    if (t < 17.7) {
      const lag = rise - u,
        blend = ease((t - 9) / 1.8) * (1 - ease((t - 16.9) / 0.8))
      const reveal = ribbon ? ease(lag * 38) : ease((lag - 0.055 * r) * 8)
      light *= 1 - blend * (1 - reveal)
    }
    let color = p < pink * 5.7 ? 3 : p < gold * 4.5 ? 2 : b > 0.52 ? 1 : 0
    glow(
      x,
      v,
      s * (0.002 + b * 0.009),
      color,
      light * (ribbon ? 1 : 0.98) * (1 - ease(t - finale) * (ribbon ? 0.64 : 0.42)),
    )
    if (b > 0.955) glow(x, v, s * 0.038, color, light * 0.39 * (1 - 0.73 * ease(t - finale)))
    if (i % 259 === 0 && t > 14 + y * 4) {
      let size = s * 0.017 * ease(t - 14 - y * 4) * (1 - 0.55 * ease(t - finale))
      if (i % 2) star(x, v, size, 1)
      else {
        glow(x, v, size, 2, 0.8)
        for (let j = 0; j < 3; j++)
          line(
            x - size * j * 0.12,
            v + j * size * 0.23,
            x + size * j * 0.12,
            v + j * size * 0.23,
            0.98,
            '#ffd393',
            size * 0.19,
          )
      }
    }
  }
  // Layered light trails that turn into scalloped ribbons.
  for (let j = 0; j < 7; j++) {
    let prev
    for (let i = 0; i <= 240 && rise > 0; i++) {
      let z = (i * T) / 240 + angle,
        y = (j + 0.68) / 7
      if (1 - y > rise) break
      let rr = rad * 0.48 * y * (1 + 0.06 * sin(5 * z) * pink)
      let x = rr * sin(z),
        v = s * (y - 1) + rr * (0.14 * cos(z) + 0.04 * sin(z * 3 + t) + pink * 0.118 * sin(6 * z))
      if (prev)
        line(
          ...prev,
          x,
          v,
          ease((rise - 1 + y) * 22) *
            (1 -
              ease((t - 9) / 1.8) +
              ease((t - 9) / 1.8) *
                ease((rise - 1 + y) * 14 - (i / 240) * 0.65 + ease((t - 16.6) / 1.1))) *
            (0.21 + 0.19 * cos(z)) *
            (0.54 + pink),
          pink > 0.4 ? '#ffbfd7' : '#deecff',
          s * 0.0035,
        )
      prev = [x, v]
    }
  }
  for (let i = 0; i < 54; i++) {
    let q = clamp((t - 30 - dust[i][0] * 3.7) / 2.3),
      z = dust[i][1]
    if (!q || q === 1) continue
    let prev
    for (let j = 0; j < 30; j++) {
      let v = q * (0.42 + (0.58 * j) / 29),
        x = s * 0.6 * sin(z) * v,
        y = s * (v * v - 1 + 0.15 * cos(z) * v)
      if (prev) line(...prev, x, y, j * 0.012 * sin(q * Math.PI))
      if (j === 29) glow(x, y, s * 0.023, 1, sin(q * Math.PI))
      prev = [x, y]
    }
  }
  if (t > 18 && t < 24) {
    let q = (t - 18) / 6
    glow(s * 0.49 * q * sin(q * 26), s * (q - 1), s * 0.104, 2, sin(q * Math.PI))
  }
  if (t > 9 && t < 18.32) ascendingLight(rise, X, Y)
  const bloom = ease((t - 0.2) / 1.8)
  if (t < 2) {
    if (bloom) star(X, Y, s * (0.07 + 0.009 * sin(t * 3)) * bloom)
  } else if (typeof crown === 'function') crown(X, Y)
  else star(X, Y, s * 0.07)
  line(X - s * 0.42, Y, X + s * 0.42, Y, 0.32 * bloom, '#bbdbff', 1)
  c.restore()
  c.globalCompositeOperation = 'source-over'
  drawTreePhotos()
  let surface = base + s * 0.082 * ease((t - finale) / 2)
  for (let y = 1; y < h - surface; y += 1.5) {
    let v = surface - y * 1.65
    if (v < 0) break
    c.globalAlpha =
      0.71 *
      (1 - (1 - ease((t - 10) / 2)) * (1 - ease(y / (s * 0.095)))) *
      ease((t - 3.3) / 0.7) *
      (1 - y / (h - surface)) *
      (1 - 0.84 * ease(t - finale))
    let shift = (sin(y * 32 + t * 2) + sin(y * 0.37 - t * 3)) * (2 + y * 0.084)
    c.drawImage(canvas, 0, v * d, canvas.width, 2 * d, shift, surface + y, w, 1.5)
  }
  if (t < 7) {
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < h - surface; i += 2)
      glow(
        w / 2 + X + sin(i * 71 + t) * 6,
        surface + i,
        s * 0.09,
        0,
        0.042 * ease((t - 3.45) / 0.55) * (1 - ease(t - 6)),
      )
  }
  memories()
  if (write > 0 && write < 1) {
    let bounds = title.firstElementChild.getBoundingClientRect()
    glow(w * (0.5 + (write - 0.5) * 0.34), bounds.top + bounds.height * 0.65, s * 0.056, 2, 0.9)
  }
}
function frame(ms) {
  let dt = last ? (ms - last) / 1000 : 0
  last = ms
  if (spin && !seeking && !gallery.open && !viewer.open && !document.querySelector('dialog[open]')) {
    t = audible && !music.paused && !music.ended && t < 49.5 ? music.currentTime : t + dt

    if (!drag && !manual) angle += dt * (0.42 - 0.32 * ease((t - 44) / 2))
    render()
  } else if (drag !== null) render()
  requestAnimationFrame(frame)
}
document.addEventListener(
  'DOMContentLoaded',
  () => {
    addEventListener('resize', render)
    render()
    sync()
    requestAnimationFrame(frame)
  },
  { once: true },
)
