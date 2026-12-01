import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { money, shortDate } from '@/lib/format';
import { redirect } from 'next/navigation';

type TransactionRow = {
  id: string;
  title: string;
  category_name: string | null;
  transaction_date: string;
  type: 'income' | 'expense';
  amount: number | string;
  currency: string;
};

export default async function TransactionsPage() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect('/');
  const { data } = await db
    .from('transactions')
    .select('*')
    .order('transaction_date', { ascending: false })
    .limit(200);
  return (
    <main className='shell'>
      <Header />
      <h1>Transactions</h1>
      <p className='sub'>
        Track every dollar coming in and going out.
      </p>
      <p>
        <Link className='btn' href='/transactions/new'>
          ＋ Add transaction
        </Link>
      </p>
      <section className='card'>
        <table className='table'>
          <thead>
            <tr>
              <th>Description</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((x: TransactionRow) => (
              <tr key={x.id}>
                <td>{x.title}</td>
                <td>{x.category_name || '—'}</td>
                <td>{shortDate(x.transaction_date)}</td>
                <td className={x.type === 'income' ? 'positive' : ''}>
                  {x.type === 'income' ? '+' : '−'}
                  {money(Number(x.amount), x.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length && (
          <p className='empty'>No transactions yet.</p>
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
        <Link className='active' href='/transactions'>
          Transactions
        </Link>
        <Link href='/bills'>Bills</Link>
        <Link href='/documents'>Documents</Link>
        <Link href='/reports'>Reports</Link>
      </nav>
    </div>
  );
}
