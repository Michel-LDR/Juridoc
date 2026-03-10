const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const fs = require('fs');

// Remove os prefixos especiais das chaves dos dados
function stripPrefixes(data) {
  const clean = {}
  for (const key in data) {
    const cleanKey = key.replace(/^[$~§!%]/, '')
    clean[cleanKey] = data[key]
  }
  return clean
}

// Desfragmenta os marcadores {{}} que o Word quebra no XML
function defragmentXml(xml) {
  // Une fragmentos do tipo </w:t>...<w:t>  que ficam dentro de um marcador
  let result = xml

  // Junta tudo que estiver entre {{ e }} mesmo que fragmentado pelo Word
  result = result.replace(
    /\{\{([\s\S]*?)\}\}/g,
    (match) => {
      // Remove tags XML internas do marcador
      return match.replace(/<[^>]+>/g, '')
    }
  )

  return result
}

function extractMarkers(templatePath) {
  const content = fs.readFileSync(templatePath, 'binary');
  const zip = new PizZip(content);

  // Desfragmenta o XML antes de processar
  const docXml = zip.files['word/document.xml'].asText()
  const cleanXml = defragmentXml(docXml)
  zip.file('word/document.xml', cleanXml)

  const doc = new Docxtemplater(zip, {
    delimiters: { start: '{{', end: '}}' },
    paragraphLoop: true,
    linebreaks: true,
  });

  const fullText = doc.getFullText();
  const markers = [...fullText.matchAll(/\{\{([$~§!%]?\w+)\}\}/g)].map(m => m[1]);

  return [...new Set(markers)];
}

function generateDocument(templatePath, data, outputPath) {
  const content = fs.readFileSync(templatePath, 'binary');
  const zip = new PizZip(content);

  // Desfragmenta o XML antes de processar
  const docXml = zip.files['word/document.xml'].asText()
  const cleanXml = defragmentXml(docXml)
  zip.file('word/document.xml', cleanXml)

  const cleanData = stripPrefixes(data);

  // Remove prefixos dos marcadores no XML também
  const finalXml = zip.files['word/document.xml'].asText()
  const prefixedXml = finalXml.replace(/\{\{[$~§!%](\w+)\}\}/g, '{{$1}}')
  zip.file('word/document.xml', prefixedXml)

  const doc = new Docxtemplater(zip, {
  delimiters: { start: '{{', end: '}}' },
  paragraphLoop: true,
  linebreaks: true,
  });

  doc.render(cleanData);

  const buffer = doc.getZip().generate({ type: 'nodebuffer' });
  fs.writeFileSync(outputPath, buffer);

  return outputPath;
}

module.exports = { extractMarkers, generateDocument };