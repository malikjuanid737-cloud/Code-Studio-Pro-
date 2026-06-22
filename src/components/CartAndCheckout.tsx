import React, { useState } from 'react';
import { ShoppingCart, Trash2, Tag, CreditCard, ChevronRight, CheckCircle2, FileText, Download, X, Wallet, DollarSign } from 'lucide-react';
import { Course, Coupon, Order, UserProfile } from '../types';
import { db } from '../lib/supabase';

interface CartAndCheckoutProps {
  user: UserProfile | null;
  cartItems: Course[];
  onRemoveFromCart: (id: string) => void;
  onClearCart: () => void;
  onClose: () => void;
  onCheckoutComplete: () => void;
}

export default function CartAndCheckout({
  user,
  cartItems,
  onRemoveFromCart,
  onClearCart,
  onClose,
  onCheckoutComplete
}: CartAndCheckoutProps) {
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Checkout states
  const [selectedMethod, setSelectedMethod] = useState<'JazzCash' | 'EasyPaisa' | 'Stripe' | 'PayPal' | 'Credit Card'>('Credit Card');
  const [accountNumber, setAccountNumber] = useState('');
  const [paymentExpiry, setPaymentExpiry] = useState('');
  const [paymentCvv, setPaymentCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Success summary
  const [completedOrders, setCompletedOrders] = useState<Order[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);

  // Pricing tallies
  const originalSubtotal = cartItems.reduce((acc, currentVal) => acc + currentVal.discountPrice, 0);
  const discountPercent = activeCoupon ? activeCoupon.discountPercent : 0;
  const discountSum = Math.round(originalSubtotal * (discountPercent / 100));
  const finalTotal = originalSubtotal - discountSum;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (couponCode.trim() === '') return;

    const list = db.getCoupons();
    const match = list.find(cp => cp.code === couponCode.trim().toUpperCase());

    if (match) {
      setActiveCoupon(match);
      setCouponSuccess(`Promotional coupon "${match.code}" successfully applied! ${match.discountPercent}% Off.`);
    } else {
      setCouponError('Invalid promo coupon code entered. Check campaigns!');
    }
  };

  const handleProcessCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please register or log in using the Auth panel to authorize this purchase!');
      return;
    }

    if (cartItems.length === 0) return;

    setIsProcessing(true);

    // Simulate server side payment authorize
    setTimeout(async () => {
      const generatedOrders: Order[] = [];
      const invoiceNum = `INV-${Date.now()}-${Math.floor(100+Math.random()*900)}`;

      // Create orders for all items in the cart
      for (const item of cartItems) {
        const order: Order = {
          id: `ord-${Date.now()}-${item.id}`,
          userId: user.id,
          courseId: item.id,
          courseTitle: item.title,
          price: activeCoupon ? Math.round(item.discountPrice * (1 - activeCoupon.discountPercent / 100)) : item.discountPrice,
          paymentMethod: selectedMethod,
          paymentStatus: 'paid',
          invoiceNumber: invoiceNum,
          createdAt: new Date().toISOString()
        };

        const saved = await db.createOrder(order);
        generatedOrders.push(saved);
      }

      setCompletedOrders(generatedOrders);
      setIsProcessing(false);
      setShowReceipt(true);
      onClearCart();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden text-xs">
      {/* Dark overlay backdrop */}
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose}></div>

      <div className="absolute inset-y-0 right-0 max-w-lg w-full bg-white dark:bg-slate-950 shadow-2xl p-6 flex flex-col h-full animate-in slide-in-from-right duration-250 border-l border-gray-150 dark:border-gray-800">
        
        {/* Header toolbar */}
        <div className="flex justify-between items-center pb-4 mb-5 border-b border-gray-100 dark:border-gray-850">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">
              {showReceipt ? 'Order Completion Receipt' : 'Your Shopping Cart'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {showReceipt ? (
          /* Receipt Invoice showcase segment */
          <div className="flex-1 overflow-y-auto space-y-6">
            <div className="text-center py-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 animate-bounce" />
              <h4 className="text-base font-black text-gray-950 dark:text-white">Transaction Success!</h4>
              <p className="text-gray-400 mt-1">Enrollment confirmation invoice compiled</p>
            </div>

            {completedOrders.length > 0 && (
              <div className="border border-gray-100 p-5 rounded-xl bg-gray-50/50 dark:border-gray-800 dark:bg-slate-900 overflow-hidden space-y-4">
                <div className="flex justify-between text-[10px] uppercase font-bold text-gray-400 border-b border-gray-100 pb-3">
                  <span>Invoice ID: **{completedOrders[0].invoiceNumber}**</span>
                  <span>Paid ✓</span>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="font-bold text-gray-400">Class Enrolled Modules:</p>
                  {completedOrders.map((ord, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-gray-850 dark:text-gray-200 truncate max-w-[80%] font-semibold">{ord.courseTitle}</span>
                      <span className="font-extrabold text-blue-600">${ord.price}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-3 mt-4 flex justify-between font-extrabold text-xs">
                  <span>Grand Total Paid:</span>
                  <span className="text-blue-600 dark:text-blue-400 font-black">${completedOrders.reduce((sum, item) => sum + item.price, 0)}</span>
                </div>

                <p className="text-[10px] text-gray-400 mt-2.5">
                  ✓ Courses registered! Visited the **Profile portal (My Learning Portal)** from top header dropdown to starting watching lectures.
                </p>

                {/* Print Invoice button */}
                <button
                  onClick={() => window.print()}
                  className="w-full inline-flex items-center justify-center px-4 py-2 bg-slate-900 text-white font-extrabold text-xs hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Print pdf Invoice
                </button>
              </div>
            )}

            <button
              onClick={() => {
                onCheckoutComplete();
                onClose();
              }}
              className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 text-xs text-center block cursor-pointer"
            >
              Finish & Go to Learning Dashboard
            </button>
          </div>
        ) : (
          /* Normal Cart and checkout list screen */
          <>
            {cartItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                <ShoppingCart className="w-10 h-10 text-gray-200 mb-3 animate-pulse" />
                <h4 className="font-bold text-gray-800 dark:text-gray-200">Your shopping cart is currently empty</h4>
                <p className="text-[11px] text-gray-400 max-w-xs mt-1">
                  Enroll or add premium structural guides on the academy syllabus page!
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-6 pr-1 scrollbar-thin">
                
                {/* Cart list items */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Enrollment List ({cartItems.length})</h4>
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 border border-gray-100 bg-white rounded-xl dark:border-gray-850 dark:bg-slate-900"
                    >
                      <div className="flex items-center space-x-3 max-w-[80%]">
                        <img src={item.thumbnail} alt="" className="w-10 h-10 rounded-md object-cover" />
                        <div className="truncate">
                          <p className="font-bold text-gray-800 dark:text-white truncate max-w-[200px] leading-tight">{item.title}</p>
                          <span className="text-[9px] text-gray-400 font-semibold">{item.instructorName}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3.5">
                        <span className="font-extrabold text-blue-600 dark:text-blue-400">${item.discountPrice}</span>
                        <button
                          onClick={() => onRemoveFromCart(item.id)}
                          className="text-gray-300 hover:text-red-500 p-1 rounded-sm cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Applying Promo Code Form */}
                <form onSubmit={handleApplyCoupon} className="p-4 border border-gray-100 bg-gray-50/50 rounded-xl dark:border-gray-850 dark:bg-slate-900/40">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3.5">Redeem promo code</h4>
                  <div className="flex space-x-3.5">
                    <input
                      type="text"
                      placeholder="e.g. STUDIO30 / CODESTUDIO100"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 border border-gray-200 bg-white rounded-lg p-2 dark:border-gray-800 dark:bg-slate-950 dark:text-white uppercase focus:outline-hidden"
                    />
                    <button type="submit" className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold">
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-[10px] text-red-500 font-bold mt-2">{couponError}</p>}
                  {couponSuccess && <p className="text-[10px] text-emerald-600 font-bold mt-2">{couponSuccess}</p>}
                </form>

                {/* Secure checkout payment details */}
                <form onSubmit={handleProcessCheckout} className="space-y-4 border-t border-gray-100 dark:border-gray-850 pt-5 text-xs">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select payment gateway</h4>
                  
                  {/* Gateways select button grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'Credit Card' as const, label: 'Credit Card' },
                      { key: 'JazzCash' as const, label: 'JazzCash Mobile' },
                      { key: 'EasyPaisa' as const, label: 'EasyPaisa Wallet' },
                      { key: 'Stripe' as const, label: 'Stripe gateway' },
                      { key: 'PayPal' as const, label: 'PayPal terminal' }
                    ].map((method) => (
                      <button
                        key={method.key}
                        type="button"
                        onClick={() => setSelectedMethod(method.key)}
                        className={`p-3 border rounded-xl font-bold flex items-center space-x-2 justify-center transition cursor-pointer ${
                          selectedMethod === method.key
                            ? 'border-blue-500 bg-blue-50/20 text-blue-600 dark:bg-blue-950/20'
                            : 'border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-slate-900'
                        }`}
                      >
                        <Wallet className="w-4 h-4 mr-1 text-slate-400 flex-shrink-0" />
                        <span>{method.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Dynamic validation details depending on selected method */}
                  <div className="space-y-3.5 bg-gray-50/50 dark:bg-slate-900/60 p-4 rounded-xl border border-gray-100 dark:border-gray-850">
                    {selectedMethod === 'Credit Card' ? (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Credit Card Number</label>
                          <input
                            type="text"
                            placeholder="4242 •••• •••• ••••"
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                            required
                            className="w-full border border-gray-200 bg-white rounded-lg p-2 focus:outline-hidden dark:bg-slate-950 dark:border-gray-800"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Expiry Date</label>
                            <input
                              type="text"
                              placeholder="MM/YY"
                              value={paymentExpiry}
                              onChange={(e) => setPaymentExpiry(e.target.value)}
                              required
                              className="w-full border border-gray-200 bg-white rounded-lg p-2 focus:outline-hidden dark:bg-slate-950 dark:border-gray-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Security Code (CVV)</label>
                            <input
                              type="password"
                              maxLength={3}
                              placeholder="•••"
                              value={paymentCvv}
                              onChange={(e) => setPaymentCvv(e.target.value)}
                              required
                              className="w-full border border-gray-200 bg-white rounded-lg p-2 focus:outline-hidden dark:bg-slate-950 dark:border-gray-800"
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                          {selectedMethod} Wallet Account Number
                        </label>
                        <input
                          type="tel"
                          placeholder="+923001234567"
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          required
                          className="w-full border border-gray-200 bg-white rounded-lg p-2 focus:outline-hidden dark:bg-slate-950 dark:border-gray-800"
                        />
                      </div>
                    )}
                  </div>

                  {/* Summary math table */}
                  <div className="space-y-2 border-t border-gray-100 dark:border-gray-850 pt-4 leading-none text-xs">
                    <div className="flex justify-between font-semibold text-gray-500">
                      <span>Enrollment Subtotal:</span>
                      <span>${originalSubtotal}</span>
                    </div>
                    {discountPercent > 0 && (
                      <div className="flex justify-between text-emerald-600 font-semibold">
                        <span>Campaign Discount ({discountPercent}%):</span>
                        <span>-${discountSum}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-extrabold text-sm text-gray-900 dark:text-white pt-2.5">
                      <span>Grand Checkout Total:</span>
                      <span className="text-blue-600 dark:text-blue-400 font-black">${finalTotal}</span>
                    </div>
                  </div>

                  {/* Submit checkout button */}
                  {user ? (
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full inline-flex items-center justify-center py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition duration-150 cursor-pointer"
                    >
                      {isProcessing ? 'Processing Transaction...' : `Securely Enroll - Pay $${finalTotal}`}
                    </button>
                  ) : (
                    <span className="block w-full text-center py-3 border border-dashed border-red-200 text-red-500 rounded-xl font-bold bg-red-50/50">
                      ✓ Please log in using top registration to configure this checkout.
                    </span>
                  )}
                </form>

              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
