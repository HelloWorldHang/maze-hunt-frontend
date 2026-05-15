import './CountdownOverlay.css'

interface Props {
  count: number
}

export default function CountdownOverlay({ count }: Props) {
  if (count <= 0) {
    return (
      <div className="countdown-overlay">
        <div className="countdown-status">SYSTEM ARMED</div>
        <div className="countdown-number go" key={`go-${count}`}>
          GO!
        </div>
      </div>
    )
  }

  return (
    <div className="countdown-overlay">
      <div className="countdown-status">SYNCING COMBAT FEED</div>
      <div className="countdown-number" key={count}>
        {count}
      </div>
      <p className="countdown-hint">准备战斗</p>
    </div>
  )
}
