const noteSky = new Image()
noteSky.src = gift.paper || url(0)
const letter = document.createElement('dialog')
letter.style.cssText =
  'background:transparent;overflow:hidden;max-width:none;max-height:none;width:100vw;height:100dvh;margin:0;padding:0;border:0'
letter.innerHTML =
  '<canvas style="width:100%;height:100%;cursor:default"></canvas><button style="position:absolute;bottom:12%;left:50%;transform:translateX(-50%);opacity:0;transition:opacity .6s;color:#ffe8b0;border-color:#e2be7755;background:#081428aa">返回圣诞树</button>'
document.body.append(letter)
const sheet = letter.firstChild,
  ink = sheet.getContext('2d'),
  back = letter.lastChild
const motes = Array.from({ length: 175 }, () => [R(), R() * T, R(), R()])
let launch = 0,
  closingLetter = false
function onCrown(e) {
  return t >= 49.5 && Math.hypot(e.clientX - w / 2, e.clientY - base + s) < Math.max(29, s * 0.096)
}
function crown(x, y) {
  const gold = !spin && t >= 49.5 ? 1 : ease((t - 49.48) / 2.6),
    r = s * (0.07 + 0.009 * sin(t * 3))
  if (!gold) {
    star(x, y, r)
    return
  }
  c.save()
  c.translate(x, y)
  glow(0, 0, r * 4, 2, gold * (0.56 + 0.14 * sin(t * 2)))
  glow(0, 0, r * 2, 0, 0.52 * (1 - gold))
  for (let i = 0; i < 8; i++) {
    const l = r * (i % 2 ? 0.58 : i % 4 ? 0.88 : 1.08)
    c.globalAlpha = 0.96
    c.fillStyle =
      'rgb(' +
      Math.round(235 + 20 * gold) +
      ',' +
      Math.round(247 - 39 * gold) +
      ',' +
      Math.round(255 - 166 * gold) +
      ')'
    c.beginPath()
    c.moveTo(-r * 0.095, 0)
    c.lineTo(0, l)
    c.lineTo(r * 0.095, 0)
    c.fill()
    c.rotate(T / 8)
  }
  glow(0, 0, r * 0.77, 2, 1)
  for (const [f, a, b] of motes.slice(0, 32)) {
    const u = (f + t * 0.26) % 1
    glow(r * cos(a) * (0.5 + u), r * sin(a) * (0.5 + u), s * 0.009, 2, gold * b * sin(Math.PI * u))
  }
  c.restore()
}
function sendStar() {
  if (letter.open) return
  resetNote()
  launch = performance.now()
  back.style.opacity = 0
  letter.showModal()
  back.blur()
  drawLetter(launch)
}
function returnTree() {
  if (closingLetter) return
  closingLetter = true
  const exit = letter.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced.matches ? 0 : 380 })
  Promise.race([exit.finished, new Promise((done) => setTimeout(done, 440))]).then(() => {
    letter.close()
    resetNote()
    closingLetter = false
    last = performance.now()
  })
}
back.onclick = returnTree
letter.oncancel = (e) => {
  e.preventDefault()
  returnTree()
}
sheet.onclick = () => {
  if (!openedAt && back.style.opacity === '1') returnTree()
}
function drawLetter(now) {
  if (!letter.open) return
  if (sheet.width !== canvas.width || sheet.height !== canvas.height) {
    sheet.width = canvas.width
    sheet.height = canvas.height
  }
  ink.setTransform(d, 0, 0, d, 0, 0)
  ink.clearRect(0, 0, w, h)
  const u = reduced.matches ? 4 : (now - launch) / 1000
  const flight = ease((u - 0.22) / 1.16),
    fold = ease((u - 1.63) / 0.83),
    seal = ease((u - 2.36) / 0.46)
  const size = Math.min(w * 0.8, h * 0.78, 560),
    Y = h * 0.47,
    top = base - s
  ink.fillStyle = 'rgba(3,10,25,' + 0.94 * ease(u / 1.1) + ')'
  ink.fillRect(0, 0, w, h)
  ink.save()
  ink.translate(w / 2, Y)
  ink.scale(size / 500, size / 500)
  function light(x, y, r, a) {
    ink.globalAlpha = clamp(a)
    ink.drawImage(sprites[2], x - r, y - r, 2 * r, 2 * r)
    ink.globalAlpha = 1
  }
  const start = ((top - Y) * 500) / size
  const x = 116 * sin(T * flight) * sin(Math.PI * flight),
    y = start * (1 - flight) + 28 * flight
  light(x, y, 145, (1 - seal) * (0.8 + 0.2 * sin(u * 9)))
  for (const [f, a, b, m] of motes) {
    const p = clamp((u - f * 0.43) / 1.54),
      radius = (32 + 137 * m) * sin(Math.PI * p)
    light(
      x * (1 - p) + cos(a + p * 4) * radius,
      y + sin(a + p * 4) * radius,
      3 + 6 * b,
      sin(p * Math.PI),
    )
    light(
      cos(a) * (262 + 130 * f),
      sin(a) * (165 + 100 * m) - 12 * sin(u + b * 5),
      2 + 4 * b,
      ease(u / 2) * (0.35 + 0.3 * sin(u * 1.7 + a)),
    )
  }
  if (u < 1.6) {
    ink.save()
    ink.translate(x, y)
    ink.rotate(flight * Math.PI)
    const radius = ((s * 0.07 * 500) / size) * (1 - ease((u - 1.08) / 0.52))
    ink.fillStyle = '#ffdf86'
    ink.beginPath()
    for (let j = 0; j < 16; j++) {
      const r = radius * (j % 2 ? 0.12 : j % 4 ? 0.53 : 1)
      ink.lineTo(r * cos((j * T) / 16), r * sin((j * T) / 16))
    }
    ink.fill()
    ink.restore()
  }
  const gold = ink.createLinearGradient(-240, -130, 240, 130)
  ;['#a97334', '#fff2be', '#c48b3e', '#ffe8a7', '#ae7037'].forEach((v, i) => gold.addColorStop(i / 4, v))
  function shape(points, color, alpha) {
    ink.save()
    ink.globalAlpha = alpha
    ink.fillStyle = color
    ink.strokeStyle = gold
    ink.lineWidth = 1.5
    ink.beginPath()
    for (const [a, b] of points) ink.lineTo(a, b)
    ink.closePath()
    ink.fill()
    ink.stroke()
    ink.restore()
  }
  const paper = ink.createLinearGradient(0, -145, 0, 145)
  paper.addColorStop(0, '#fff5d9')
  paper.addColorStop(1, '#d6b788')
  const elapsedNote = openedAt ? (reduced.matches ? 10 : (now - openedAt) / 1000) : 0
  const peel = ease(elapsedNote / 0.47),
    lift = ease((elapsedNote - 0.34) / 1.18),
    pull = ease((elapsedNote - 1.39) / 1.47)
  const lid = -143 + 192 * fold * cos(Math.PI * lift)
  const drop = lift * 70 + pull * 265
  ink.translate(0, drop + (ease((elapsedNote - 2.75) / 0.9) * h * 500) / size)
  const body = ease((u - 1.17) / 0.65)
  ink.save()
  ink.globalAlpha = body
  ink.shadowBlur = 35
  ink.shadowColor = '#01040c'
  ink.fillStyle = '#172740'
  ink.fillRect(-240, -143, 480, 286)
  ink.restore()
  ink.save()
  ink.strokeStyle = gold
  ink.lineWidth = 2
  ink.setLineDash([1532 * ease((u - 1) / 0.83), 1600])
  ink.strokeRect(-240, -143, 480, 286)
  ink.restore()
  if (lift > 0.5)
    shape(
      [
        [-240, -143],
        [0, lid],
        [240, -143],
      ],
      '#d4b47c',
      1,
    )
  if (lift > 0.5 && pull < 1) {
    ink.save()
    ink.translate(0, -113 - 290 * pull)
    ink.fillStyle = '#fff5df'
    ink.fillRect(-215, 0, 430, 233)
    ink.strokeStyle = '#be985b'
    ink.lineWidth = 1
    ink.strokeRect(-207, 8, 414, 217)
    ink.fillStyle = '#bc914e'
    ink.font = '22px Georgia'
    ink.textAlign = 'center'
    ink.fillText('✦', 0, 37)
    ink.restore()
  }
  for (const side of [-1, 1])
    shape(
      [
        [side * 240, -143],
        [side * 240, 143],
        [side * 240 * (1 - body), 20],
      ],
      '#e6cc9f',
      body,
    )
  shape(
    [
      [-240, 143],
      [0, 143 - 168 * body],
      [240, 143],
    ],
    paper,
    body,
  )
  if (lift < 0.5)
    shape(
      [
        [-240, -143],
        [0, lid],
        [240, -143],
      ],
      paper,
      fold,
    )
  ink.save()
  ink.globalAlpha = fold * (1 - ease(lift * 2))
  ink.strokeStyle = '#bc904e'
  ink.lineWidth = 1
  ink.beginPath()
  ink.moveTo(-218, -140)
  ink.lineTo(0, lid - 14)
  ink.lineTo(218, -140)
  ink.stroke()
  ink.restore()
  if (seal && peel < 1) {
    ink.save()
    ink.translate(0, 34 - 35 * peel)
    ink.rotate(-peel * 0.5)
    ink.scale(seal * (1 - peel), seal * (1 - peel))
    ink.shadowBlur = 12
    ink.shadowColor = '#55260088'
    ink.shadowOffsetY = 4
    ink.beginPath()
    for (let j = 0; j < 100; j++) {
      const a = (j * T) / 100,
        r = 36 + 1.1 * sin(a * 9) + 1.5 * cos(a * 5)
      ink.lineTo(r * cos(a), r * sin(a))
    }
    ink.closePath()
    ink.fillStyle = gold
    ink.fill()
    ink.shadowBlur = ink.shadowOffsetY = 0
    ink.beginPath()
    ink.arc(0, 0, 29, 0, T)
    ink.fillStyle = '#99612c'
    ink.fill()
    ink.strokeStyle = '#fff0b3'
    ink.stroke()
    const pts = Array.from({ length: 16 }, (_, i) => {
      const r = i % 2 ? 6 : i % 4 ? 14 : 23
      return [r * cos((i * T) / 16), r * sin((i * T) / 16)]
    })
    shape(pts, gold, 1)
    ink.restore()
  }
  ink.restore()
  if (u > 2.7) back.style.opacity = 1
  updateNote(u, elapsedNote, size, Y)
  requestAnimationFrame(drawLetter)
}

