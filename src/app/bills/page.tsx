import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { money, shortDate } from '@/lib/format';
import { redirect } from 'next/navigation';

type BillRow = {
  id: string;
  name: string;
  frequency: string;
  next_due_date: string;
  amount: number | string;
  currency: string;
};

export default async function BillsPage() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect('/');
  const { data } = await db
    .from('recurring_bills')
    .select('*')
    .order('next_due_date');
  return (
    <main className='shell'>
      <Header />
      <h1>Recurring bills</h1>
      <p className='sub'>
        Rent, subscriptions, utilities and regular payments.
      </p>
      <section className='card' style={{ marginTop: 22 }}>
        <table className='table'>
          <thead>
            <tr>
              <th>Bill</th>
              <th>Frequency</th>
              <th>Next due</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((b: BillRow) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.frequency}</td>
                <td>{shortDate(b.next_due_date)}</td>
                <td>{money(Number(b.amount), b.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length && (
          <p className='empty'>
            No recurring bills added. Create them in the database or
            add the bill form in the next iteration.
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
        <Link className='active' href='/bills'>
          Bills
        </Link>
        <Link href='/documents'>Documents</Link>
        <Link href='/reports'>Reports</Link>
      </nav>
    </div>
  );
}
