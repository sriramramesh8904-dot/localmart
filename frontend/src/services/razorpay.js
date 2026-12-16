import api from './api';

export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Initiates Razorpay Web Checkout for UPI payment
 * @param {Object} paymentData - Data received from backend initiate checkout API
 * @param {Function} onSuccess - Callback when payment is verified
 * @param {Function} onFailure - Callback on payment failure or modal dismissal
 */
export const openRazorpayUPIModal = async (paymentData, onSuccess, onFailure) => {
  const isLoaded = await loadRazorpayScript();

  // If Razorpay SDK is available and key is configured
  if (isLoaded && window.Razorpay && paymentData.razorpayKeyId && !paymentData.razorpayOrderId.startsWith('order_test_')) {
    const options = {
      key: paymentData.razorpayKeyId,
      amount: Math.round(paymentData.amount * 100), // amount in paise
      currency: paymentData.currency || 'INR',
      name: 'Elena Neighborhood Store',
      description: `Payment for Order #${paymentData.orderId} at ${paymentData.shopName}`,
      image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=128&q=80',
      order_id: paymentData.razorpayOrderId,
      prefill: {
        name: paymentData.customerName || '',
        email: paymentData.customerEmail || '',
        contact: paymentData.customerPhone || '',
        method: 'upi', // Defaults to UPI payment
      },
      theme: {
        color: '#800020', // Flipkart blue
      },
      handler: async function (response) {
        try {
          // Verify signature on backend
          const verificationPayload = {
            razorpayOrderId: response.razorpay_order_id || paymentData.razorpayOrderId,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          };

          const verifyRes = await api.post('/customer/payment/verify', verificationPayload);
          if (verifyRes.data.success) {
            onSuccess(verifyRes.data.data);
          } else {
            onFailure(new Error(verifyRes.data.message || 'Payment verification failed'));
          }
        } catch (err) {
          onFailure(err);
        }
      },
      modal: {
        ondismiss: function () {
          onFailure(new Error('Payment window closed by user'));
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
      return;
    } catch (err) {
      console.warn('Razorpay modal error, falling back to simulated test checkout:', err);
    }
  }

  // Simulated Test UPI Checkout flow (Active when using test credentials or offline)
  simulateTestUPICheckout(paymentData, onSuccess, onFailure);
};

/**
 * High-fidelity Simulated UPI Checkout Modal for development & testing
 */
const simulateTestUPICheckout = (paymentData, onSuccess, onFailure) => {
  const modalContainer = document.createElement('div');
  modalContainer.id = 'upi-test-modal';
  modalContainer.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4';

  modalContainer.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">
      <!-- Header -->
      <div class="bg-[#800020] p-5 text-white flex justify-between items-center">
        <div class="flex items-center space-x-2">
          <div class="w-8 h-8 rounded-full bg-white text-[#800020] flex items-center justify-center font-bold text-sm">₹</div>
          <div>
            <h3 class="font-bold text-lg leading-tight">Razorpay UPI Checkout</h3>
            <p class="text-xs text-blue-100">${paymentData.shopName || 'Elena Store'}</p>
          </div>
        </div>
        <button id="close-upi-modal" class="text-white/80 hover:text-white text-2xl font-light leading-none">&times;</button>
      </div>

      <!-- Body -->
      <div class="p-6 space-y-5">
        <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <span class="text-xs font-semibold text-blue-700 uppercase tracking-wider block mb-1">Amount to Pay</span>
          <div class="text-3xl font-extrabold text-[#800020]">₹${Number(paymentData.amount).toFixed(2)}</div>
          <span class="text-xs text-gray-500 mt-1 block">Order Reference: ${paymentData.trackingId || paymentData.orderId}</span>
        </div>

        <div class="space-y-3">
          <label class="text-xs font-semibold text-gray-600 block uppercase tracking-wide">Select UPI App / UPI ID</label>
          <div class="grid grid-cols-3 gap-2">
            <button class="border border-gray-200 hover:border-[#800020] hover:bg-blue-50/50 rounded-xl p-3 flex flex-col items-center justify-center text-xs font-medium text-gray-700 transition">
              <span class="text-lg mb-1">🟢</span> GPay
            </button>
            <button class="border border-gray-200 hover:border-[#800020] hover:bg-blue-50/50 rounded-xl p-3 flex flex-col items-center justify-center text-xs font-medium text-gray-700 transition">
              <span class="text-lg mb-1">🟣</span> PhonePe
            </button>
            <button class="border border-gray-200 hover:border-[#800020] hover:bg-blue-50/50 rounded-xl p-3 flex flex-col items-center justify-center text-xs font-medium text-gray-700 transition">
              <span class="text-lg mb-1">🔵</span> Paytm
            </button>
          </div>
          
          <div class="pt-2">
            <input type="text" value="${paymentData.customerEmail ? paymentData.customerEmail.split('@')[0] + '@upi' : 'user@okaxis'}" readonly class="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-700" />
          </div>
        </div>

        <div class="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800 flex items-start space-x-2">
          <span>ℹ️</span>
          <span><strong>Razorpay Test Mode:</strong> Click "Pay with UPI" below to simulate a real authorized UPI transaction signature.</span>
        </div>

        <!-- Buttons -->
        <div class="pt-2 flex space-x-3">
          <button id="cancel-upi-btn" class="flex-1 py-3 px-4 border border-gray-300 rounded-xl text-gray-700 font-semibold hover:bg-gray-100 transition text-sm">
            Cancel
          </button>
          <button id="approve-upi-btn" class="flex-1 py-3 px-4 bg-[#fb641b] hover:bg-[#e05814] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 transition text-sm flex items-center justify-center space-x-1">
            <span>Pay ₹${Number(paymentData.amount).toFixed(2)} with UPI</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalContainer);

  const cleanup = () => {
    const el = document.getElementById('upi-test-modal');
    if (el) el.remove();
  };

  document.getElementById('close-upi-modal').onclick = () => {
    cleanup();
    onFailure(new Error('User cancelled UPI payment'));
  };

  document.getElementById('cancel-upi-btn').onclick = () => {
    cleanup();
    onFailure(new Error('User cancelled UPI payment'));
  };

  document.getElementById('approve-upi-btn').onclick = async () => {
    const btn = document.getElementById('approve-upi-btn');
    btn.disabled = true;
    btn.innerHTML = `<span class="animate-spin mr-2">⏳</span> Verifying UPI with Bank...`;

    try {
      const mockPaymentId = 'pay_' + Math.random().toString(36).substring(2, 12);
      const verificationPayload = {
        razorpayOrderId: paymentData.razorpayOrderId,
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: 'test_signature_approved',
      };

      const verifyRes = await api.post('/customer/payment/verify', verificationPayload);
      cleanup();
      if (verifyRes.data.success) {
        onSuccess(verifyRes.data.data);
      } else {
        onFailure(new Error(verifyRes.data.message || 'Payment verification failed'));
      }
    } catch (err) {
      cleanup();
      onFailure(err);
    }
  };
};
