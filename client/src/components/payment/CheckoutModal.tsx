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
    <Modal isOpen={isOpen} onClose={onClose} title="Course Acquisition Pass" maxWidth="md">
      {paymentSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-16 h-16 rounded-none bg-[#D7FF38] text-[#111111] border border-[#111111] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-[#111111]" />
          </div>
          <h3 className="font-anton uppercase text-2xl text-[#111111]">ACQUISITION CONFIRMED</h3>
          <p className="font-mono text-xs text-[#888888]">
            Your class pass has been recorded. Opening your course...
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {error && (
            <div className="p-3 rounded-none bg-[#111111] border border-[#111111] text-[#D7FF38] font-mono text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Item Summary Card */}
          <div className="p-5 rounded-none bg-[#F7F7F7] border border-[#111111] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-[#111111] bg-[#D7FF38] px-2 py-0.5 rounded-none border border-[#111111] uppercase">
                  {itemType.replace('_', ' ')}
                </span>
                <h4 className="font-sans font-bold text-base text-[#111111] mt-1.5">{itemTitle}</h4>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] text-[#888888] block font-bold uppercase">DUE</span>
                <span className="font-anton text-3xl text-[#111111]">
                  {itemPrice === 0 ? 'FREE' : `₹${itemPrice}`}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between font-mono text-xs text-[#888888]">
              <span>PLATFORM FEE &amp; TAXES</span>
              <span className="font-bold text-[#111111]">INCLUDED (₹0)</span>
            </div>
          </div>

          {/* Trust Badge */}
          <div className="p-3.5 rounded-none bg-[#F7F7F7] border border-[#E5E5E5] flex items-center gap-3">
            <div className="w-9 h-9 rounded-none bg-[#D7FF38] border border-[#111111] flex items-center justify-center text-[#111111] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="font-mono text-xs">
              <p className="font-bold text-[#111111] uppercase">DEMO CHECKOUT PROTECTION</p>
              <p className="text-[#888888] text-[11px]">No real payment is charged in prototype mode</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#111111] hover:bg-[#F7F7F7] rounded-none border border-[#111111] transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading}
              className="px-6 py-2.5 font-mono text-xs font-bold uppercase text-[#FFFFFF] bg-[#111111] hover:bg-[#8655FF] border border-[#111111] rounded-none transition flex items-center gap-2 disabled:opacity-50"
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
