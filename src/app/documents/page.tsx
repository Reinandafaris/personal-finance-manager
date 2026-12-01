import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

type DocumentRow = {
  id: string;
  title: string;
  document_type: string;
  document_date: string;
};

export default async function DocumentsPage() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect('/');
  const { data } = await db
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false });
  return (
    <main className='shell'>
      <Header />
      <h1>Payslips & tax documents</h1>
      <p className='sub'>
        Private document register. Files are stored in a private
        bucket.
      </p>
      <div className='notice' style={{ marginTop: 20 }}>
        Document upload and signed-download UI are intentionally
        reserved for the next implementation pass. Do not store
        payslips in a public bucket.
      </div>
      <section className='card' style={{ marginTop: 18 }}>
        <h2 className='section-title'>Your documents</h2>
        {(data || []).map((d: DocumentRow) => (
          <p key={d.id}>
            {d.title} · {d.document_type} · {d.document_date}
          </p>
        ))}
        {!data?.length && (
          <p className='empty'>No documents registered yet.</p>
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
        <Link className='active' href='/documents'>
          Documents
        </Link>
        <Link href='/reports'>Reports</Link>
      </nav>
    </div>
  );
}
