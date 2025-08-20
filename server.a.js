const express = require('express');
const morgan = require('morgan');
const path = require('path');

const app = express();
app.use(morgan('dev'));

const publicDir = path.join(__dirname, 'a-public');
app.use(express.static(publicDir, { extensions: ['html'] }));

const PORT = 3050;
app.listen(PORT, () => {
  console.log(`Origin A static server running at http://localhost:${PORT}`);
  console.log(`Serving ${publicDir}`);
}); 