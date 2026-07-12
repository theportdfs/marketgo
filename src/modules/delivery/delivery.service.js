function calculateCoverage(address) {
  return {
    address,
    covered: true,
    provider: 'own'
  };
}

module.exports = {
  calculateCoverage
};
