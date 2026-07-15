import { RotateCcw, X } from 'lucide-react'
import { DifficultyPicker } from './DifficultyPicker'
import type { CaptchaOptions, Difficulty, OpenMode } from '../types'

interface Props {
  open: boolean
  difficulty: Difficulty
  options: CaptchaOptions
  openMode: OpenMode
  openAt: number
  onClose: () => void
  onDifficultyChange: (difficulty: Difficulty) => void
  onOptionsChange: (options: CaptchaOptions) => void
  onOpenModeChange: (mode: OpenMode) => void
  onOpenAtChange: (timestamp: number) => void
}

const toLocalInput = (timestamp: number) => {
  const date = new Date(timestamp - new Date().getTimezoneOffset() * 60000)
  return date.toISOString().slice(0, 19)
}

function RangeField({ label, value, min, max, step = 1, suffix, onChange }: { label: string; value: number; min: number; max: number; step?: number; suffix: string; onChange: (value: number) => void }) {
  return (
    <label className="range-field">
      <span>{label}<strong>{value}{suffix}</strong></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  )
}

export function SettingsDrawer({ open, difficulty, options, openMode, openAt, onClose, onDifficultyChange, onOptionsChange, onOpenModeChange, onOpenAtChange }: Props) {
  const update = <K extends keyof CaptchaOptions>(key: K, value: CaptchaOptions[K]) => onOptionsChange({ ...options, [key]: value })

  return (
    <>
      <button className={`drawer-backdrop ${open ? 'visible' : ''}`} aria-label="설정 닫기" type="button" onClick={onClose} tabIndex={open ? 0 : -1} />
      <aside className={`settings-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="drawer-head">
          <div><span>TRAINING CONTROL</span><h2>훈련 설정</h2></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="설정 닫기"><X /></button>
        </div>
        <div className="drawer-body">
          <section className="settings-section">
            <div className="section-title"><span>01</span><div><h3>오픈 시간</h3><p>로컬 서버 시간 기준으로 버튼이 활성화됩니다.</p></div></div>
            <label className="input-field"><span>공연 오픈 시각</span><input type="datetime-local" step="1" value={toLocalInput(openAt)} onChange={(event) => onOpenAtChange(new Date(event.target.value).getTime())} /></label>
            <div className="quick-times">
              {[5, 15, 30].map((seconds) => <button key={seconds} type="button" onClick={() => onOpenAtChange(Date.now() + seconds * 1000)}>+{seconds}초</button>)}
              <button type="button" onClick={() => onOpenAtChange(Date.now())}>지금 오픈</button>
            </div>
            <div className="segment-field open-mode-field">
              <span>오픈 훈련 방식</span>
              <div><button className={openMode === 'auto' ? 'active' : ''} type="button" onClick={() => onOpenModeChange('auto')}>자동 활성화</button><button className={openMode === 'refresh' ? 'active' : ''} type="button" onClick={() => onOpenModeChange('refresh')}>새로고침 확인</button></div>
            </div>
          </section>

          <section className="settings-section">
            <div className="section-title"><span>02</span><div><h3>난이도</h3><p>프리셋 변경 시 보안문자 옵션도 함께 바뀝니다.</p></div></div>
            <DifficultyPicker value={difficulty} onChange={onDifficultyChange} compact />
          </section>

          <section className="settings-section">
            <div className="section-title"><span>03</span><div><h3>보안문자</h3><p>외부 서비스 없이 이 시뮬레이터 안에서만 생성됩니다.</p></div></div>
            <label className="switch-row"><span><strong>보안문자 사용</strong><small>회차 확인 후 직접 입력</small></span><input type="checkbox" checked={options.enabled} onChange={(event) => update('enabled', event.target.checked)} /><i /></label>
            <div className={options.enabled ? '' : 'disabled-settings'}>
              <RangeField label="문자열 길이" value={options.length} min={4} max={6} suffix="자리" onChange={(value) => update('length', value)} />
              <RangeField label="영문 구성 비율" value={Math.round(options.letterRatio * 100)} min={20} max={80} step={5} suffix="%" onChange={(value) => update('letterRatio', value / 100)} />
              <RangeField label="노이즈 강도" value={options.noise} min={0} max={3} suffix=" / 3" onChange={(value) => update('noise', value as CaptchaOptions['noise'])} />
              <RangeField label="왜곡 강도" value={options.distortion} min={0} max={3} suffix=" / 3" onChange={(value) => update('distortion', value as CaptchaOptions['distortion'])} />
              <RangeField label="제한시간" value={options.timeLimit} min={5} max={60} step={5} suffix="초" onChange={(value) => update('timeLimit', value)} />
              <RangeField label="표시 지연" value={options.displayDelay} min={0} max={1500} step={50} suffix="ms" onChange={(value) => update('displayDelay', value)} />
              <label className="switch-row"><span><strong>대소문자 구분</strong><small>기본값은 구분하지 않음</small></span><input type="checkbox" checked={options.caseSensitive} onChange={(event) => update('caseSensitive', event.target.checked)} /><i /></label>
              <label className="switch-row"><span><strong>오답 시 단계 초기화</strong><small>틀리면 회차 확인부터 다시 시작</small></span><input type="checkbox" checked={options.releaseOnWrong} onChange={(event) => update('releaseOnWrong', event.target.checked)} /><i /></label>
              <div className="segment-field">
                <span>오답 처리 방식</span>
                <div><button className={options.wrongAction === 'captcha' ? 'active' : ''} type="button" onClick={() => update('wrongAction', 'captcha')}>보안문자 갱신</button><button className={options.wrongAction === 'seats' ? 'active' : ''} type="button" onClick={() => update('wrongAction', 'seats')}>회차부터 다시</button></div>
              </div>
            </div>
          </section>
          <div className="privacy-note"><RotateCcw size={17} /><p><strong>훈련용 로컬 시뮬레이터</strong>실제 예매 사이트, 외부 CAPTCHA, OCR 또는 자동 입력과 연결되지 않습니다.</p></div>
        </div>
      </aside>
    </>
  )
}
