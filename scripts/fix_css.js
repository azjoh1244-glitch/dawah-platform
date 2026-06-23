const fs = require('fs');
let code = fs.readFileSync('src/app/globals.css', 'utf8');

const importStr = "@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800&display=swap');";
if (code.includes(importStr)) {
  code = code.replace(importStr, '');
  code = importStr + '\n' + code;
  fs.writeFileSync('src/app/globals.css', code);
  console.log('Fixed CSS import order');
} else {
  console.log('CSS import not found');
}
