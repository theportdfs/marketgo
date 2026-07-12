const reviewsRepository = require('./reviews.repository');

async function listReviews(filters) {
  return reviewsRepository.list(filters);
}

async function getReview(id) {
  return reviewsRepository.getById(id);
}

async function createReview(payload) {
  if (!payload || !payload.userId || !payload.rating) {
    throw new Error('userId y rating son requeridos');
  }

  if (payload.rating < 1 || payload.rating > 5) {
    throw new Error('rating debe estar entre 1 y 5');
  }

  return reviewsRepository.create(payload);
}

async function updateReview(id, payload) {
  return reviewsRepository.update(id, payload);
}

async function removeReview(id) {
  return reviewsRepository.remove(id);
}

module.exports = {
  listReviews,
  getReview,
  createReview,
  updateReview,
  removeReview
};