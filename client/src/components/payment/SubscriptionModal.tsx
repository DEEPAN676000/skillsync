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
      <Modal isOpen={isOpen && !showCheckout} onClose={onClose} title="Atelier Pass & Resident Tiers" maxWidth="4xl">
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <h3 className="text-xl font-display font-extrabold text-charcoal">
              Expand Your Resident Atelier Footprint
            </h3>
            <p className="font-mono text-xs text-charcoal/70">
              Mount up to 50 concurrent masterclass exhibitions, priority placement on the Gallery Wall, lower platform fees, and live atelier analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isCurrent = plan.id === currentPlan;
              return (
                <div
                  key={plan.id}
                  className={`p-6 rounded-2xl border-2 border-charcoal flex flex-col justify-between relative transition duration-300 ${
                    plan.popular
                      ? 'bg-acid/30 shadow-brutal-lg'
                      : 'bg-white hover:bg-gallery-mat/50 shadow-brutal'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-forest text-acid border border-charcoal font-mono text-[10px] font-black uppercase tracking-wider shadow-brutal-sm">
                      CURATOR'S CHOICE
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-display font-bold text-base text-charcoal">{plan.name}</h4>
                      {isCurrent && (
                        <span className="font-mono text-[10px] font-bold text-charcoal bg-acid px-2 py-0.5 rounded border border-charcoal uppercase">
                          CURRENT
                        </span>
                      )}
                    </div>

                    <p className="font-sans text-xs text-charcoal/70 mb-4">{plan.description}</p>

                    <div className="mb-6 border-b-2 border-charcoal/10 pb-4">
                      <span className="font-display font-extrabold text-3xl text-charcoal">
                        {plan.price === 0 ? 'FREE' : `₹${plan.price}`}
                      </span>
                      <span className="font-mono text-xs text-charcoal/60 ml-1">
                        /{plan.billingCycle}
                      </span>
                    </div>

                    <ul className="space-y-2.5 font-mono text-xs text-charcoal/80 mb-6">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-forest shrink-0 mt-0.5 stroke-[2.5]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isCurrent}
                    className={`w-full py-2.5 rounded-xl font-mono font-bold text-xs border-2 border-charcoal transition shadow-brutal-sm ${
                      isCurrent
                        ? 'bg-gallery-mat text-charcoal/40 border-charcoal/30 cursor-not-allowed'
                        : plan.popular
                        ? 'bg-forest text-acid hover:bg-forest/90'
                        : 'bg-white text-charcoal hover:bg-acid'
                    }`}
                  >
                    {isCurrent ? 'ACTIVE TIER' : plan.price === 0 ? 'DOWNGRADE TIER' : 'ACQUIRE TIER'}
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
