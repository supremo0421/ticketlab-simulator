import { ArrowRight, Headphones, Info, Keyboard, RefreshCw, ShieldCheck, TimerReset } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CaptchaHandle } from './CaptchaCanvas'
import { CaptchaCanvas } from './CaptchaCanvas'
import type { CaptchaOptions } from '../types'
import { formatDuration, seatLabel } from '../utils'
import { normalizeCaptchaValue } from '../captchaEngine'

interface Props {
  now: number
  selectedSeat: string | null
  deadline: number
  options: CaptchaOptions
  captchaStartedAt: number
  wrongCount: number
  refreshCount: number
  firstKeyMs: number | null
  onFirstKey: (elapsed: number) => void
  onInputComplete: (elapsed: number, characterCount: number) => void
  onWrong: () => void
  onCorrect: (elapsed: number, characterCount: number) => void
  onRefresh: (delay: number) => void
  onShown: (timestamp: number) => void
}

export function CaptchaScreen({ now, selectedSeat, deadline, options, captchaStartedAt, wrongCount, refreshCount, firstKeyMs, onFirstKey, onInputComplete, onWrong, onCorrect, onRefresh, onShown }: Props) {
  const captchaRef = useRef<CaptchaHandle>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [input, setInput] = useState('')
  const [nonce, setNonce] = useState(0)
  const [rendered, setRendered] = useState(false)
  const [inputVisible, setInputVisible] = useState(options.displayDelay === 0)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const remaining = Math.max(0, deadline - now)

  useEffect(() => {
    setRendered(false)
    setInputVisible(options.displayDelay === 0)
    const delay = options.displayDelay
    if (!delay) return
    const timer = window.setTimeout(() => setInputVisible(true), delay)
    return () => window.clearTimeout(timer)
  }, [options.displayDelay])

  useLayoutEffect(() => {
    if (!inputVisible || !rendered) return
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })
    const fallback = window.setTimeout(() => {
      if (document.activeElement !== inputRef.current) inputRef.current?.focus({ preventScroll: true })
    }, 80)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
    }
  }, [inputVisible, rendered])

  const refresh = async (preserveError = false) => {
    if (refreshing) return
    setRefreshing(true)
    if (!preserveError) setError('')
    setInput('')
    const started = performance.now()
    const delay = options.distortion >= 2 ? 200 + Math.floor(Math.random() * 601) : 0
    if (delay) await new Promise<void>((resolve) => window.setTimeout(resolve, delay))
    setNonce((value) => value + 1)
    setRefreshing(false)
    onRefresh(Math.round(performance.now() - started))
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  const submit = () => {
    const currentValue = inputRef.current?.value ?? input
    const normalized = normalizeCaptchaValue(currentValue, options.caseSensitive)
    if (!normalized) {
      setError('보안문자를 입력해 주세요.')
      inputRef.current?.focus()
      return
    }
    const elapsed = performance.now() - captchaStartedAt
    onInputComplete(elapsed, normalized.length)
    if (captchaRef.current?.verify(normalized)) {
      setError('')
      onCorrect(elapsed, normalized.length)
      return
    }
    setError('문자가 일치하지 않습니다. 새 이미지로 다시 시도하세요.')
    setInput('')
    onWrong()
    if (!options.releaseOnWrong && options.wrongAction === 'captcha') void refresh(true)
  }

  const handleInput = (value: string) => {
    const normalized = value.normalize('NFKC')
    const nextValue = options.caseSensitive ? normalized : normalized.toUpperCase()
    if (!firstKeyMs && nextValue.length > 0) onFirstKey(performance.now() - captchaStartedAt)
    setInput(nextValue.slice(0, options.length + 2))
    setError('')
  }

  return (
    <main className="screen captcha-screen">
      <div className="captcha-layout">
        <section className="captcha-main">
          <div className="captcha-heading"><span className="section-index">SECURITY TYPING</span><h1>보안문자를 입력하세요.</h1><p>이미지에 표시된 문자를 키보드로 직접 입력하세요.</p></div>
          <div className="hold-banner"><span><ShieldCheck /> {selectedSeat ? seatLabel(selectedSeat) : '좌석 선택 진입 확인'}</span><i /><strong><TimerReset /> 보안 입력 제한시간</strong></div>
          <div className="captcha-countdown"><span>남은 시간</span><strong>{formatDuration(remaining, true)}</strong></div>
          <div className={`captcha-image-wrap ${refreshing || !rendered ? 'loading' : ''}`}>
            <CaptchaCanvas ref={captchaRef} options={options} nonce={nonce} onRendered={() => { setRendered(true); onShown(Date.now()) }} />
            <div className="captcha-loader"><RefreshCw /></div>
            <button className="refresh-button" type="button" onClick={() => void refresh(false)} disabled={refreshing}><RefreshCw /> <span>새로고침</span></button>
          </div>
          {inputVisible ? (
            <div className="captcha-form">
              <div className={`captcha-input-wrap ${error ? 'error' : ''}`}><Keyboard /><input ref={inputRef} value={input} onChange={(event) => handleInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); submit() } }} autoFocus autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={options.length + 2} style={{ textTransform: options.caseSensitive ? 'none' : 'uppercase' }} placeholder={`보안문자 ${options.length}자리`} aria-label="보안문자 입력" /><span>{input.length}/{options.length}</span></div>
              <button className="primary-button captcha-submit" type="button" onClick={submit}>확인 <kbd>Enter</kbd><ArrowRight /></button>
            </div>
          ) : <div className="input-delay"><i /><span>입력창 준비 중</span><small>{options.displayDelay}ms 지연 훈련</small></div>}
          <div className={`captcha-error ${error ? 'visible' : ''}`} role="alert">{error || '입력 오류 안내 영역'}</div>
          <div className="captcha-actions"><button className="secondary-button audio-button" type="button" onClick={() => captchaRef.current?.speak()}><Headphones /> 음성으로 듣기</button><span><Info /> 훈련용 보안문자 · 외부 서비스와 연결되지 않습니다.</span></div>
          <div className="captcha-timeline"><span className="done"><i />회차 확인<small>완료</small></span><span className="active"><i />보안문자 시작<small>입력 중</small></span><span><i />구역 선택<small>다음 단계</small></span><span><i />좌석 선택<small>60초 확보</small></span></div>
        </section>
        <aside className="captcha-stats">
          <div><span>오답</span><strong>{wrongCount}<small>회</small></strong></div>
          <div><span>새로고침</span><strong>{refreshCount}<small>회</small></strong></div>
          <div><span>첫 입력</span><strong className="small">{firstKeyMs === null ? '대기 중' : `${(firstKeyMs / 1000).toFixed(2)}초`}</strong></div>
          <div className="input-guide"><strong><Keyboard /> 입력 안내</strong><ul><li>앞뒤 공백은 자동 제거</li><li>{options.caseSensitive ? '영문 대소문자 구분' : '영문 대소문자 구분 없음'}</li><li>숫자 0, 알파벳 O 제외</li><li>Enter 키로 바로 확인</li></ul></div>
        </aside>
      </div>
    </main>
  )
}
