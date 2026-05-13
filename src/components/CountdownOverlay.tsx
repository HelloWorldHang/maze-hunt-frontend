import { useEffect, useState } from 'react'
import './CountdownOverlay.css'

interface Props {
  count: number
}

export default function CountdownOverlay({ count }: Props) {
  const [display, setDisplay] = useState(count)
  const [animKey, setAnimKey] = useState(0)

  useEffect(() => {
    if (count !== display) {
      setDisplay(count)
      setAnimKey(prev => prev + 1)
    }
  }, [count, display])

  if (count <= 0) {
    return (
      <div className="countdown-overlay">
        <div className="countdown-number go" key={`go-${animKey}`}>
          GO!
        </div>
      </div>
    )
  }

  return (
    <div className="countdown-overlay">
      <div className="countdown-number" key={animKey}>
        {display}
      </div>
      <p className="countdown-hint">准备战斗...</p>
    </div>
  )
}
