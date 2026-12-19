import test from 'node:test';
import assert from 'node:assert/strict';
import { getAccountVisitChanges } from './accountVisitChanges.js';

test('counts account additions and removals since the previous visit', () => {
  assert.deepEqual(
    getAccountVisitChanges(
      ['kept', 'removed'],
      [
        { id: 'kept', status: 'active' },
        { id: 'added', status: 'funded', payment_currency: 'NGN', payment_amount_local: 45000 },
      ],
    ),
    { added: 1, removed: 1, addedPurchaseAmountNgn: 45000 },
  );
});

test('reports no changes when the account IDs are unchanged', () => {
  assert.deepEqual(
    getAccountVisitChanges(
      ['first', 'second'],
      [
        { id: 'first', status: 'active', payment_currency: 'NGN', payment_amount_local: 30000 },
        { id: 'second', status: 'funded', payment_currency: 'NGN', payment_amount_local: 50000 },
      ],
    ),
    { added: 0, removed: 0, addedPurchaseAmountNgn: 0 },
  );
});

test('sums only paid naira value for new non-bonus accounts', () => {
  const accounts = [
    { id: 'ngn-account', status: 'active', payment_currency: 'NGN', payment_amount_local: 20000 },
    { id: 'payment-fallback', status: 'active', price: 99 },
    { id: 'usd-account', status: 'funded', payment_currency: 'USD', payment_amount_local: 99 },
    { id: 'bonus-account', status: 'funded', payment_currency: 'NGN', payment_amount_local: 0, bonus_of_account_id: 'ngn-account' },
  ];
  const payments = [
    { account_id: 'payment-fallback', status: 'success', currency: 'NGN', amount: 35000 },
    { account_id: 'usd-account', status: 'success', currency: 'USD', amount: 99 },
  ];

  assert.deepEqual(
    getAccountVisitChanges([], accounts, payments),
    { added: 4, removed: 0, addedPurchaseAmountNgn: 55000 },
  );
});
