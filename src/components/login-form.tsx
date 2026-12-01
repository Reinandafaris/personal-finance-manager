"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : "Signed in. Refreshing…");
    setBusy(false);
    if (!error) window.location.reload();
  }
  async function signUp() {
    setBusy(true); setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({ email, password });
    setMessage(error ? error.message : "Account created. Check your email to confirm your account.");
    setBusy(false);
  }
  return <form onSubmit={signIn} className="card" style={{maxWidth:420,display:"grid",gap:12}}>
    <div className="field"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
    <div className="field"><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required /></div>
    <button className="btn" disabled={busy}>{busy ? "Please wait…" : "Sign in"}</button>
    <button type="button" className="btn secondary" disabled={busy} onClick={signUp}>Create account</button>
    {message && <p className="sub">{message}</p>}
  </form>;
}
