class DeliveryStrategy {
  calculate() {
    throw new Error('Method not implemented');
  }
}

class OwnDeliveryStrategy extends DeliveryStrategy {
  calculate(address) {
    return {
      address,
      provider: 'own'
    };
  }
}

class ThirdPartyDeliveryStrategy extends DeliveryStrategy {
  calculate(address) {
    return {
      address,
      provider: 'third-party'
    };
  }
}

module.exports = {
  DeliveryStrategy,
  OwnDeliveryStrategy,
  ThirdPartyDeliveryStrategy
};
