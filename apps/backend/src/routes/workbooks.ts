import { Router } from 'express';
import { mongoose } from '../connection';

const router = Router();

router.get('/', async (req, res) => {
  try {
    console.log('🔍 Fetching workbooks from MongoDB...');
    
    // Ensure connection is established
    if (!mongoose.connection.db) {
      throw new Error('Database connection not established');
    }

    // Get the database instance
    const db = mongoose.connection.db;
    
    // Fetch all workbooks directly from the workbooks collection
    const workbooksCollection = db.collection('workbooks');
    const workbooks = await workbooksCollection.find({}).toArray();
    
    console.log(`✅ Fetched ${workbooks.length} workbooks`);

    // Transform the results to match our interface
    const transformedWorkbooks = workbooks.map(wb => {
      let idToUse;
      
      if (wb.workbookId) {
        idToUse = wb.workbookId;
      } else if (wb._id && typeof wb._id === 'object' && wb._id.constructor?.name === 'ObjectId') {
        idToUse = wb._id.toString();
      } else {
        idToUse = wb._id?.toString() || 'unknown';
      }
      
      return {
        id: idToUse,
        name: wb.name || `Workbook ${idToUse.slice(-6)}`,
        tenantId: wb.tenantId,
        tenantName: `Tenant_${wb.tenantId?.slice(-4) || 'unknown'}`,
        createdAt: wb.createdAt,
        updatedAt: wb.updatedAt
      };
    });

    res.json({
      success: true,
      workbooks: transformedWorkbooks
    });

  } catch (error) {
    console.error('❌ Get workbooks error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch workbooks',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    console.log(`🔍 Fetching workbook ${req.params.id}...`);
    
    if (!mongoose.connection.db) {
      throw new Error('Database connection not established');
    }

    const db = mongoose.connection.db;
    const workbooksCollection = db.collection('workbooks');
    
    // Try to find by workbookId first, then by _id
    let workbook = await workbooksCollection.findOne({ workbookId: req.params.id });
    
    if (!workbook) {
      // Try finding by ObjectId if it's a valid ObjectId
      try {
        if (mongoose.Types.ObjectId.isValid(req.params.id)) {
          workbook = await workbooksCollection.findOne({ _id: new mongoose.Types.ObjectId(req.params.id) });
        }
      } catch (idError) {
        console.log('Not a valid ObjectId, skipping _id search');
      }
    }
    
    if (!workbook) {
      return res.status(404).json({ 
        success: false,
        error: 'Workbook not found' 
      });
    }

    res.json({
      success: true,
      workbook: workbook
    });

  } catch (error) {
    console.error('❌ Get workbook error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch workbook',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

module.exports = router;