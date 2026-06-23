const fs = require('fs');
let code = fs.readFileSync('src/app/discover/page.js', 'utf8');

// 1. Add framer-motion import
if (!code.includes('framer-motion')) {
  code = code.replace(
    "import { Globe, ChevronDown, MessageCircle, Plus, Minus } from 'lucide-react';",
    "import { Globe, ChevronDown, MessageCircle, Plus, Minus } from 'lucide-react';\nimport { motion } from 'framer-motion';"
  );
}

// 2. SVG Line Separators rewrite
const newSeparators = `// Minimalist Continuous Line-Art Separators with Framer Motion
const LineSeparator1 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-16 h-32" viewBox="0 0 40 120" fill="none">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M20,0 L20,50 C20,70 10,85 20,95 C30,105 30,115 20,120" stroke="url(#grad1)" strokeWidth="2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator2 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-32 h-16" viewBox="0 0 120 40" fill="none">
      <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M0,20 Q30,5 60,20 T120,20" stroke="url(#grad2)" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator3 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-20 h-28" viewBox="0 0 60 100" fill="none">
      <defs>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M30,0 C30,35 10,50 30,65 C50,80 30,100 30,100" stroke="url(#grad3)" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator4 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-28 h-16" viewBox="0 0 100 40" fill="none">
      <defs>
        <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d="M0,25 C25,5 40,5 50,20 C60,35 75,35 100,15" stroke="url(#grad4)" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);

const LineSeparator5 = () => (
  <div className="w-full flex justify-center py-6 sm:py-8">
    <svg className="w-8 h-24" viewBox="0 0 20 80" fill="none">
      <defs>
        <linearGradient id="grad5" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#065f46" stopOpacity="0" />
          <stop offset="50%" stopColor="#065f46" stopOpacity="1" />
          <stop offset="100%" stopColor="#065f46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.line x1="10" y1="0" x2="10" y2="80" stroke="url(#grad5)" strokeWidth="1.5" strokeDasharray="3,3" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-20% 0px" }} transition={{ duration: 1.5, ease: "easeInOut" }} />
    </svg>
  </div>
);`;

code = code.replace(/\/\/ Minimalist Continuous Line-Art Separators[\s\S]*?export default function DiscoverPage/m, newSeparators + '\n\nexport default function DiscoverPage');

// 3. Color Contrast & Font Weight
code = code.replace(/text-nature-green/g, 'text-emerald-800');
code = code.replace(/bg-nature-green/g, 'bg-emerald-800');
// Make section numbers and subheaders semibold instead of light
code = code.replace(/text-emerald-800 font-light tracking-widest/g, 'text-emerald-800 font-semibold tracking-widest');

// 4. Interactivity (FAQ Accordion animation)
code = code.replace(
  /{isOpen \? <Minus className="h-4 w-4" \/> : <Plus className="h-4 w-4" \/>}/g,
  "<Plus className={`h-5 w-5 transition-transform duration-300 ${isOpen ? 'rotate-45 text-dark-clay' : ''}`} />"
);

// 5. Spacing
// Change section padding from 'py-16 sm:py-24' to 'pt-8 pb-4 sm:pt-16 sm:pb-8'
code = code.replace(/py-16 sm:py-24/g, 'pt-8 pb-4 sm:pt-16 sm:pb-8');

fs.writeFileSync('src/app/discover/page.js', code);
console.log('Discover page updated');
