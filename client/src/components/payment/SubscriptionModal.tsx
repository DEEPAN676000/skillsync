import React, { useState, useEffect } from 'react';
import { Check, Sparkles, Shield, Zap } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import API from '../../services/api.js';
import { SubscriptionPlan } from '../../types/index.js';
import { CheckoutModal } from './CheckoutModal.js';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan?: 'basic' | 'premium' | 'pro';
  onSuccess: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  currentPlan = 'basic',
  onSuccess,
}) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await API.get('/subscriptions/plans');
        if (res.data.success) {
          setPlans(res.data.data);
        }
      } catch {
        // fallback
      }
    };
    if (isOpen) {
      fetchPlans();
    }
  }, [isOpen]);

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    if (plan.id === currentPlan) return;
    setSelectedPlan(plan);
    setShowCheckout(true);
  };

  return (
    <>
      <Modal isOpen={isOpen && !showCheckout} onClose={onClose} title="Subscription Plans" maxWidth="4xl">
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1.5">
            <h3 className="text-2xl font-anton uppercase text-[#111111]">
              Upgrade Your Online Plan
            </h3>
            <p className="font-sans text-sm text-[#555555]">
              Unlock additional online sessions, priority placement, lower platform fees, and analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isCurrent = plan.id === currentPlan;
              return (
                <div
                  key={plan.id}
                  className={`p-6 rounded-none border border-[#111111] flex flex-col justify-between relative transition ${
                    plan.popular
                      ? 'bg-[#D7FF38]/25 border-t-2 border-t-[#8655FF]'
                      : 'bg-[#FFFFFF] hover:bg-[#F7F7F7]'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-4 px-3 py-0.5 rounded-none bg-[#111111] text-[#D7FF38] border border-[#111111] font-mono text-[11px] font-bold uppercase tracking-wider">
                      POPULAR
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-mono font-bold text-base uppercase text-[#111111]">{plan.name}</h4>
                      {isCurrent && (
                        <span className="font-mono text-[11px] font-bold text-[#111111] bg-[#D7FF38] px-2 py-0.5 rounded-none border border-[#111111] uppercase">
                          CURRENT
                        </span>
                      )}
                    </div>

                    <p className="font-sans text-sm text-[#555555] mb-4">{plan.description}</p>

                    <div className="mb-6 border-b border-[#E5E5E5] pb-4">
                      <span className="font-anton text-4xl text-[#111111]">
                        {plan.price === 0 ? 'FREE' : `₹${plan.price}`}
                      </span>
                      <span className="font-mono text-xs text-[#666666] ml-1">
                        /{plan.billingCycle}
                      </span>
                    </div>

                    <ul className="space-y-2.5 font-mono text-xs text-[#111111] mb-6">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#8655FF] shrink-0 mt-0.5 stroke-[2.5]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isCurrent}
                    className={`w-full py-3 min-h-[44px] rounded-none font-mono font-bold text-xs uppercase border border-[#111111] transition ${
                      isCurrent
                        ? 'bg-[#F7F7F7] text-[#888888] border-[#E5E5E5] cursor-not-allowed'
                        : plan.popular
                        ? 'bg-[#8655FF] text-[#FFFFFF] hover:bg-[#111111]'
                        : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#D7FF38]'
                    }`}
                  >
                    {isCurrent ? 'ACTIVE TIER' : plan.price === 0 ? 'DOWNGRADE TIER' : 'SELECT PLAN'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {showCheckout && selectedPlan && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => {
            setShowCheckout(false);
            setSelectedPlan(null);
          }}
          itemType="subscription"
          itemId={selectedPlan.id}
          itemTitle={`${selectedPlan.name} (Monthly)`}
          itemPrice={selectedPlan.price}
          onSuccess={() => {
            setShowCheckout(false);
            onSuccess();
            onClose();
          }}
        />
      )}
    </>
  );
};
