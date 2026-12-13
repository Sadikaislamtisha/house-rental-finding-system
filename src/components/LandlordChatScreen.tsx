import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  Handshake,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { ChatMessage, Property, PropertyDeedDoc } from '../types';
import { formatBDT } from '../utils/formatters';
import { PropertyImage } from './PropertyImage';

interface LandlordChatScreenProps {
  property: Property;
  messages: ChatMessage[];
  agreedRentBdt?: number;
  onSendMessage: (propertyId: string, msg: ChatMessage, agreedRent?: number) => void;
  onBack: () => void;
  onProceedToSchedule: (property: Property, negotiatedRent?: number) => void;
  userNidVerified: boolean;
}

export const LandlordChatScreen: React.FC<LandlordChatScreenProps> = ({
  property,
  messages,
  agreedRentBdt,
  onSendMessage,
  onBack,
  onProceedToSchedule,
  userNidVerified,
}) => {
  const [draft, setDraft] = useState('');
  const [offerInput, setOfferInput] = useState(
    String(Math.round((property.rentBdt * 0.94) / 500) * 500)
  );
  const [isTyping, setIsTyping] = useState(false);
  const [activeDoc, setActiveDoc] = useState<PropertyDeedDoc | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const triggerLandlordReply = (
    userText: string,
    offerAmount?: number
  ) => {
    setIsTyping(true);
    setTimeout(() => {
      let replyText = '';
      let acceptedRent: number | undefined;
      let offerStatus: ChatMessage['offerStatus'];

      if (offerAmount !== undefined) {
        const minAcceptable = Math.round((property.rentBdt * 0.92) / 500) * 500;
        const counterOffer = Math.round((property.rentBdt * 0.96) / 500) * 500;

        if (offerAmount >= property.rentBdt) {
          acceptedRent = offerAmount;
          offerStatus = 'accepted';
          replyText = `Thank you! I accept ${formatBDT(offerAmount)}/month. You can lock your visit slot right now via RentEase Escrow.`;
        } else if (offerAmount >= minAcceptable) {
          acceptedRent = offerAmount;
          offerStatus = 'accepted';
          replyText = `Since your Tenant Passport is verified, I can agree to ${formatBDT(offerAmount)}/month on a 12-month lease. Shall we schedule your tour?`;
        } else {
          offerStatus = 'countered';
          replyText = `Appreciate the offer of ${formatBDT(offerAmount)}/month. With generator backup and ${property.area} market rates, my lowest counter-offer is ${formatBDT(counterOffer)}/month. Let me know if that works for a visit.`;
          acceptedRent = counterOffer;
        }
      } else {
        const lower = userText.toLowerCase();
        if (lower.includes('deed') || lower.includes('doc') || lower.includes('tax') || lower.includes('gas')) {
          replyText = `All ownership deeds (${property.documents[0]?.referenceCode ?? 'verified'}) and utility clearances are shared in the Deed panel on your screen. Happy to show original copies during the visit.`;
        } else if (lower.includes('visit') || lower.includes('tour') || lower.includes('lockbox') || lower.includes('when')) {
          replyText = property.smartLockboxAvailable
            ? `You can book either a guided tour with me or a Smart-Lockbox self-tour for tomorrow or this weekend using the "Schedule Visit" button.`
            : `I am available tomorrow afternoon and weekend mornings for a guided walkthrough. Tap "Schedule Visit" to reserve a slot.`;
        } else if (lower.includes('deposit') || lower.includes('advance') || lower.includes('negotiate')) {
          replyText = `Standard deposit is ${property.depositMonths} month(s), and service charge is ${formatBDT(property.serviceChargeBdt)}/mo. Feel free to send a formal monthly rent offer using the Negotiation panel.`;
        } else {
          replyText = `Assalamu Alaikum! The ${property.bhk} BHK residence in ${property.area} (${property.sizeSqft.toLocaleString('en-IN')} sqft) is available for ${property.availableFrom}. Let me know if you want to negotiate rent or book a tour.`;
        }
      }

      onSendMessage(
        property.id,
        {
          id: `msg-ll-${Date.now()}`,
          sender: 'landlord',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          offerAmountBdt: offerStatus === 'countered' ? acceptedRent : undefined,
          offerStatus,
        },
        offerStatus === 'accepted' ? acceptedRent : undefined
      );
      setIsTyping(false);
    }, 650);
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    onSendMessage(property.id, {
      id: `msg-tn-${Date.now()}`,
      sender: 'tenant',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    triggerLandlordReply(text);
  };

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(offerInput);
    if (!numeric || numeric < 5000) return;

    onSendMessage(property.id, {
      id: `msg-offer-${Date.now()}`,
      sender: 'tenant',
      text: `Formal Monthly Rent Offer submitted: ${formatBDT(numeric)}/month`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      offerAmountBdt: numeric,
      offerStatus: 'pending',
    });
    triggerLandlordReply(`Offer ${numeric}`, numeric);
  };

  const handleShareDocRequest = (doc: PropertyDeedDoc) => {
    setActiveDoc(doc);
    onSendMessage(property.id, {
      id: `msg-doc-${Date.now()}`,
      sender: 'system',
      text: `Verified document inspected: ${doc.title} (${doc.referenceCode})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sharedDocTitle: doc.title,
    });
  };

  const quickFiveOff = Math.round((property.rentBdt * 0.95) / 500) * 500;
  const quickEightOff = Math.round((property.rentBdt * 0.92) / 500) * 500;

  return (
    <div className="space-y-4 pb-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 hover:border-[#1D4ED8] inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Property</span>
        </button>

        <button
          type="button"
          onClick={() => onProceedToSchedule(property, agreedRentBdt)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>
            Schedule Visit{agreedRentBdt ? ` at ${formatBDT(agreedRentBdt)}` : ' & Escrow'}
          </span>
        </button>
      </div>

      {/* Tenancy Protection Banner */}
      <div className="bg-[#EEF2FF] border border-[#1D4ED8]/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              RentEase Tenancy Protection Active
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              Direct owner channel · NID & Deed matched · 0% broker fee · All payments held safely in RentEase Escrow until move-in handover.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#1D4ED8] whitespace-nowrap shrink-0">
          {userNidVerified ? 'Tenant Passport: Verified' : 'Tenant Passport: Standard'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Chat Thread */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 flex flex-col overflow-hidden">
          {/* Verified Owner Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                <PropertyImage src={property.photos[0]} alt={property.title} className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                    {property.landlordName}
                  </h1>
                  <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {property.title} · {property.area}
                </p>
                <p className="text-[11px] text-[#1D4ED8] font-medium">
                  {property.landlordResponseTime}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-[11px] text-slate-500">
                {agreedRentBdt ? 'Agreed Rent' : 'Asking Rent'}
              </p>
              <p className="font-mono text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                {formatBDT(agreedRentBdt ?? property.rentBdt)}/mo
              </p>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="p-4 sm:p-5 space-y-3 h-[360px] sm:h-[400px] overflow-y-auto bg-[#F8F9FF]">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-600 flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>{msg.text}</span>
                    </div>
                  </div>
                );
              }

              const isTenant = msg.sender === 'tenant';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isTenant ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isTenant
                        ? 'bg-[#1D4ED8] text-white rounded-br-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.offerAmountBdt !== undefined && (
                      <div
                        className={`mb-2 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 ${
                          isTenant
                            ? 'bg-white/15 text-white'
                            : 'bg-[#EEF2FF] text-[#1D4ED8]'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Handshake className="w-3.5 h-3.5" />
                          <span>
                            {msg.offerStatus === 'countered'
                              ? 'Landlord Counter-Offer'
                              : 'Rent Offer'}
                          </span>
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatBDT(msg.offerAmountBdt)}/mo
                        </span>
                      </div>
                    )}
                    <p>{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-slate-500">
                  {property.landlordName} is typing...
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Message Composer */}
          <form
            onSubmit={handleSendText}
            className="p-3.5 sm:p-4 bg-white border-t border-slate-100 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about gas line, family rules, parking, or tour timing..."
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#F8F9FF] border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>

        {/* Right: Rent Negotiation Offer & Document/Deed Sharing */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Rent Negotiation Box */}
          <form
            onSubmit={handleSendOffer}
            className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <Handshake className="w-4 h-4 text-[#1D4ED8]" />
                <span>Rent Negotiation Offer</span>
              </h2>
              {agreedRentBdt && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Agreed
                </span>
              )}
            </div>

            <p className="text-xs text-slate-600">
              Propose a monthly BDT rent directly to {property.landlordName}. Accepted offers automatically carry into your tour booking.
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOfferInput(String(quickFiveOff))}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-xs font-mono font-semibold text-slate-700 hover:border-[#1D4ED8] cursor-pointer"
              >
                -5% ({formatBDT(quickFiveOff)})
              </button>
              <button
                type="button"
                onClick={() => setOfferInput(String(quickEightOff))}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#F8F9FF] border border-slate-200 text-xs font-mono font-semibold text-slate-700 hover:border-[#1D4ED8] cursor-pointer"
              >
                -8% ({formatBDT(quickEightOff)})
              </button>
            </div>

            <div>
              <label htmlFor="offer-bdt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your Proposed Monthly Rent (BDT)
              </label>
              <div className="relative">
                <span className="font-mono text-sm font-bold text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2">
                  ৳
                </span>
                <input
                  id="offer-bdt"
                  type="number"
                  min={5000}
                  step={500}
                  value={offerInput}
                  onChange={(e) => setOfferInput(e.target.value)}
                  className="w-full min-h-[44px] pl-8 pr-4 rounded-xl bg-[#F8F9FF] border border-slate-200 font-mono text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Send Official Rent Offer
            </button>
          </form>

          {/* Document & Deed Sharing Panel */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#1D4ED8]" />
              <span>Document & Deed Sharing</span>
            </h2>
            <p className="text-xs text-slate-500">
              Inspect verified Dhaka municipal deeds and utility clearances shared by the owner.
            </p>

            <div className="space-y-2.5">
              {property.documents.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => handleShareDocRequest(doc)}
                  className="w-full text-left p-3 rounded-xl bg-[#F8F9FF] border border-slate-200 hover:border-[#1D4ED8] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{doc.title}</span>
                    <span className="text-[11px] font-semibold text-[#1D4ED8]">Inspect</span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                    {doc.referenceCode} · {doc.verifiedDate}
                  </p>
                </button>
              ))}
            </div>

            {activeDoc && (
              <div className="p-3.5 rounded-xl bg-[#EEF2FF] border border-[#1D4ED8]/25 text-xs space-y-1">
                <p className="font-bold text-slate-900">{activeDoc.title}</p>
                <p className="font-mono text-[11px] text-[#1D4ED8]">{activeDoc.referenceCode}</p>
                <p className="text-slate-700 leading-relaxed">{activeDoc.summary}</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
