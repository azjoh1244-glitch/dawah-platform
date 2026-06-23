"use client";

import React from 'react';

/**
 * NajdiBuilding — أيقونة المبنى التراثي النجدي (حي الطريف – الدرعية)
 * مرسوم بتقنية SVG Line-Art بنفس خط التصميم الرئيسي للموقع
 */
export default function NajdiBuilding({
  className = '',
  strokeColor = 'currentColor',
}) {
  return (
    <svg
      viewBox="0 0 800 320"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="مبنى تراثي نجدي - الدرعية"
      preserveAspectRatio="xMidYMax meet"
    >
      <g stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        
        {/* Base Line */}
        <line x1="30" y1="285" x2="770" y2="285" strokeWidth="2" />

        {/* Far Left Step */}
        <path d="M 60 285 L 60 238 Q 63 234 70 234 L 140 234 Q 145 234 150 230 L 150 220 Q 155 215 165 215 L 210 215" />
        
        {/* Middle Left Building */}
        <path d="M 200 285 L 200 170 Q 202 165 210 165 L 240 165 Q 248 165 250 170 L 250 200" />
        
        {/* Main Central Complex */}
        <path d="M 235 285 L 235 190 Q 238 184 245 184 L 270 184 L 270 130 Q 272 125 278 125 L 285 105 Q 315 135 340 145 Q 360 155 375 130 Q 390 100 410 100 L 415 100 L 415 75 Q 420 70 425 75 L 425 100 L 455 100 Q 480 120 500 130 L 500 170" />

        {/* The Wedge Tower */}
        <path d="M 510 170 L 520 65 Q 522 62 525 62 L 545 62 Q 548 62 550 65 L 560 170" />
        
        {/* Right Background Blocks */}
        <path d="M 550 160 Q 570 135 590 135 L 600 135 Q 620 135 625 155 L 625 175 Q 640 165 660 165 L 720 165 Q 730 165 730 175 L 730 285" />
        
        {/* Foreground Organic Blobs */}
        
        {/* Center Door Blob */}
        <path d="M 315 285 L 315 195 Q 320 188 330 188 L 415 188 Q 425 188 430 195 L 430 285" />

        {/* Right Middle Blob */}
        <path d="M 405 285 L 405 195 Q 415 185 435 185 L 445 185 Q 460 180 465 160 Q 470 185 495 195 L 510 195 L 510 285" />

        {/* Huge Right Blob (Front of Tower) */}
        <path d="M 480 285 L 480 230 Q 490 160 535 155 Q 585 150 605 215 Q 615 250 610 285" />

        {/* Details - Doors and Windows */}
        {/* Small square windows left */}
        <rect x="75" y="245" width="4" height="6" rx="1" />
        <rect x="85" y="245" width="4" height="6" rx="1" />
        <rect x="95" y="245" width="4" height="6" rx="1" />
        
        <rect x="160" y="230" width="3" height="8" rx="1" />
        <rect x="170" y="230" width="3" height="8" rx="1" />
        
        {/* Middle Left Door */}
        <path d="M 215 285 L 215 260 Q 225 255 235 260 L 235 285" />

        {/* Triangles on main complex */}
        {[280, 290, 300, 310, 320, 330, 340, 350, 360, 370].map(x => (
          <path key={`tri-${x}`} d={`M ${x} 155 L ${x+2} 150 L ${x+4} 155 Z`} fill="none" strokeWidth="2" strokeLinejoin="miter" />
        ))}

        {/* Small square windows middle */}
        <rect x="290" y="165" width="4" height="8" rx="1" />
        <rect x="310" y="165" width="4" height="8" rx="1" />
        <rect x="330" y="165" width="4" height="8" rx="1" />
        
        {/* Center Door */}
        <path d="M 360 285 L 360 230 Q 375 220 390 230 L 390 285" />

        {/* Right Blob Door */}
        <path d="M 545 285 L 545 235 Q 555 225 565 235 L 565 285" />

        {/* Small windows right */}
        <rect x="680" y="195" width="4" height="8" rx="1" />
        <rect x="695" y="195" width="4" height="8" rx="1" />
        <rect x="710" y="195" width="4" height="8" rx="1" />

        {/* Tower Triangles */}
        <path d="M 530 85 L 533 75 L 536 85 Z" fill="none" strokeWidth="2" strokeLinejoin="miter" />
        <path d="M 537 100 L 540 90 L 543 100 Z" fill="none" strokeWidth="2" strokeLinejoin="miter" />
        <path d="M 527 110 L 530 100 L 533 110 Z" fill="none" strokeWidth="2" strokeLinejoin="miter" />
        <path d="M 525 130 L 528 120 L 531 130 Z" fill="none" strokeWidth="2" strokeLinejoin="miter" />
        <path d="M 540 125 L 543 115 L 546 125 Z" fill="none" strokeWidth="2" strokeLinejoin="miter" />

        {/* Vertical Slits */}
        <line x1="335" y1="115" x2="335" y2="135" />
        <line x1="350" y1="120" x2="350" y2="140" />
        <line x1="365" y1="125" x2="365" y2="145" />

        <line x1="385" y1="120" x2="385" y2="140" />
        <line x1="400" y1="115" x2="400" y2="135" />
        <line x1="415" y1="115" x2="415" y2="135" />
      </g>
    </svg>
  );
}
