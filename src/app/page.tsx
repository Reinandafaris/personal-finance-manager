import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { money, shortDate } from '@/lib/format';

type Transaction = {
  id: string;
  title: string;
  type: 'income' | 'expense';
  amount: number;
  currency: string;
  transaction_date: string;
  category_name: string | null;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return (
      <main className='shell'>
        <AuthPanel />
      </main>
    );

  const start = new Date();
  start.setDate(1);
  const from = start.toISOString().slice(0, 10);
  const { data } = await supabase
    .from('transactions')
    .select(
      'id,title,type,amount,currency,transaction_date,category_name',
    )
    .gte('transaction_date', from)
    .order('transaction_date', { ascending: false })
    .limit(8);

  const rows = (data || []) as Transaction[];
  const aud = rows.filter((x) => x.currency === 'AUD');
  const income = aud
    .filter((x) => x.type === 'income')
    .reduce((s, x) => s + Number(x.amount), 0);
  const expenses = aud
    .filter((x) => x.type === 'expense')
    .reduce((s, x) => s + Number(x.amount), 0);

  return (
    <main className='shell'>
      <Header />
      <div className='eyebrow'>Your money, clearly</div>
      <h1>Good day mate 👋</h1>
      <p className='sub'>
        Here is your financial snapshot for this month.
      </p>
      <div className='grid'>
        <Stat
          label='Income this month'
          value={money(income)}
          positive
        />
        <Stat label='Expenses this month' value={money(expenses)} />
        <Stat
          label='Net cash flow'
          value={money(income - expenses)}
          positive={income >= expenses}
        />
        <Stat label='Transactions' value={String(rows.length)} />
      </div>
      <div className='two-col'>
        <section className='card'>
          <h2 className='section-title'>Recent transactions</h2>
          {rows.length ? (
            <table className='table'>
              <thead>
                <tr>
                  <th>Details</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.title}</strong>
                      <br />
                      <span className='sub'>
                        {row.category_name || row.type}
                      </span>
                    </td>
                    <td>{shortDate(row.transaction_date)}</td>
                    <td
                      className={
                        row.type === 'income' ? 'positive' : ''
                      }
                    >
                      {row.type === 'income' ? '+' : '−'}
                      {money(Number(row.amount), row.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className='empty'>
              No transactions yet. Add your first income or expense.
            </p>
          )}
          <p>
            <Link className='btn secondary' href='/transactions'>
              View transactions
            </Link>
          </p>
        </section>
        <section className='card'>
          <h2 className='section-title'>Quick actions</h2>
          <p>
            <Link className='btn' href='/transactions/new'>
              ＋ Add transaction
            </Link>
          </p>
          <p>
            <Link className='btn secondary' href='/bills'>
              Manage recurring bills
            </Link>
          </p>
          <p>
            <Link className='btn secondary' href='/documents'>
              Payslips & tax documents
            </Link>
          </p>
          <div className='notice'>
            Dashboard totals currently summarize AUD transactions
            only. Keep transaction currencies explicit; exchange-rate
            conversion can be added as a later feature.
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className='card'>
      <div className='stat-label'>{label}</div>
      <div className={`stat-value ${positive ? 'positive' : ''}`}>
        {value}
      </div>
    </div>
  );
}
function Header() {
  return (
    <div className='topbar'>
      <div className='brand'>
        my<span>finance</span>
      </div>
      <nav className='nav'>
        <Link className='active' href='/'>
          Overview
        </Link>
        <Link href='/transactions'>Transactions</Link>
        <Link href='/bills'>Bills</Link>
        <Link href='/documents'>Documents</Link>
        <Link href='/reports'>Reports</Link>
      </nav>
    </div>
  );
}
function AuthPanel() {
  return (
    <>
      <div className='brand'>
        my<span>finance</span>
      </div>
      <h1>Personal Finance Manager</h1>
      <p className='sub'>Sign in to manage your personal finances.</p>
      <div style={{ marginTop: 22 }}>
        <LoginForm />
      </div>
    </>
  );
}
import LoginForm from '@/components/login-form';
