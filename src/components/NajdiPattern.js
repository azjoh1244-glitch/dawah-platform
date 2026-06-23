import React from 'react';

/**
 * NajdiPattern — نقوش نجدية (مثلثات المصابيح والشرفات)
 * مصممة كخلفية متكررة (Pattern) شفافة ولطيفة لا تشتت الانتباه
 */
export default function NajdiPattern({
  className = '',
  fillColor = 'currentColor',
  opacity = 0.08, // شفافية منخفضة جداً افتراضياً
}) {
  return (
    <svg
      className={`absolute inset-0 pointer-events-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
    >
      <defs>
        <pattern
          id="najdi-triangles-bg"
          x="0"
          y="0"
          width="200"
          height="200"
          patternUnits="userSpaceOnUse"
        >
          <g fill={fillColor} opacity={opacity}>
            {/* المجموعة الأولى (يمين أعلى) */}
            <polygon points="150,30 156,42 144,42" />
            <polygon points="138,50 144,62 132,62" />
            <polygon points="162,50 168,62 156,62" />
            
            {/* المجموعة الثانية (يسار وسط - أصغر) */}
            <polygon points="40,100 44,108 36,108" />
            <polygon points="32,114 36,122 28,122" />
            <polygon points="48,114 52,122 44,122" />

            {/* المجموعة الثالثة (وسط أسفل) */}
            <polygon points="90,160 97,174 83,174" />
            <polygon points="75,185 82,199 68,199" />
            <polygon points="105,185 112,199 98,199" />
          </g>
        </pattern>
      </defs>
      <rect x="0" y="0" width="100%" height="100%" fill="url(#najdi-triangles-bg)" />
    </svg>
  );
}