let openedAt = 0,
  written = 0,
  instant = false
const sealButton = document.createElement('button'),
  note = document.createElement('article'),
  skip = document.createElement('button')
letter.append(sealButton, note, skip)
sealButton.setAttribute('aria-label', '点击封蜡拆信')
sealButton.title = '点击封蜡拆信'
sealButton.style.cssText =
  'position:absolute;transform:translate(-50%,-50%);left:50%;padding:0;margin:0;border:0;background:transparent;border-radius:50%;aspect-ratio:1;box-shadow:0 0 20px #ffdb7377'
sealButton.animate([{ boxShadow: '0 0 4px #fff0ad33' }, { boxShadow: '0 0 24px 5px #ffdc8388' }], {
  duration: 1500,
  direction: 'alternate',
  iterations: Infinity,
})
skip.textContent = '显示全文'
skip.style.cssText = 'position:absolute;right:6%;bottom:3%;font-size:12px;padding:8px;color:#ffe7ab'
note.style.cssText =
  'position:absolute;left:50%;top:46%;box-sizing:border-box;width:min(90vw,106dvh,960px);height:min(79dvh,740px);background:linear-gradient(180deg,#fff9eb,#f8ebce 49.5%,#f0dfbf 50%,#fff3da 50.5%,#faefd6);color:#14294a;box-shadow:0 20px 60px #0008,inset 0 0 42px #94693924;padding:clamp(25px,5vmin,46px) clamp(26px,6vmin,58px);text-align:left;overflow:hidden;outline:1px solid #c39f63;outline-offset:-10px'
