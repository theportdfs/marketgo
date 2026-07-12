const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const {
  listReviews,
  getReview,
  createReview,
  updateReview,
  removeReview
} = require('./reviews.controller');

const router = Router();

router.get('/', listReviews);
router.get('/:id', getReview);
router.post('/', verifyToken, createReview);
router.patch('/:id', verifyToken, updateReview);
router.delete('/:id', verifyToken, removeReview);

module.exports = router;