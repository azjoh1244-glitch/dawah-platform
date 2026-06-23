const fs = require('fs');

const cssPath = 'src/app/globals.css';
let css = fs.readFileSync(cssPath, 'utf8');

const newCSS = `
/* React Quill Custom Fonts */
@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&display=swap');

.ql-font-cairo {
  font-family: var(--font-cairo), 'Cairo', sans-serif !important;
}
.ql-font-tajawal {
  font-family: 'Tajawal', sans-serif !important;
}
.ql-font-arial {
  font-family: Arial, sans-serif !important;
}

/* Default font (No class) */
.ql-editor {
  font-family: var(--font-cairo), system-ui, sans-serif;
}

/* Toolbar font picker styling */
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="cairo"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="cairo"]::before {
  content: 'Cairo (كايرو)';
  font-family: 'Cairo', sans-serif;
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="tajawal"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="tajawal"]::before {
  content: 'Tajawal (تجوّل)';
  font-family: 'Tajawal', sans-serif;
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="arial"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="arial"]::before {
  content: 'Arial (أريال)';
  font-family: Arial, sans-serif;
}

/* Default label */
.ql-snow .ql-picker.ql-font .ql-picker-label::before,
.ql-snow .ql-picker.ql-font .ql-picker-item::before {
  content: 'الافتراضي';
}
`;

if (!css.includes('.ql-font-cairo')) {
  fs.appendFileSync(cssPath, '\n' + newCSS);
}
console.log('Done appended CSS');