note.innerHTML =
  '<div style="text-align:center;color:#354568;letter-spacing:.13em;font:italic clamp(13px,3.8vw,20px) Georgia;margin-bottom:3%">✧　Merry Christmas　✧</div><section></section>'
const words = note.lastChild
words.style.cssText =
  'height:78%;overflow:auto;scrollbar-width:thin;white-space:pre-wrap;overflow-wrap:anywhere;font:clamp(17px,2.7vmin,23px)/1.95 STXingkai,STKaiti,KaiTi,FangSong,serif;letter-spacing:.05em'
note.style.backgroundImage =
  'linear-gradient(to bottom,rgba(248,244,231,.54),rgba(253,249,238,.84) 23%,rgba(247,245,234,.80) 63%,rgba(240,245,249,.05) 92%),url("' +
  noteSky.src +
  '")'
note.style.backgroundSize = 'cover'
note.style.backgroundPosition = '43% center'
note.style.boxShadow = '0 20px 60px #0008,inset 0 0 0 2px #e4c789,inset 0 0 38px #1a305745'
note.style.outlineColor = '#ffe6ac'
const symbols = Array.from(letterText.trim().matchAll(/.[\uFE0F]?/gsu), (m) => m[0])
const timings = []
let total = 0
for (const a of symbols) {
  timings.push(total)
  total += /[，。！？：\n]/.test(a) ? 0.35 : 0.14
}
function resetNote() {
  openedAt = 0
  written = 0
  instant = false
  words.replaceChildren()
  sealButton.hidden = note.hidden = skip.hidden = true
  back.style.bottom = '12%'
}
resetNote()
sealButton.onclick = () => {
  if (!openedAt) {
    openedAt = performance.now()
    sealButton.hidden = true
    back.style.bottom = '2%'
  }
}
skip.onclick = () => {
  instant = true
}
function updateNote(u, elapsed, size, Y) {
  sealButton.hidden = u < 2.8 || !!openedAt
  if (!openedAt) {
    sealButton.style.top = Y + (34 * size) / 500 + 'px'
    sealButton.style.width = Math.max(44, size * 0.15) + 'px'
    return
  }
  if (elapsed < 2.52) return
  note.hidden = false
  const f = ease((elapsed - 2.52) / 1.27)
  note.style.opacity = ease((elapsed - 2.52) / 0.34)
  const initial = (size * 0.86) / note.offsetWidth
  const height = (size * 0.466) / note.offsetHeight
  note.style.transform =
    'translate(-50%,-50%) translateY(' +
    (1 - f) * (h * 0.01 + size * 0.106) +
    'px) perspective(1000px) rotateX(' +
    (1 - f) * -9 +
    'deg) scale(' +
    (initial + (1 - initial) * f) +
    ',' +
    (height + (1 - height) * f) +
    ')'
  if (f < 1) return
  const all = instant || reduced.matches
  const stick = words.scrollHeight - words.scrollTop - words.clientHeight < 35
  while (written < symbols.length && (all || timings[written] < elapsed - 3.95)) {
    const a = symbols[written++],
      el = document.createElement('span')
    el.textContent = a
    if (a !== '\n' && !all) {
      el.style.display = 'inline-block'
      el.animate(
        [
          { clipPath: 'polygon(0 0,0 0,0 0,0 0)', opacity: 0.25 },
          { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', opacity: 1 },
        ],
        { duration: 270, easing: 'ease-out' },
      )
    }
    words.append(el)
    if (stick && !all) words.scrollTop = words.scrollHeight
  }
  skip.hidden = written === symbols.length
  if (instant) {
    words.scrollTop = 0
    instant = false
  }
}
