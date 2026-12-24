export default function Rating({ value = 0 }) {
  const full = Math.floor(value)
  const hasHalf = value - full >= 0.5
  const stars = []

  for (let i = 0; i < 5; i += 1) {
    if (i < full) stars.push('bi-star-fill')
    else if (i === full && hasHalf) stars.push('bi-star-half')
    else stars.push('bi-star')
  }

  return (
    <span className="rating-stars" aria-label={`Rating ${value} out of 5`}>
      {stars.map((icon, index) => (
        <i key={`${icon}-${index}`} className={`bi ${icon}`} />
      ))}
    </span>
  )
}
