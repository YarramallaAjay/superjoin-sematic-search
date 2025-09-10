import { Router } from 'express';
import { EnhancedSearch } from '../enhanced-search';

const router = Router();

// Initialize enhanced search instance
let enhancedSearch: EnhancedSearch | null = null;

const initializeSearch = async () => {
  if (!enhancedSearch) {
    enhancedSearch = new EnhancedSearch();
    await enhancedSearch.connect();
  }
  return enhancedSearch;
};

router.post('/semantic', async (req, res) => {
  try {
    const { query, tenantId, workbookId, topK = 500 } = req.body;
    
    if (!query || !tenantId || !workbookId) {
      return res.status(400).json({ 
        error: 'Missing required fields: query, tenantId, workbookId' 
      });
    }

    console.log(`🔍 Processing search query: "${query}"`);
    console.log(`📚 Workbook: ${workbookId}, Tenant: ${tenantId}`);

    // Initialize and use enhanced search
    const search = await initializeSearch();
    
    const results = await search.semanticSearch({
      tenantId,
      workbookId,
      query,
      topK
    });

    console.log(`✅ Search completed: ${results.structuredData.length} results found`);
    
    res.json({
      success: true,
      query: results.query,
      enhancedQuery: results.enhancedQuery,
      structuredData: results.structuredData,
      fullDataForTable: results.fullDataForTable,
      llmResponse: results.llmResponse,
      generatedTable: results.generatedTable,
      searchMetadata: results.searchMetadata
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error during search',
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Health check for search service
router.get('/health', async (req, res) => {
  try {
    const search = await initializeSearch();
    const dbInfo = await search.exploreDatabase();
    
    res.json({
      status: 'OK',
      message: 'Search service is running',
      database: {
        totalDocs: dbInfo.totalDocs,
        hasData: dbInfo.hasData
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Search service error',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

module.exports = router;