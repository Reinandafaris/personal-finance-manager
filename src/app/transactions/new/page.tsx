import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function addTransaction(formData: FormData) {
  "use server";
  const db = await createClient();
  const {data:{user}} = await db.auth.getUser();
  if (!user) redirect("/");
  const payload = {
    user_id:user.id, title:String(formData.get("title")||"").trim(),
    type:String(formData.get("type")), amount:Number(formData.get("amount")),
    currency:String(formData.get("currency")), transaction_date:String(formData.get("transaction_date")),
    category_name:String(formData.get("category_name")||"").trim() || null,
    notes:String(formData.get("notes")||"").trim() || null
  };
  if (!payload.title || !Number.isFinite(payload.amount) || payload.amount <= 0) throw new Error("Enter a title and a valid positive amount.");
  const {error} = await db.from("transactions").insert(payload);
  if (error) throw new Error(error.message);
  redirect("/transactions");
}
export default function NewTransaction() {
  return <main className="shell"><div className="topbar"><Link className="brand" href="/">my<span>finance</span></Link><Link href="/transactions">← Transactions</Link></div>
    <h1>Add transaction</h1><p className="sub">Record income or an expense.</p>
    <form action={addTransaction} className="card form" style={{marginTop:22,padding:22}}>
      <div className="field"><label>Description</label><input name="title" placeholder="e.g. Weekly salary" required maxLength={120}/></div>
      <div className="field"><label>Type</label><select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div className="field"><label>Amount</label><input name="amount" type="number" min="0.01" step="0.01" required/></div>
      <div className="field"><label>Currency</label><select name="currency"><option>AUD</option><option>IDR</option></select></div>
      <div className="field"><label>Date</label><input name="transaction_date" type="date" defaultValue={new Date().toISOString().slice(0,10)} required/></div>
      <div className="field"><label>Category</label><select name="category_name"><option value="">Choose category</option>{["Salary","Overtime","Bonus","Rent","Grocery","Transport","Utilities","Phone & Internet","Health","Entertainment","Tax","Other"].map(x=><option key={x}>{x}</option>)}</select></div>
      <div className="field" style={{gridColumn:"1/-1"}}><label>Notes</label><textarea name="notes" rows={3}/></div>
      <div className="form-actions"><button className="btn">Save transaction</button><Link className="btn secondary" href="/transactions">Cancel</Link></div>
    </form>
  </main>;
}
