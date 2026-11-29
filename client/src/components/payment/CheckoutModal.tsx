import React, { useState } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, AlertCircle, Sparkles, Palette } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import API from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.js';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemType: 'course' | 'live_class' | 'booking' | 'subscription';
  itemId: string;
  itemTitle: string;
  itemPrice: number;
  onSuccess: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  itemType,
  itemId,
  itemTitle,
  itemPrice,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    setError('');

    try {
      const orderRes = await API.post('/payments/create-order', {
        itemType,
        itemId,
      });

      if (!orderRes.data.success) {
        throw new Error(orderRes.data.message || 'Failed to create payment order');
      }

      if (orderRes.data.isFree) {
        setPaymentSuccess(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1500);
        return;
      }

      const { orderId, amount, currency, keyId, bookingId, paymentId } = orderRes.data;

      if (window.Razorpay) {
        const options = {
          key: keyId,
          amount: amount * 100,
          currency: currency || 'INR',
          name: 'SkillSync Atelier',
          description: `Acquisition Pass: ${itemTitle}`,
          image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=200',
          order_id: orderId,
          handler: async function (response: any) {
            try {
              const verifyRes = await API.post('/payments/verify', {
                razorpay_order_id: response.razorpay_order_id || orderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId,
                paymentId,
              });

              if (verifyRes.data.success) {
                setPaymentSuccess(true);
                setTimeout(() => {
                  onSuccess();
                  onClose();
                }, 1500);
              } else {
                setError(verifyRes.data.message || 'Payment verification failed');
              }
            } catch (verErr: any) {
              setError(verErr.response?.data?.message || 'Server verification failed');
            }
          },
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phone || '',
          },
          theme: {
            color: '#263D32',
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          setError(resp.error?.description || 'Payment transaction failed');
          setLoading(false);
        });
        rzp.open();
      } else {
        const verifyRes = await API.post('/payments/verify', {
          razorpay_order_id: orderId,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          razorpay_signature: 'test_signature_mock',
          bookingId,
          paymentId,
        });

        if (verifyRes.data.success) {
          setPaymentSuccess(true);
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 1500);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Gallery Acquisition Pass" maxWidth="md">
      {paymentSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-16 h-16 rounded-xl bg-acid text-charcoal border-2 border-charcoal mx-auto flex items-center justify-center shadow-brutal-sm">
            <CheckCircle2 className="w-10 h-10 text-charcoal" />
          </div>
          <h3 className="font-display font-extrabold text-xl text-charcoal">Acquisition Confirmed!</h3>
          <p className="font-mono text-xs text-charcoal/70">
            Your studio pass has been successfully recorded in the ledger. Dispatching to your exhibition...
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold flex items-center gap-2 shadow-brutal-sm">
              <AlertCircle className="w-4 h-4 text-tangerine shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Item Summary Card */}
          <div className="p-5 rounded-xl bg-white border-2 border-charcoal shadow-brutal-sm space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-forest bg-acid px-2 py-0.5 rounded border border-charcoal uppercase">
                  {itemType.replace('_', ' ')}
                </span>
                <h4 className="font-display font-bold text-base text-charcoal mt-1.5">{itemTitle}</h4>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] text-charcoal/60 block font-bold uppercase">Due</span>
                <span className="font-display font-extrabold text-2xl text-charcoal">
                  {itemPrice === 0 ? 'FREE' : `₹${itemPrice}`}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t-2 border-charcoal/10 flex items-center justify-between font-mono text-xs text-charcoal/70">
              <span>Platform Curator Fee & Taxes</span>
              <span className="font-bold text-forest">Included (₹0)</span>
            </div>
          </div>

          {/* Payment Gateway Trust Badge */}
          <div className="p-3.5 rounded-xl bg-gallery-mat border border-charcoal/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-acid border border-charcoal flex items-center justify-center text-charcoal shrink-0 shadow-brutal-sm">
              <ShieldCheck className="w-5 h-5 text-forest" />
            </div>
            <div className="font-mono text-xs">
              <p className="font-bold text-charcoal">100% Encrypted Razorpay Checkout</p>
              <p className="text-charcoal/60 text-[11px]">Server-verified cryptographic signature verification</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading}
              className="px-6 py-2.5 font-mono text-xs font-bold text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 rounded-xl transition flex items-center gap-2 disabled:opacity-50"
            >
              <CreditCard className="w-4 h-4" />
              {loading
                ? 'Processing...'
                : itemPrice === 0
                ? 'Confirm Free Pass'
                : `Claim Pass • ₹${itemPrice}`}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
