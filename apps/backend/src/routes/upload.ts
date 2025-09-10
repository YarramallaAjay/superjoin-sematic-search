import { Router } from 'express';
import multer from 'multer';
import { parseAnd_upload_cells, EnhancedParsedCell } from '../parse';
import { storeCellsEnhanced } from '../store';
import mongoose from 'mongoose';

const router = Router();

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.xlsx', '.xls', '.csv'];
    const fileExtension = file.originalname.substring(file.originalname.lastIndexOf('.')).toLowerCase();
    
    if (allowedTypes.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only Excel (.xlsx, .xls) and CSV files are allowed.'));
    }
  }
});

// Handle both /file and / routes for backward compatibility
router.post('/', upload.single('file'), async (req, res) => {
  await handleFileUpload(req, res);
});

router.post('/file', upload.single('file'), async (req, res) => {
  await handleFileUpload(req, res);
});

async function handleFileUpload(req: any, res: any) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const file = req.file;
    const timestamp = req.body.timestamp || Date.now().toString();

    console.log(`🚀 Starting Excel processing for ${file.originalname}...`);

    // Generate tenant and workbook IDs
    const tenantId = `tenant_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const workbookId = `workbook_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    // Connect to MongoDB
    const mongoUrl = process.env.MONGO_DB_URL || 'mongodb+srv://ajay_db_owner:Mongo_SpaaS@cluster0.eedbshd.mongodb.net/SpaaS';
    
    if (mongoose.connection.readyState === 0) {
      console.log('🔌 Connecting to MongoDB...');
      await mongoose.connect(mongoUrl);
      console.log('✅ Connected to MongoDB');
    }

    // Create tenant and workbook records
    try {
      if (!mongoose.connection.db) {
        throw new Error('Database connection not established');
      }

      await mongoose.connection.db.collection('tenants').insertOne({
        _id: new mongoose.Types.ObjectId(),
        tenantId: tenantId,
        name: `Tenant_${tenantId.slice(-6)}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        workbooks: [workbookId]
      });

      await mongoose.connection.db.collection('workbooks').insertOne({
        _id: new mongoose.Types.ObjectId(),
        workbookId: workbookId,
        tenantId: tenantId,
        name: file.originalname.replace(/\.[^/.]+$/, ""), // Remove file extension
        contentHash: Buffer.from(file.originalname + timestamp).toString('base64'),
        sheets: [],
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      console.log('✅ Created tenant and workbook records');
    } catch (dbError) {
      console.error('Database creation error:', dbError);
      // Continue with processing even if DB creation fails
    }

    // Parse and create embeddings
    console.log('🔄 Starting Excel parsing...');
    
    const parsedCells = await parseAnd_upload_cells(
      tenantId,
      workbookId,
      file.buffer,
      async (cell: EnhancedParsedCell, cellId: string) => {
        // Callback for each parsed cell (can be used for progress tracking)
      },
      async (sheetName: string, rowCount: number, colCount: number, cellCount: number) => {
        // Callback for each parsed sheet
        
        // Create sheet record
        try {
          if (!mongoose.connection.db) {
            throw new Error('Database connection not established');
          }

          await mongoose.connection.db.collection('sheets').insertOne({
            _id: new mongoose.Types.ObjectId(),
            workbookId: workbookId,
            name: sheetName,
            rowCount: rowCount,
            colCount: colCount,
            cellCount: cellCount,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        } catch (sheetError) {
          console.error('Sheet creation error:', sheetError);
        }
      }
    );

    if (parsedCells.length === 0) {
      throw new Error('No cells were parsed from the Excel file. Please check the file format.');
    }

    // Store cells in database
    const storageResult = await storeCellsEnhanced(parsedCells);
    
    if (!storageResult.success) {
      throw new Error(`Database storage failed: ${storageResult.errorCount} cells could not be stored`);
    }

    const processingResult = {
      success: true,
      message: 'File processed successfully! Data parsed, embeddings generated, and stored in database.',
      fileName: file.originalname,
      originalName: file.originalname,
      size: file.size,
      timestamp: timestamp,
      status: 'completed',
      tenantId: tenantId,
      workbookId: workbookId,
      cellCount: parsedCells.length,
      storageResult: storageResult,
      embeddingResult: storageResult
    };

    console.log(`🎉 Processing complete for ${file.originalname}:`, processingResult);
    res.json(processingResult);

  } catch (error) {
    console.error('Upload processing error:', error);
    
    res.status(500).json({
      success: false,
      message: 'File upload failed. Please try again.',
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

module.exports = router;
