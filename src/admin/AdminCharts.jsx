import { useState } from 'react'

function formatShortDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function buildSmoothPath(points) {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const curr = points[i]
    const next = points[i + 1]
    const cpX = (curr.x + next.x) / 2
    path += ` C ${cpX} ${curr.y}, ${cpX} ${next.y}, ${next.x} ${next.y}`
  }
  return path
}

export function SubmissionsChart({ series = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const width = 680
  const height = 240
  const pad = { top: 20, right: 20, bottom: 34, left: 38 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom

  const maxVal = Math.max(
    4,
    ...series.map((d) => Math.max(d.enquiries || 0, d.catalogueAccess || 0)),
  )
  const yMax = Math.ceil(maxVal / 4) * 4

  const stepX = series.length > 1 ? innerW / (series.length - 1) : 0
  const toY = (v) => pad.top + innerH - (v / yMax) * innerH

  const enqPts = series.map((d, i) => ({
    x: pad.left + (series.length > 1 ? i * stepX : innerW / 2),
    y: toY(d.enquiries || 0),
    value: d.enquiries || 0,
    date: d.date,
  }))
  const catPts = series.map((d, i) => ({
    x: pad.left + (series.length > 1 ? i * stepX : innerW / 2),
    y: toY(d.catalogueAccess || 0),
    value: d.catalogueAccess || 0,
    date: d.date,
  }))

  const enqLine = buildSmoothPath(enqPts)
  const catLine = buildSmoothPath(catPts)
  const baseY = pad.top + innerH
  const enqArea = enqPts.length
    ? `${enqLine} L ${enqPts[enqPts.length - 1].x} ${baseY} L ${enqPts[0].x} ${baseY} Z`
    : ''
  const catArea = catPts.length
    ? `${catLine} L ${catPts[catPts.length - 1].x} ${baseY} L ${catPts[0].x} ${baseY} Z`
    : ''

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMax * t))
  const labelInterval = Math.max(1, Math.ceil(series.length / 8))

  const hovered = hoveredIdx !== null ? series[hoveredIdx] : null
  const hoveredX = hoveredIdx !== null && enqPts[hoveredIdx] ? enqPts[hoveredIdx].x : 0

  return (
    <div className="admin-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="admin-chart__svg"
        role="img"
        aria-label="Submissions over time chart comparing enquiries and catalogue access requests"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="adminTealArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B5E63" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1B5E63" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="adminGoldArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A227" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = toY(tick)
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="#E3D2AE"
                strokeWidth="0.9"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
                opacity="0.7"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="admin-chart__axis-text"
              >
                {tick}
              </text>
            </g>
          )
        })}

        {enqArea && <path d={enqArea} fill="url(#adminTealArea)" />}
        {catArea && <path d={catArea} fill="url(#adminGoldArea)" />}
        {enqLine && (
          <path d={enqLine} fill="none" stroke="#1B5E63" strokeWidth="2.4" strokeLinecap="round" />
        )}
        {catLine && (
          <path d={catLine} fill="none" stroke="#C9A227" strokeWidth="2.4" strokeLinecap="round" />
        )}

        {hoveredIdx !== null && (
          <line
            x1={hoveredX}
            x2={hoveredX}
            y1={pad.top}
            y2={baseY}
            stroke="#8A6A0C"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.55"
          />
        )}

        {enqPts.map((pt, i) => {
          const showLabel =
            i === 0 || i === enqPts.length - 1 || i % labelInterval === 0
          return (
            <g key={pt.date}>
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  className="admin-chart__axis-text"
                >
                  {formatShortDate(pt.date)}
                </text>
              )}
              {(hoveredIdx === i || pt.value > 0) && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5 : 3.2}
                  fill="#1B5E63"
                  stroke="#FFFBF5"
                  strokeWidth="1.5"
                />
              )}
              {(hoveredIdx === i || catPts[i].value > 0) && (
                <circle
                  cx={catPts[i].x}
                  cy={catPts[i].y}
                  r={hoveredIdx === i ? 5 : 3.2}
                  fill="#C9A227"
                  stroke="#FFFBF5"
                  strokeWidth="1.5"
                />
              )}
              <rect
                x={pt.x - Math.max(stepX / 2, 12)}
                y={pad.top}
                width={Math.max(stepX, 24)}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(i)}
              />
            </g>
          )
        })}
      </svg>

      {hovered && (
        <div
          className="admin-chart__tooltip"
          style={{
            left: `${Math.min(Math.max((hoveredX / width) * 100, 14), 86)}%`,
          }}
        >
          <strong>{formatShortDate(hovered.date)}</strong>
          <span className="admin-chart__tooltip-row">
            <i className="admin-dot admin-dot--teal" /> Enquiries: {hovered.enquiries}
          </span>
          <span className="admin-chart__tooltip-row">
            <i className="admin-dot admin-dot--gold" /> Catalogue: {hovered.catalogueAccess}
          </span>
        </div>
      )}
    </div>
  )
}

export function StatusDonutChart({ distribution = {} }) {
  const counts = [
    { key: 'New', value: distribution.New || 0, color: '#D8B9EC' },
    { key: 'Contacted', value: distribution.Contacted || 0, color: '#C9A227' },
    { key: 'Resolved', value: distribution.Resolved || 0, color: '#1B5E63' },
  ]
  const total = counts.reduce((sum, item) => sum + item.value, 0)
  const radius = 58
  const circumference = 2 * Math.PI * radius
  let cumulative = 0

  return (
    <div className="admin-donut">
      <div className="admin-donut__visual">
        <svg
          viewBox="0 0 160 160"
          className="admin-donut__svg"
          role="img"
          aria-label={`Enquiry status distribution: ${total} total enquiries`}
        >
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#EFE4D4"
            strokeWidth="22"
          />
          {total > 0 &&
            counts.map((slice) => {
              if (slice.value <= 0) return null
              const segLen = (slice.value / total) * circumference
              const offset = -cumulative
              cumulative += segLen
              return (
                <circle
                  key={slice.key}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="22"
                  strokeDasharray={`${segLen} ${circumference}`}
                  strokeDashoffset={offset}
                  transform="rotate(-90 80 80)"
                />
              )
            })}
        </svg>
        <div className="admin-donut__center">
          <strong className="admin-donut__total">{total}</strong>
          <span className="admin-donut__label">
            {total === 1 ? 'Enquiry' : 'Enquiries'}
          </span>
        </div>
      </div>

      <ul className="admin-donut__legend">
        {counts.map((slice) => (
          <li key={slice.key} className="admin-donut__legend-item">
            <span
              className="admin-donut__swatch"
              style={{ backgroundColor: slice.color }}
              aria-hidden="true"
            />
            <span className="admin-donut__legend-text">
              {slice.key} <strong>({slice.value})</strong>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
