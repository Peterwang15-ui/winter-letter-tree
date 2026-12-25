// 本地绘制八张示例明信片，不依赖网络和外部图片。
function postcard(n) {
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 450
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 450)
  sky.addColorStop(0, ['#121d48', '#3b244f', '#062f45', '#342041'][n % 4])
  sky.addColorStop(1, ['#70c2ff', '#faa995', '#4ed9cc', '#d4bcff'][n % 4])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 800, 450)
  function dot(x, y, r, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < 170; i++)
    dot((i * 197 + n * 71) % 800, (i * i * 71 + n * 11) % 320, 1 + (i % 3) * 0.6, '#fff8dc')
  ctx.shadowColor = '#ffefc4'
  ctx.shadowBlur = 40
  dot(165 + ((n * 149) % 475), 110 + (n % 3) * 25, 46, '#fff5d5')
  ctx.shadowBlur = 0
  for (let j = 0; j < 3; j++) {
    ctx.fillStyle = ['#97b6db', '#355575', '#11233c'][j]
    ctx.beginPath()
    ctx.moveTo(0, 450)
    for (let x = 0; x <= 800; x += 10)
      ctx.lineTo(x, 295 + j * 48 + Math.sin(x * 0.012 + j + n) * 36 + Math.cos(x * 0.033 + n) * 11)
    ctx.lineTo(800, 450)
    ctx.fill()
  }
  for (let i = 0; i < 16; i++) {
    const x = (i * 173 + n * 41) % 810,
      y = 390 + 30 * Math.sin(i * 8),
      h = 45 + (i % 4) * 22
    ctx.fillStyle = '#102540'
    for (let j = 0; j < 3; j++) {
      ctx.beginPath()
      ctx.moveTo(x, y - h + j * h * 0.23)
      ctx.lineTo(x - h * 0.28, y - h * 0.45 + j * h * 0.23)
      ctx.lineTo(x + h * 0.28, y - h * 0.45 + j * h * 0.23)
      ctx.fill()
    }
  }
  return canvas.toDataURL()
}
const photos = gift.photos.length ? gift.photos : Array.from({ length: 8 }, (_, n) => postcard(n))
const letterText = gift.letter
document.querySelector('header h1').textContent = gift.title
document.querySelector('header span').textContent = gift.greeting
if (gift.music) document.getElementById('music').src = gift.music
else document.getElementById('sound').hidden = true
