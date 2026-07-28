const express = require('express');
const router = express.Router();
const { searchTutors, getSearchFilters } = require('../controllers/searchController');

router.get('/', searchTutors);
router.get('/filters', getSearchFilters);

module.exports = router;
