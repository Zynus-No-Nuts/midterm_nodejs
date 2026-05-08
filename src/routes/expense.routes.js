const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expense.controller');

router.get('/', expenseController.getCalendar);
router.get('/expenses/create', expenseController.getCreate);
router.post('/expenses', expenseController.postCreate);
router.get('/expenses/:id/edit', expenseController.getEdit);
router.put('/expenses/:id', expenseController.putEdit);
router.delete('/expenses/:id', expenseController.deleteExpense);

module.exports = router;
