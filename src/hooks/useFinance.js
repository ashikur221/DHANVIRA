import { useMemo } from 'react'
import { useStore } from '../context/AppContext'
import { sum, thisMonth, byMonth, filterByRange, wealthSeries } from '../utils/calc'

export function useFinance(range) {
  const { db } = useStore()

  return useMemo(() => {
    const { transactions, accounts, assets, liabilities, ledgerEntries, customers, suppliers, businesses } = db
    const personalTxns = transactions.filter((t) => t.scope === 'personal')
    const businessTxns = transactions.filter((t) => t.scope === 'business')

    const inRange = (items) => (range ? filterByRange(items, (t) => t.date, range) : items)
    const pTx = inRange(personalTxns)
    const bTx = inRange(businessTxns)

    const income = sum(pTx.filter((t) => t.type === 'income'), (t) => t.amount)
    const expense = sum(pTx.filter((t) => t.type === 'expense'), (t) => t.amount)
    const bIncome = sum(bTx.filter((t) => t.type === 'income'), (t) => t.amount)
    const bExpense = sum(bTx.filter((t) => t.type === 'expense'), (t) => t.amount)

    const mPersonal = thisMonth(personalTxns, (t) => t.date)
    const mBusiness = thisMonth(businessTxns, (t) => t.date)
    const mIncome = sum(mPersonal.filter((t) => t.type === 'income'), (t) => t.amount)
    const mExpense = sum(mPersonal.filter((t) => t.type === 'expense'), (t) => t.amount)
    const mBIncome = sum(mBusiness.filter((t) => t.type === 'income'), (t) => t.amount)
    const mBExpense = sum(mBusiness.filter((t) => t.type === 'expense'), (t) => t.amount)

    const cashAccounts = accounts.filter((a) => a.scope === 'personal')
    const availableCash = sum(cashAccounts, (a) => a.balance)

    const personalAssets = sum(assets.filter((a) => a.scope === 'personal'), (a) => a.value)
    const businessAssets = sum(assets.filter((a) => a.scope === 'business'), (a) => a.value)
    const personalLiab = sum(liabilities.filter((l) => l.scope === 'personal'), (l) => l.value)
    const businessLiab = sum(liabilities.filter((l) => l.scope === 'business'), (l) => l.value)

    const personalNetWorth = personalAssets - personalLiab
    const businessValue = businessAssets - businessLiab
    const totalNetWorth = personalNetWorth + businessValue

    // receivables / payables from ledger
    const bal = (partyId, type) => {
      const rows = ledgerEntries.filter((e) => e.partyId === partyId)
      return rows.reduce((acc, e) => acc + (type === 'customer' ? e.debit - e.credit : e.credit - e.debit), 0)
    }
    const receivables = sum(customers, (c) => bal(c.id, 'customer'))
    const payables = sum(suppliers, (s) => bal(s.id, 'supplier'))

    const series = {
      incomeExpense: [
        ...byMonth(personalTxns.filter((t) => t.type === 'income'), (t) => t.date, (t) => t.amount),
      ],
      cashflow: byMonth(
        transactions.map((t) => ({ ...t, net: t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0 })),
        (t) => t.date, (t) => t.net
      ),
      businessRevenue: byMonth(businessTxns.filter((t) => t.type === 'income'), (t) => t.date, (t) => t.amount),
      wealth: wealthSeries(totalNetWorth, transactions, (t) => t.date, (t) => (t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0)),
    }

    const businessById = Object.fromEntries(businesses.map((b) => [b.id, b]))

    return {
      transactions, accounts, assets, liabilities, ledgerEntries, customers, suppliers, businesses,
      personalTxns, businessTxns, pTx, bTx,
      income, expense, bIncome, bExpense,
      mIncome, mExpense, mBIncome, mBExpense,
      monthlySavings: mIncome - mExpense,
      savingsRate: mIncome > 0 ? (mIncome - mExpense) / mIncome : 0,
      businessProfit: mBIncome - mBExpense,
      availableCash, personalAssets, businessAssets, personalLiab, businessLiab,
      personalNetWorth, businessValue, totalNetWorth,
      receivables, payables, series, businessById,
    }
  }, [db, range])
}
