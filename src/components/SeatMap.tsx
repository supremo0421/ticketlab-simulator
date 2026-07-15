import { memo } from 'react'
import { seatSections } from '../data'
import type { Seat, SeatCategory } from '../types'

interface Props {
  seats: Seat[]
  category: SeatCategory
  selectedSeat: string | null
  onSeatClick: (seat: Seat) => void
}

export const SeatMap = memo(function SeatMap({ seats, category, selectedSeat, onSeatClick }: Props) {
  const blockOrder = seatSections.find((section) => section.id === category)?.zones ?? []
  return (
    <div className="venue-map">
      <div className="stage"><span>STAGE</span></div>
      <div className="seat-blocks">
        {blockOrder.map((zone) => {
          const zoneSeats = seats.filter((seat) => seat.zone === zone)
          return (
            <div className="seat-zone" key={zone}>
              <span className="zone-label">{zone} ZONE</span>
              {zoneSeats.map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  className={`seat ${seat.status} ${selectedSeat === seat.id ? 'selected' : ''}`}
                  aria-label={`${zone}구역 ${seat.row}열 ${seat.number}번 ${selectedSeat === seat.id ? '선택됨' : seat.status === 'available' ? '선택 가능' : '선택 불가'}`}
                  onClick={() => onSeatClick(seat)}
                >
                  <span />
                </button>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
})
