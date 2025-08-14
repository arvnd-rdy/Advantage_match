# Subscription Flow Troubleshooting Guide

## Issue: "Subscribe Now" button not working

### Steps to Debug:

1. **Open Browser Developer Tools**
   - Press F12 or right-click → Inspect
   - Go to Console tab

2. **Test the Flow:**
   - Go to `/subscription/plans`
   - Click "Subscribe Now" on any plan
   - Check console for these messages:
     - "Plan selected: [plan object]"
     - "Billing page - location.state: [state object]"
     - "Setting plan from location state: [plan object]"
     - "Converted plan: [converted plan object]"

3. **Expected Console Output:**
   ```
   Plan selected: {id: "consultant-pro", name: "Professional", price: "29", ...}
   Billing page - location.state: {plan: {id: "consultant-pro", name: "Professional", price: "29", ...}}
   Setting plan from location state: {id: "consultant-pro", name: "Professional", price: "29", ...}
   Converted plan: {id: "consultant-pro", name: "Professional", price: 29, ...}
   ```

4. **If Navigation Fails:**
   - Check if you see "Navigation Error" toast
   - Verify the route `/subscription/billing` exists in your App.tsx

5. **If Plan Data is Missing:**
   - Check if the plan object has the correct structure
   - Verify that `location.state.plan` is being passed correctly

### Common Issues:

1. **Plan Structure Mismatch:**
   - Plans page uses string prices: `price: "29"`
   - Billing page expects number prices: `price: 29`
   - ✅ Fixed: Added conversion logic

2. **Features Structure:**
   - Plans page: `features: [{name: "...", included: true}]`
   - Billing page expects: `features: ["feature1", "feature2"]`
   - ✅ Fixed: Added conversion logic

3. **Missing Stripe Key:**
   - Add to `.env`: `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`
   - Without this, Stripe Elements won't load

### Test Cards:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Expiry: Any future date
- CVC: Any 3 digits

### Manual Test:
1. Go directly to `/subscription/billing`
2. Should show loading spinner, then default to Professional plan
3. Should display Stripe card input form
4. Try entering test card details

### If Still Not Working:
1. Check browser console for errors
2. Verify all imports are correct
3. Make sure Stripe packages are installed
4. Check if backend API is running and accessible 