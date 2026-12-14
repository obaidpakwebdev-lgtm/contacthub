import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const emptyForm = { name: '', email: '', phone: '', company: '' };

function App() {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadContacts() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/contacts');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Contacts load nahi ho sake.');
      setContacts(data.contacts || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadContacts(); }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return contacts;
    return contacts.filter(c => [c.name, c.email, c.phone, c.company].some(v => (v || '').toLowerCase().includes(q)));
  }, [contacts, search]);

  function change(key, value) { setForm(current => ({ ...current, [key]: value })); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch(editing ? `/api/contacts/${editing}` : '/api/contacts', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save nahi ho saka.');
      setForm(emptyForm);
      setEditing(null);
      await loadContacts();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(contact) {
    setEditing(contact._id);
    setForm({ name: contact.name || '', email: contact.email || '', phone: contact.phone || '', company: contact.company || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function removeContact(id) {
    if (!window.confirm('Kya aap is contact ko delete karna chahte hain?')) return;
    try {
      const res = await fetch(`/api/contacts/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete nahi ho saka.');
      setContacts(current => current.filter(c => c._id !== id));
    } catch (e) { setError(e.message); }
  }

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon">C</span><span>Contact<span className="brand-accent">Hub</span></span></a>
      <span className="top-note">Simple contact management</span>
    </header>

    <section className="hero">
      <div><p className="eyebrow">YOUR PEOPLE, ORGANIZED</p><h1>Manage your <span>connections.</span></h1><p className="sub">Apne tamam contacts ko ek jagah save aur manage karein.</p></div>
      <div className="stat"><strong>{contacts.length}</strong><span>Total contacts</span></div>
    </section>

    {error && <div className="alert" role="alert">{error}<button onClick={() => setError('')} aria-label="Close">×</button></div>}

    <section className="panel form-panel">
      <div className="section-heading"><div><p className="eyebrow">{editing ? 'UPDATE DETAILS' : 'BUILD YOUR NETWORK'}</p><h2>{editing ? 'Edit contact' : 'Add a contact'}</h2></div>{editing && <button className="text-button" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel edit</button>}</div>
      <form onSubmit={submit}>
        <label>Full name<input required maxLength="100" placeholder="e.g. Ahmed Khan" value={form.name} onChange={e => change('name', e.target.value)} /></label>
        <label>Email address<input type="email" maxLength="150" placeholder="ahmed@example.com" value={form.email} onChange={e => change('email', e.target.value)} /></label>
        <label>Phone number<input maxLength="40" placeholder="+92 300 1234567" value={form.phone} onChange={e => change('phone', e.target.value)} /></label>
        <label>Company<input maxLength="100" placeholder="Company name" value={form.company} onChange={e => change('company', e.target.value)} /></label>
        <button className="primary" type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update contact' : '+ Add contact'}</button>
      </form>
    </section>

    <section className="contacts-section">
      <div className="section-heading list-heading"><div><p className="eyebrow">YOUR ADDRESS BOOK</p><h2>All contacts <span className="count">{contacts.length}</span></h2></div><input className="search" placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      {loading ? <div className="empty">Loading contacts...</div> : filtered.length === 0 ? <div className="empty"><div className="empty-icon">◎</div><strong>{search ? 'No matching contacts' : 'No contacts yet'}</strong><p>{search ? 'Different keyword try karein.' : 'Upar form se apna pehla contact add karein.'}</p></div> :
        <div className="contact-grid">{filtered.map(c => <article className="contact-card" key={c._id}>
          <div className="avatar">{(c.name || '?').trim().charAt(0).toUpperCase()}</div>
          <div className="contact-main"><h3>{c.name}</h3><p className="company">{c.company || 'No company'}</p>
            {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
            {c.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>}
          </div>
          <div className="actions"><button onClick={() => startEdit(c)}>Edit</button><button className="delete" onClick={() => removeContact(c._id)}>Delete</button></div>
        </article>)}</div>}
    </section>
    <footer>ContactHub <span>•</span> Your contacts, all in one place.</footer>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);