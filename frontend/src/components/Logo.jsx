export default function Logo({
  size = 24,
  variant = 'default',
  thick = false,
  animateSatellite = false,
  className = '',
}) {
  const isWhite = variant === 'white';
  const coreColor = isWhite ? '#F5F5F2' : '#3B14D9';
  const ringColor = isWhite ? '#FFFFFF' : '#6D4AF0';
  const satelliteColor = isWhite ? '#E9D5FF' : '#B9A6FF';
  const strokeWidth = thick ? 5.5 : 3.2;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="11" fill={coreColor} />
      <g transform="rotate(-25 32 32)">
        <ellipse
          cx="32"
          cy="32"
          rx="25"
          ry="10.5"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeOpacity={isWhite ? 0.9 : 1}
        />
        <g className={animateSatellite ? 'orbit-satellite-spin' : ''}>
          <circle cx="53" cy="24" r="4.2" fill={satelliteColor} />
        </g>
      </g>
    </svg>
  );
}
