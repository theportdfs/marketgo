async function testWebhook() {
  try {
    console.log('--- Probando GET /api/webhooks/whatsapp (Validación) ---');
    const getRes = await fetch('http://localhost:3000/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=mi_token_secreto_123&hub.challenge=CHALLENGE_ACCEPTED');
    const getText = await getRes.text();
    console.log('GET Response:', getText);
    
    console.log('\n--- Probando POST /api/webhooks/whatsapp (Mensaje Entrante) ---');
    
    const payload = {
      object: 'whatsapp_business_account',
      entry: [{
        id: '123456789',
        changes: [{
          value: {
            messaging_product: 'whatsapp',
            metadata: {
              display_phone_number: '1234567890',
              phone_number_id: '0987654321'
            },
            messages: [{
              from: '1234567890',
              id: 'wamid.HBgLM...',
              timestamp: '1610496455',
              type: 'interactive',
              interactive: {
                type: 'button_reply',
                button_reply: {
                  id: 'confirm_order_1', 
                  title: 'Confirmar Pedido'
                }
              }
            }]
          },
          field: 'messages'
        }]
      }]
    };

    const postRes = await fetch('http://localhost:3000/api/webhooks/whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const postText = await postRes.text();
    console.log('POST Response Status:', postRes.status);
    console.log('POST Response Body:', postText);
    console.log('Nota: El backend procesa esto de forma asíncrona, verifica los logs del backend para ver si se actualizó la orden.');
    
  } catch (err) {
    console.error('Error durante la prueba:', err.message);
  }
}

testWebhook();
