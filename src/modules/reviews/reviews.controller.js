const reviewsService = require('./reviews.service');

async function listReviews(req, res, next) {
  try {
    const reviews = await reviewsService.listReviews(req.query);
    res.json(reviews);
  } catch (error) {
    next(error);
  }
}

async function getReview(req, res, next) {
  try {
    const review = await reviewsService.getReview(req.params.id);
    if (!review) {
      const error = new Error('Review no encontrada');
      error.status = 404;
      throw error;
    }

    res.json(review);
  } catch (error) {
    next(error);
  }
}

async function createReview(req, res, next) {
  try {
    const review = await reviewsService.createReview(req.body);
    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
}

async function updateReview(req, res, next) {
  try {
    const review = await reviewsService.updateReview(req.params.id, req.body);
    res.json(review);
  } catch (error) {
    next(error);
  }
}

async function removeReview(req, res, next) {
  try {
    const result = await reviewsService.removeReview(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listReviews,
  getReview,
  createReview,
  updateReview,
  removeReview
};