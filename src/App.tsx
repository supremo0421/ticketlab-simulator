import { useCallback, useEffect, useRef, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { ProgressRail } from './components/ProgressRail'
import { SettingsDrawer } from './components/SettingsDrawer'
import { PerformanceScreen } from './components/PerformanceScreen'
import { WaitingScreen } from './components/WaitingScreen'
import { QueueScreen } from './components/QueueScreen'
import { ScheduleScreen } from './components/ScheduleScreen'
import { ZoneSelectionScreen } from './components/ZoneSelectionScreen'
import { SeatsScreen } from './components/SeatsScreen'
import { CaptchaScreen } from './components/CaptchaScreen'
import { ResultScreen } from './components/ResultScreen'
import { RecordsScreen } from './components/RecordsScreen'
import { TrainingPopup, type TrainingPopupState } from './components/TrainingPopup'
import { WorkshopPracticeScreen } from './components/WorkshopPracticeScreen'
import { WorkshopPopup, type WorkshopPopupState } from './components/WorkshopPopup'
import { createPracticeSchedule, createSeats, difficultyProfiles, seatTakeoverWeights } from './data'
import { useClock } from './hooks/useClock'
import { clearRecords, clearWorkshopRecords, loadRecords, loadWorkshopRecords, saveRecord, saveWorkshopRecord } from './storage'
import { applyQueueSeatSellout, getFrontmostSeatCandidates, getRequiredTakeoverBurst, isCompetitiveDifficulty, isQueueFailure, isSeatUnavailable, showsCaptchaTimeoutPopup } from './trainingRules'
import type { AppView, CaptchaMetrics, CaptchaOptions, Difficulty, FlowStep, OpenMode, RecordView, Seat, SeatCategory, TrainingRecord, WorkshopRecord } from './types'
import { randomBetween, seatLabel } from './utils'
import { createWorkshopTarget, getWorkshopClickOffset, isWorkshopClickEarly } from './workshopRules'

const freshCaptchaMetrics = (): CaptchaMetrics => ({
  shownAt: null,
  firstKeyMs: null,
  inputCompleteMs: null,
  solvedMs: null,
  wrongCount: 0,
  refreshCount: 0,
  refreshDelayMs: 0,
  typedCharacters: 0,
  timedOut: false,
})

const takeoverCategories = (Object.entries(seatTakeoverWeights) as Array<[SeatCategory, number]>).flatMap(([category, weight]) => Array.from({ length: weight }, () => category))

export default function App() {
  const now = useClock()
  const [activeView, setActiveView] = useState<AppView>('training')
  const [activeRecordView, setActiveRecordView] = useState<RecordView>('ticketing')
  const [step, setStep] = useState<FlowStep>('performance')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('real')
  const [captchaOptions, setCaptchaOptions] = useState<CaptchaOptions>(() => ({ ...difficultyProfiles.real.captcha }))
  const [practiceSchedule] = useState(() => createPracticeSchedule())
  const [openMode, setOpenMode] = useState<OpenMode>('auto')
  const [openAt, setOpenAt] = useState(() => Date.now() + 5000)
  const [showId, setShowId] = useState('nswer')
  const [session, setSession] = useState('1')
  const [queuePosition, setQueuePosition] = useState(0)
  const [queueStart, setQueueStart] = useState(0)
  const [seats, setSeats] = useState<Seat[]>(() => createSeats())
  const [selectedZone, setSelectedZone] = useState<SeatCategory | null>(null)
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null)
  const [holdUntil, setHoldUntil] = useState<number | null>(null)
  const [captchaDeadline, setCaptchaDeadline] = useState(0)
  const [captchaStartedAt, setCaptchaStartedAt] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [reactionMs, setReactionMs] = useState<number | null>(null)
  const [seatSelectionMs, setSeatSelectionMs] = useState<number | null>(null)
  const [captchaMetrics, setCaptchaMetrics] = useState<CaptchaMetrics>(freshCaptchaMetrics)
  const [records, setRecords] = useState<TrainingRecord[]>(loadRecords)
  const [workshopRecords, setWorkshopRecords] = useState<WorkshopRecord[]>(loadWorkshopRecords)
  const [workshopTargetAt, setWorkshopTargetAt] = useState(createWorkshopTarget)
  const [workshopEarlyClicks, setWorkshopEarlyClicks] = useState(0)
  const [workshopPopup, setWorkshopPopup] = useState<WorkshopPopupState | null>(null)
  const [lastRecord, setLastRecord] = useState<TrainingRecord | null>(null)
  const [trainingPopup, setTrainingPopup] = useState<TrainingPopupState | null>(null)
  const seatStageStartedRef = useRef(0)
  const seatSelloutStartedRef = useRef(0)
  const runStartedRef = useRef(0)

  const handleDifficultyChange = useCallback((next: Difficulty) => {
    setDifficulty(next)
    setCaptchaOptions({ ...difficultyProfiles[next].captcha })
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [step, activeView])

  const resetTraining = useCallback(() => {
    setSettingsOpen(false)
    setStep('performance')
    setOpenAt(Date.now() + 5000)
    setSession('1')
    setQueuePosition(0)
    setQueueStart(0)
    setSeats(createSeats())
    setSelectedZone(null)
    setSelectedSeat(null)
    setHoldUntil(null)
    setCaptchaDeadline(0)
    setMistakes(0)
    setReactionMs(null)
    setSeatSelectionMs(null)
    setCaptchaMetrics(freshCaptchaMetrics())
    setLastRecord(null)
    setTrainingPopup(null)
    seatSelloutStartedRef.current = 0
    setActiveView('training')
  }, [])

  const startWorkshopPractice = useCallback(() => {
    setSettingsOpen(false)
    setWorkshopTargetAt(createWorkshopTarget())
    setWorkshopEarlyClicks(0)
    setWorkshopPopup(null)
    setActiveView('workshop')
  }, [])

  const changeView = (view: AppView) => {
    setSettingsOpen(false)
    if (view === 'workshop' && workshopTargetAt <= Date.now()) {
      setWorkshopTargetAt(createWorkshopTarget())
      setWorkshopEarlyClicks(0)
      setWorkshopPopup(null)
    }
    setActiveView(view)
  }

  const releaseSeat = useCallback(() => {
    setSelectedSeat(null)
    setHoldUntil(null)
    setCaptchaDeadline(0)
  }, [])

  const queueActive = step === 'queue' && queuePosition > 0 && trainingPopup?.type !== 'queue-failure'

  useEffect(() => {
    if (!queueActive) return
    const timer = window.setInterval(() => {
      setQueuePosition((position) => {
        const drop = Math.max(2, Math.floor(position * (0.06 + Math.random() * 0.06)))
        return Math.max(0, position - drop)
      })
    }, 110)
    return () => window.clearInterval(timer)
  }, [queueActive])

  useEffect(() => {
    if (step === 'queue' && queueStart > 0 && queuePosition === 0) {
      const timer = window.setTimeout(() => setStep('schedule'), 550)
      return () => window.clearTimeout(timer)
    }
  }, [step, queuePosition, queueStart])

  useEffect(() => {
    if (step !== 'zone' && step !== 'seats') return
    const profile = difficultyProfiles[difficulty]
    const competitive = isCompetitiveDifficulty(difficulty)
    const timer = window.setInterval(() => {
      if (!competitive && Math.random() > Math.min(0.92, profile.takeoverRate * 5)) return
      setSeats((current) => {
        const availableByCategory = new Map<SeatCategory, Seat[]>()
        current.forEach((seat) => {
          if (seat.status !== 'available') return
          const categorySeats = availableByCategory.get(seat.category) ?? []
          categorySeats.push(seat)
          availableByCategory.set(seat.category, categorySeats)
        })
        const availableCount = Array.from(availableByCategory.values()).reduce((total, categorySeats) => total + categorySeats.length, 0)
        if (!availableCount) return current
        const newlyTaken = new Set<string>()
        const elapsed = seatSelloutStartedRef.current ? Date.now() - seatSelloutStartedRef.current : 0
        const burst = competitive ? Math.max(profile.takeoverBurst, getRequiredTakeoverBurst(availableCount, elapsed, 360)) : profile.takeoverBurst
        for (let index = 0; index < burst; index += 1) {
          const availableCategories = takeoverCategories.filter((category) => (availableByCategory.get(category)?.length ?? 0) > 0)
          if (!availableCategories.length) break
          const category = availableCategories[Math.floor(Math.random() * availableCategories.length)]
          const candidates = availableByCategory.get(category)
          if (!candidates?.length) continue
          const frontmostCandidates = getFrontmostSeatCandidates(candidates)
          const candidate = frontmostCandidates[Math.floor(Math.random() * frontmostCandidates.length)]
          const candidateIndex = candidates.findIndex((seat) => seat.id === candidate.id)
          candidates.splice(candidateIndex, 1)
          newlyTaken.add(candidate.id)
        }
        return newlyTaken.size ? current.map((seat) => newlyTaken.has(seat.id) ? { ...seat, status: 'taken' } : seat) : current
      })
    }, 360)
    return () => window.clearInterval(timer)
  }, [step, difficulty])

  useEffect(() => {
    if (step !== 'zone' || !selectedZone) return
    const hasAvailableSeat = seats.some((seat) => seat.category === selectedZone && seat.status === 'available')
    if (!hasAvailableSeat) setSelectedZone(null)
  }, [seats, selectedZone, step])

  useEffect(() => {
    if (step !== 'seats' || !selectedSeat) return
    const seat = seats.find((item) => item.id === selectedSeat)
    if (!seat || !isSeatUnavailable(seat)) return
    setTrainingPopup({ type: 'seat-unavailable', seat: seatLabel(selectedSeat) })
    setSelectedSeat(null)
    setHoldUntil(null)
    setMistakes((value) => value + 1)
  }, [seats, selectedSeat, step])

  useEffect(() => {
    if (step !== 'seats' || !selectedSeat || !holdUntil || now < holdUntil) return
    releaseSeat()
    setCaptchaMetrics((metrics) => ({ ...metrics, timedOut: true }))
    setMistakes((value) => value + 1)
    setStep('seats')
    seatStageStartedRef.current = performance.now()
  }, [now, step, selectedSeat, holdUntil, releaseSeat])

  useEffect(() => {
    if (step !== 'captcha' || !captchaDeadline || now < captchaDeadline) return
    setCaptchaMetrics((metrics) => ({ ...metrics, timedOut: true }))
    setMistakes((value) => value + 1)
    setCaptchaDeadline(0)
    if (showsCaptchaTimeoutPopup(difficulty)) {
      setTrainingPopup({ type: 'captcha-timeout', timeLimit: captchaOptions.timeLimit })
      return
    }
    setStep('schedule')
  }, [now, step, captchaDeadline, difficulty, captchaOptions.timeLimit])

  const startWaiting = () => {
    setStep('waiting')
  }

  const book = () => {
    if (Date.now() < openAt) {
      if (openMode === 'refresh') setMistakes((value) => value + 1)
      return
    }
    setReactionMs(Date.now() - openAt)
    runStartedRef.current = performance.now()
    const [min, max] = difficultyProfiles[difficulty].queue
    const position = randomBetween(min, max)
    setQueueStart(position)
    setQueuePosition(position)
    setStep('queue')
    if (isQueueFailure(position)) {
      setTrainingPopup({ type: 'queue-failure', position })
    }
  }

  const confirmTrainingPopup = () => {
    if (trainingPopup?.type === 'queue-failure') {
      resetTraining()
      return
    }
    if (trainingPopup?.type === 'seat-unavailable') {
      setTrainingPopup(null)
      return
    }
    setTrainingPopup(null)
    setSelectedSeat(null)
    setHoldUntil(null)
    setStep('schedule')
  }

  const enterCaptcha = () => {
    if (!captchaOptions.enabled) {
      enterZone()
      return
    }
    setCaptchaStartedAt(performance.now())
    setCaptchaDeadline(Date.now() + captchaOptions.timeLimit * 1000)
    setStep('captcha')
  }

  const enterZone = () => {
    seatStageStartedRef.current = performance.now()
    seatSelloutStartedRef.current = Date.now()
    setSeats((current) => applyQueueSeatSellout(current, difficulty, queueStart))
    setSelectedZone(null)
    setCaptchaDeadline(0)
    setStep('zone')
  }

  const enterSeats = () => {
    if (!selectedZone) return
    setSelectedSeat(null)
    setHoldUntil(null)
    setStep('seats')
  }

  const returnToZones = () => {
    setSelectedSeat(null)
    setHoldUntil(null)
    setSelectedZone(null)
    setStep('zone')
  }

  const handleSeatClick = (seat: Seat) => {
    if (isSeatUnavailable(seat)) {
      setMistakes((value) => value + 1)
      setTrainingPopup({ type: 'seat-unavailable', seat: seatLabel(seat.id) })
      return
    }
    setSelectedSeat(seat.id)
    setHoldUntil(Date.now() + 60000)
  }

  const continueFromSeats = () => {
    if (!selectedSeat || !holdUntil) return
    setSeatSelectionMs(performance.now() - seatStageStartedRef.current)
    completeTraining(performance.now() - seatStageStartedRef.current)
  }

  const handleCaptchaWrong = () => {
    setMistakes((value) => value + 1)
    setCaptchaMetrics((metrics) => ({ ...metrics, wrongCount: metrics.wrongCount + 1 }))
    if (captchaOptions.releaseOnWrong || captchaOptions.wrongAction === 'seats') {
      setCaptchaDeadline(0)
      setStep('schedule')
    }
  }

  const handleCaptchaCorrect = (elapsed: number, characterCount: number) => {
    setCaptchaMetrics((metrics) => ({ ...metrics, solvedMs: elapsed, inputCompleteMs: elapsed, typedCharacters: characterCount }))
    enterZone()
  }

  const completeTraining = (finalSeatSelectionMs = seatSelectionMs) => {
    const typingDuration = captchaMetrics.solvedMs !== null && captchaMetrics.firstKeyMs !== null ? Math.max(1, captchaMetrics.solvedMs - captchaMetrics.firstKeyMs) : null
    const record: TrainingRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
      difficulty,
      success: true,
      reactionMs,
      queueStart,
      seatSelectionMs: finalSeatSelectionMs,
      mistakes,
      selectedSeat: seatLabel(selectedSeat),
      captchaEnabled: captchaOptions.enabled,
      captchaShownAt: captchaMetrics.shownAt,
      captchaFirstKeyMs: captchaMetrics.firstKeyMs,
      captchaInputCompleteMs: captchaMetrics.inputCompleteMs,
      captchaSolvedMs: captchaMetrics.solvedMs,
      captchaWrongCount: captchaMetrics.wrongCount,
      captchaRefreshCount: captchaMetrics.refreshCount,
      captchaRefreshDelayMs: captchaMetrics.refreshDelayMs,
      typingCpm: typingDuration ? (captchaMetrics.typedCharacters / typingDuration) * 60000 : null,
      timedOut: captchaMetrics.timedOut,
      totalDurationMs: runStartedRef.current ? performance.now() - runStartedRef.current : null,
      showId,
      selectedZone,
      eventDate: practiceSchedule.date,
      eventTime: practiceSchedule.time,
    }
    const saved = saveRecord(record)
    setRecords(saved)
    setLastRecord(record)
    setHoldUntil(null)
    setStep('result')
  }

  const clearAllRecords = () => {
    clearRecords()
    setRecords([])
  }

  const clearAllWorkshopRecords = () => {
    clearWorkshopRecords()
    setWorkshopRecords([])
  }

  const changeWorkshopTarget = (timestamp: number) => {
    setWorkshopTargetAt(timestamp)
    setWorkshopEarlyClicks(0)
    setWorkshopPopup(null)
  }

  const quickSetWorkshopTarget = (delayMs: number) => {
    changeWorkshopTarget(createWorkshopTarget(Date.now(), delayMs))
  }

  const applyForWorkshop = () => {
    const clickedAt = Date.now()
    const offsetMs = getWorkshopClickOffset(workshopTargetAt, clickedAt)
    if (isWorkshopClickEarly(workshopTargetAt, clickedAt)) {
      const nextEarlyClicks = workshopEarlyClicks + 1
      setWorkshopEarlyClicks(nextEarlyClicks)
      setWorkshopPopup({ type: 'early', targetAt: workshopTargetAt, remainingMs: Math.abs(offsetMs), earlyClicks: nextEarlyClicks })
      return
    }

    const record: WorkshopRecord = {
      id: `${clickedAt}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: clickedAt,
      targetAt: workshopTargetAt,
      clickedAt,
      offsetMs,
      earlyClicks: workshopEarlyClicks,
    }
    setWorkshopRecords(saveWorkshopRecord(record))
    setWorkshopPopup({ type: 'result', targetAt: workshopTargetAt, clickedAt, offsetMs, earlyClicks: workshopEarlyClicks })
  }

  const confirmWorkshopPopup = () => {
    if (workshopPopup?.type === 'early') {
      setWorkshopPopup(null)
      return
    }
    setWorkshopPopup(null)
    setWorkshopEarlyClicks(0)
    setWorkshopTargetAt(createWorkshopTarget())
  }

  const viewTicketingRecords = () => {
    setActiveRecordView('ticketing')
    setActiveView('records')
  }

  const viewWorkshopRecords = () => {
    setActiveRecordView('workshop')
    setActiveView('records')
  }

  const trainingContent = (() => {
    switch (step) {
      case 'performance':
        return <PerformanceScreen difficulty={difficulty} schedule={practiceSchedule} selectedShowId={showId} onDifficultyChange={handleDifficultyChange} onShowChange={setShowId} onStart={startWaiting} />
      case 'waiting':
        return <WaitingScreen now={now} openAt={openAt} difficulty={difficulty} schedule={practiceSchedule} openMode={openMode} showId={showId} onBook={book} onOpenSettings={() => setSettingsOpen(true)} />
      case 'queue':
        return <QueueScreen queuePosition={queuePosition} queueStart={queueStart} />
      case 'schedule':
        return <ScheduleScreen showId={showId} schedule={practiceSchedule} session={session} captchaEnabled={captchaOptions.enabled} onSessionChange={setSession} onContinue={enterCaptcha} />
      case 'zone':
        return <ZoneSelectionScreen showId={showId} schedule={practiceSchedule} seats={seats} selectedZone={selectedZone} onZoneChange={setSelectedZone} onContinue={enterSeats} />
      case 'seats':
        return selectedZone ? <SeatsScreen now={now} showId={showId} difficulty={difficulty} schedule={practiceSchedule} seats={seats} selectedZone={selectedZone} selectedSeat={selectedSeat} holdUntil={holdUntil} mistakes={mistakes} onSeatClick={handleSeatClick} onContinue={continueFromSeats} onRelease={releaseSeat} onBackToZones={returnToZones} /> : <ZoneSelectionScreen showId={showId} schedule={practiceSchedule} seats={seats} selectedZone={null} onZoneChange={setSelectedZone} onContinue={enterSeats} />
      case 'captcha':
        return <CaptchaScreen now={now} selectedSeat={selectedSeat} deadline={captchaDeadline} options={captchaOptions} captchaStartedAt={captchaStartedAt} wrongCount={captchaMetrics.wrongCount} refreshCount={captchaMetrics.refreshCount} firstKeyMs={captchaMetrics.firstKeyMs} onFirstKey={(elapsed) => setCaptchaMetrics((metrics) => ({ ...metrics, firstKeyMs: metrics.firstKeyMs ?? elapsed }))} onInputComplete={(elapsed, characterCount) => setCaptchaMetrics((metrics) => ({ ...metrics, inputCompleteMs: elapsed, typedCharacters: characterCount }))} onWrong={handleCaptchaWrong} onCorrect={handleCaptchaCorrect} onRefresh={(delay) => setCaptchaMetrics((metrics) => ({ ...metrics, refreshCount: metrics.refreshCount + 1, refreshDelayMs: metrics.refreshDelayMs + delay }))} onShown={(timestamp) => setCaptchaMetrics((metrics) => ({ ...metrics, shownAt: metrics.shownAt ?? timestamp }))} />
      case 'result':
        return lastRecord ? <ResultScreen record={lastRecord} previous={records.filter((record) => record.id !== lastRecord.id)} onRestart={resetTraining} onViewRecords={viewTicketingRecords} /> : null
    }
  })()

  return (
    <div className="app-shell">
      <AppHeader now={now} difficulty={difficulty} activeView={activeView} onHome={resetTraining} onViewChange={changeView} onOpenSettings={() => setSettingsOpen(true)} />
      {activeView === 'training' ? <ProgressRail current={step} /> : null}
      <div className="content-shell">
        {activeView === 'records' ? (
          <RecordsScreen records={records} workshopRecords={workshopRecords} activeRecordView={activeRecordView} onRecordViewChange={setActiveRecordView} onClearTicketing={clearAllRecords} onClearWorkshop={clearAllWorkshopRecords} onStartTicketing={resetTraining} onStartWorkshop={startWorkshopPractice} />
        ) : activeView === 'workshop' ? (
          <WorkshopPracticeScreen targetAt={workshopTargetAt} earlyClicks={workshopEarlyClicks} onTargetChange={changeWorkshopTarget} onQuickSet={quickSetWorkshopTarget} onApply={applyForWorkshop} onViewRecords={viewWorkshopRecords} />
        ) : trainingContent}
      </div>
      <SettingsDrawer open={settingsOpen} difficulty={difficulty} options={captchaOptions} openMode={openMode} openAt={openAt} onClose={() => setSettingsOpen(false)} onDifficultyChange={handleDifficultyChange} onOptionsChange={setCaptchaOptions} onOpenModeChange={setOpenMode} onOpenAtChange={setOpenAt} />
      {trainingPopup ? <TrainingPopup popup={trainingPopup} onConfirm={confirmTrainingPopup} /> : null}
      {workshopPopup ? <WorkshopPopup popup={workshopPopup} onConfirm={confirmWorkshopPopup} /> : null}
    </div>
  )
}
