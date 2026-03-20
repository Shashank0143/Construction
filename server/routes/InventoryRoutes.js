const router = require('express').Router();
const { InventoryController } = require('../controller');
const { authenticate, validateObjectId } = require('../middleware');

// Get inventory items
router.get('/', authenticate, InventoryController.getInventoryItems);

// Add inventory item
router.post('/', authenticate, InventoryController.addInventoryItem);

// Bulk import inventory items from CSV
router.post('/bulk-import', authenticate, InventoryController.bulkImportItems);

// Get low stock items
router.get('/low-stock', authenticate, InventoryController.getLowStockItems);

// Issue item
router.post('/issue', authenticate, InventoryController.issueInventoryItem);

// Bulk issue items
router.post('/bulk-issue', authenticate, InventoryController.bulkIssueItems);

// Get issued items
router.get('/issues', authenticate, InventoryController.getIssuedItems);

// Update issue
router.put('/issues/:issueId', authenticate, validateObjectId('issueId'), InventoryController.updateIssue);

// Delete issue
router.delete('/issues/:issueId', authenticate, validateObjectId('issueId'), InventoryController.deleteIssue);

// Get issue history
router.get('/issue-history', authenticate, InventoryController.getIssueHistory);

// Return item
router.post('/return', authenticate, InventoryController.returnInventoryItem);

// Bulk return items
router.post('/bulk-return', authenticate, InventoryController.bulkReturnItems);

// Update return
router.put('/returns/:returnId', authenticate, validateObjectId('returnId'), InventoryController.updateReturn);

// Delete return
router.delete('/returns/:returnId', authenticate, validateObjectId('returnId'), InventoryController.deleteReturn);

// Subcontractor stock
router.post('/subcontractor', authenticate, InventoryController.subcontractorDeposit);
router.post('/subcontractor/bulk', authenticate, InventoryController.bulkSubcontractorDeposit);
router.get('/subcontractor', authenticate, InventoryController.getSubcontractorStock);

// Update/delete inventory item
router.put('/:itemId', authenticate, validateObjectId('itemId'), InventoryController.updateInventoryItem);
router.delete('/:itemId', authenticate, validateObjectId('itemId'), InventoryController.deleteInventoryItem);

module.exports = router;