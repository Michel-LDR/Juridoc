const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const fs = require('fs');
const path = require('path');

function extractMarkers(templatePath) {
  const content = fs.readFileSync(templatePath, 'binary');
  const zip = new PizZip(content);
  const doc = new Docxtemplater(zip, { delimiters: { start: '{{', end: '}}' } });
  
  const text = doc.getFullText();
  const markers = [...text.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]);
  
  return [...new Set(markers)];
}

function generateDocument(templatePath, data, outputPath) {
  const content = fs.readFileSync(templatePath, 'binary');
  const zip = new PizZip(content);
  const doc = new Docxtemplater(zip, { delimiters: { start: '{{', end: '}}' } });

  doc.render(data);

  const buffer = doc.getZip().generate({ type: 'nodebuffer' });
  fs.writeFileSync(outputPath, buffer);

  return outputPath;
}

module.exports = { extractMarkers, generateDocument };