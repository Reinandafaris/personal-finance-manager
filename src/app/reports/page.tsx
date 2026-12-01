import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

type ReportTransaction = {
  currency: string;
  transaction_date: string;
  type: 'income' | 'expense';
  amount: number | string;
};

export default async function ReportsPage() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect('/');
  const { data } = await db
    .from('transactions')
    .select('type,amount,currency,transaction_date')
    .order('transaction_date', { ascending: false })
    .limit(1000);
  const months = new Map<
    string,
    { income: number; expense: number }
  >();
  (data || [])
    .filter((x: ReportTransaction) => x.currency === 'AUD')
    .forEach((x: ReportTransaction) => {
      const k = x.transaction_date.slice(0, 7);
      const v = months.get(k) || { income: 0, expense: 0 };
      v[x.type as 'income' | 'expense'] += Number(x.amount);
      months.set(k, v);
    });
  return (
    <main className='shell'>
      <Header />
      <h1>Reports</h1>
      <p className='sub'>Monthly cash flow summary in AUD.</p>
      <section className='card' style={{ marginTop: 22 }}>
        <table className='table'>
          <thead>
            <tr>
              <th>Month</th>
              <th>Income</th>
              <th>Expenses</th>
              <th>Net</th>
            </tr>
          </thead>
          <tbody>
            {[...months.entries()]
              .sort((a, b) => b[0].localeCompare(a[0]))
              .map(([m, v]) => (
                <tr key={m}>
                  <td>{m}</td>
                  <td className='positive'>{v.income.toFixed(2)}</td>
                  <td>{v.expense.toFixed(2)}</td>
                  <td>{(v.income - v.expense).toFixed(2)}</td>
                </tr>
              ))}
          </tbody>
        </table>
        {!months.size && (
          <p className='empty'>
            Add transactions to generate reports.
          </p>
        )}
      </section>
    </main>
  );
}
function Header() {
  return (
    <div className='topbar'>
      <Link className='brand' href='/'>
        my<span>finance</span>
      </Link>
      <nav className='nav'>
        <Link href='/'>Overview</Link>
        <Link href='/transactions'>Transactions</Link>
        <Link href='/bills'>Bills</Link>
        <Link href='/documents'>Documents</Link>
        <Link className='active' href='/reports'>
          Reports
        </Link>
      </nav>
    </div>
  );
}
