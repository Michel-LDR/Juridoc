const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

const { extractMarkers, generateDocument } = require('../services/docService');
const { saveClient } = require('../controllers/clientController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `template_${Date.now()}.docx`);
  }
});

const upload = multer({ storage });

// Rota 1: recebe o template e devolve os marcadores encontrados
router.post('/upload', upload.single('template'), (req, res) => {
  try {
    const markers = extractMarkers(req.file.path);
    res.json({ 
      success: true,
      templatePath: req.file.path,
      markers 
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Rota 2: recebe os dados preenchidos e gera o documento
router.post('/generate', async (req, res) => {
  try {
    const { templatePath, data, camposParaSalvar } = req.body;
    const outputPath = path.join(__dirname, '../../outputs', `documento_${Date.now()}.docx`);

    generateDocument(templatePath, data, outputPath);

    if (camposParaSalvar && camposParaSalvar.length > 0) {
      const dadosParaSalvar = {};
      camposParaSalvar.forEach(campo => {
        if (data[campo]) dadosParaSalvar[campo] = data[campo];
      });
      await saveClient(dadosParaSalvar);
    }

    res.download(outputPath);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
