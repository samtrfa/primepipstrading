export function getAccountVisitChanges(previousAccountIds, currentAccounts, payments = []) {
  const previous = new Set(previousAccountIds);
  const activeAccounts = currentAccounts.filter((account) =>
    ["active", "funded"].includes(account.status),
  );
  const current = new Set(activeAccounts.map((account) => account.id));
  const addedAccounts = activeAccounts.filter((account) => !previous.has(account.id));
  const addedPurchaseAmountNgn = addedAccounts.reduce((total, account) => {
    if (account.bonus_of_account_id) return total;

    const payment = payments.find((candidate) =>
      candidate.account_id === account.id && candidate.status === "success",
    );
    const currency = String(account.payment_currency || payment?.currency || "").toUpperCase();
    if (currency !== "NGN") return total;

    const amount = Number(account.payment_amount_local ?? payment?.amount);
    return Number.isFinite(amount) && amount > 0 ? total + amount : total;
  }, 0);

  return {
    added: addedAccounts.length,
    removed: [...previous].filter((id) => !current.has(id)).length,
    addedPurchaseAmountNgn,
  };
}
