import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { CaptchaOptions } from '../types'
import { generateCaptchaCode, verifyCaptchaValue } from '../captchaEngine'

export interface CaptchaHandle {
  regenerate: () => void
  verify: (value: string) => boolean
  speak: () => void
}

interface Props {
  options: CaptchaOptions
  nonce: number
  onRendered: () => void
}

function drawCaptcha(canvas: HTMLCanvasElement, code: string, options: CaptchaOptions) {
  const ratio = window.devicePixelRatio || 1
  const width = 720
  const height = 154
  canvas.width = width * ratio
  canvas.height = height * ratio
  const context = canvas.getContext('2d')
  if (!context) return
  context.scale(ratio, ratio)
  context.clearRect(0, 0, width, height)
  context.fillStyle = '#f5f7fa'
  context.fillRect(0, 0, width, height)

  if (options.noise >= 2) {
    context.strokeStyle = 'rgba(61, 75, 95, 0.08)'
    context.lineWidth = 1
    for (let x = -height; x < width; x += 22) {
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x + height, height)
      context.stroke()
    }
  }

  const dots = options.noise * 145
  for (let i = 0; i < dots; i += 1) {
    const alpha = 0.08 + Math.random() * 0.24
    context.fillStyle = `rgba(17, 24, 39, ${alpha})`
    const size = 0.6 + Math.random() * (options.noise + 0.6)
    context.beginPath()
    context.arc(Math.random() * width, Math.random() * height, size, 0, Math.PI * 2)
    context.fill()
  }

  const slot = width / (code.length + 1)
  code.split('').forEach((character, index) => {
    const strength = options.distortion
    const x = slot * (index + 1) + (Math.random() - 0.5) * strength * 11
    const y = height / 2 + (Math.random() - 0.5) * strength * 13
    const rotation = (Math.random() - 0.5) * strength * 0.19
    const fontSize = 64 + (Math.random() - 0.5) * strength * 9
    context.save()
    context.translate(x, y)
    context.rotate(rotation)
    if (strength >= 3) context.transform(1, (Math.random() - 0.5) * 0.18, (Math.random() - 0.5) * 0.12, 1, 0, 0)
    context.font = `800 ${fontSize}px ui-monospace, SFMono-Regular, Consolas, monospace`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillStyle = index % 3 === 0 ? '#ff5b5f' : '#111827'
    context.fillText(character, 0, 1)
    if (strength > 1) {
      context.strokeStyle = 'rgba(17, 24, 39, 0.3)'
      context.lineWidth = 0.8
      context.strokeText(character, Math.random() * 2, Math.random() * 2)
    }
    context.restore()
  })

  const lineCount = options.noise === 0 ? 0 : options.noise + 1
  for (let i = 0; i < lineCount; i += 1) {
    context.beginPath()
    context.moveTo(-10, 24 + Math.random() * (height - 48))
    context.bezierCurveTo(width * 0.28, Math.random() * height, width * 0.62, Math.random() * height, width + 10, 24 + Math.random() * (height - 48))
    context.strokeStyle = i % 2 ? 'rgba(255,91,95,.5)' : 'rgba(17,24,39,.38)'
    context.lineWidth = 1 + options.noise * 0.45
    context.stroke()
  }
}

export const CaptchaCanvas = forwardRef<CaptchaHandle, Props>(function CaptchaCanvas({ options, nonce, onRendered }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const answerRef = useRef('')

  const render = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    answerRef.current = generateCaptchaCode(options)
    drawCaptcha(canvas, answerRef.current, options)
    onRendered()
  }

  useImperativeHandle(ref, () => ({
    regenerate: render,
    verify: (value) => verifyCaptchaValue(answerRef.current, value, options.caseSensitive),
    speak: () => {
      if (!('speechSynthesis' in window)) return
      window.speechSynthesis.cancel()
      const message = new SpeechSynthesisUtterance(answerRef.current.split('').join(' '))
      message.lang = 'en-US'
      message.rate = 0.72
      window.speechSynthesis.speak(message)
    },
  }))

  useEffect(() => {
    render()
    // The code is intentionally generated and retained only inside this component's ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce, options.length, options.letterRatio, options.noise, options.distortion])

  return <canvas ref={canvasRef} className="captcha-canvas" role="img" aria-label="훈련용 보안문자 이미지" />
})
