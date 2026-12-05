import { useEffect, useMemo, useState } from 'react'
import { Activity, BookOpen, CalendarDays, CirclePlus, GraduationCap, LayoutDashboard, Search, Trash2, Pencil, MapPin, Clock3, ExternalLink, X, Menu, PackageSearch, Sparkles } from 'lucide-react'

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const tabs = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'event', label: 'Campus events', icon: CalendarDays },
  { id: 'lost', label: 'Lost & found', icon: PackageSearch },
  { id: 'resource', label: 'Study resources', icon: BookOpen },
]
const blank = { type: 'event', title: '', description: '', category: '', date: '', location: '', contact: '', status: 'Lost', url: '', subject: '' }

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [items, setItems] = useState([])
  const [counts, setCounts] = useState({ events: 0, lost: 0, resources: 0, total: 0 })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blank)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [mobileNav, setMobileNav] = useState(false)

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || 'Something went wrong')
    return data
  }

  async function refresh() {
    setLoading(true); setError('')
    try {
      const [all, dash] = await Promise.all([request('/items'), request('/items/dashboard')])
      setItems(all); setCounts(dash.counts)
    } catch (e) {
      setError(`${e.message}. Start the backend and connect MongoDB to load your campus data.`)
    } finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [])

  const currentItems = useMemo(() => {
    let list = tab === 'dashboard' ? items.slice(0, 4) : items.filter(x => x.type === tab)
    if (search.trim()) list = list.filter(x => `${x.title} ${x.description} ${x.category}`.toLowerCase().includes(search.toLowerCase()))
    if (filter !== 'All') list = list.filter(x => (x.type === 'lost' ? x.status : x.category) === filter)
    return list
  }, [items, tab, search, filter])

  function openCreate(type = tab === 'dashboard' ? 'event' : tab) {
    setEditing(null); setForm({ ...blank, type }); setModal(true)
  }
  function openEdit(item) {
    setEditing(item._id)
    setForm({ ...blank, ...item, date: item.date ? item.date.slice(0, 10) : '' })
    setModal(true)
  }
  async function save(e) {
    e.preventDefault()
    try {
      const payload = { ...form }
      if (!payload.date) delete payload.date
      const saved = editing
        ? await request(`/items/${editing}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await request('/items', { method: 'POST', body: JSON.stringify(payload) })
      setNotice(editing ? 'Post updated successfully.' : 'Your post has been published.')
      setModal(false); setEditing(null); await refresh()
    } catch (e) { setError(e.message) }
  }
  async function remove(id) {
    if (!window.confirm('Delete this post? This action cannot be undone.')) return
    try { await request(`/items/${id}`, { method: 'DELETE' }); setNotice('Post deleted.'); await refresh() }
    catch (e) { setError(e.message) }
  }

  const pageTitle = tabs.find(t => t.id === tab)?.label || 'Overview'
  const filters = tab === 'lost' ? ['All', 'Lost', 'Found'] : tab === 'event' ? ['All', 'Technology', 'Cultural', 'Sports', 'Workshop', 'Other'] : ['All', 'Computer Science', 'Mathematics', 'Programming', 'Other']

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'show' : ''}`}>
      <div className="brand"><div className="brand-mark"><GraduationCap size={23}/></div><div><b>CampusConnect</b><small>STUDENT HUB</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-link ${tab === id ? 'active' : ''}`} onClick={() => { setTab(id); setFilter('All'); setMobileNav(false) }}><Icon size={18}/><span>{label}</span>{id === 'event' && <span className="nav-count">{counts.events}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><Sparkles size={18}/><b>Make campus life easier</b><p>Share useful updates and help your student community stay connected.</p></div><div className="profile"><div className="avatar">CC</div><div><b>Student community</b><small>Campus member</small></div></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Menu size={20}/></button><div className="crumb">Workspace <span>/</span> <b>{pageTitle}</b></div><div className="top-right"><span className="status-dot"></span><span>Student portal</span><div className="top-avatar">S</div></div></header>
      <section className="content">
        <div className="welcome-row"><div><div className="eyebrow">YOUR CAMPUS, ONE PLACE</div><h1>{tab === 'dashboard' ? 'Welcome to CampusConnect' : pageTitle}</h1><p>{tab === 'dashboard' ? 'Stay informed, find what you need, and make the most of campus life.' : tab === 'event' ? 'Discover what is happening around campus.' : tab === 'lost' ? 'Help reunite people with the things that matter.' : 'Explore and share learning materials with your peers.'}</p></div><button className="primary-btn" onClick={() => openCreate()}><CirclePlus size={17}/> Create post</button></div>

        {notice && <div className="notice">{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}
        {error && <div className="error-banner"><b>Connection notice</b><span>{error}</span><button onClick={refresh}>Retry</button></div>}

        {tab === 'dashboard' && <><div className="stats-grid">
          <Stat icon={CalendarDays} label="Campus events" value={counts.events} tint="purple" hint="Events shared"/>
          <Stat icon={PackageSearch} label="Lost & found" value={counts.lost} tint="orange" hint="Community posts"/>
          <Stat icon={BookOpen} label="Study resources" value={counts.resources} tint="green" hint="Learning materials"/>
          <Stat icon={Activity} label="Total posts" value={counts.total} tint="blue" hint="Across the hub"/>
        </div><div className="section-heading"><div><h2>Explore your campus</h2><p>Quick access to everything happening in your student community.</p></div></div><div className="feature-grid">
          <Feature icon={CalendarDays} title="Campus events" text="Find workshops, cultural programmes, and student activities." action="Explore events" onClick={() => setTab('event')} tone="purple"/>
          <Feature icon={PackageSearch} title="Lost & found" text="Post a missing item or help someone find theirs." action="Open lost & found" onClick={() => setTab('lost')} tone="orange"/>
          <Feature icon={BookOpen} title="Study resources" text="Share notes, useful links, and learning materials." action="Browse resources" onClick={() => setTab('resource')} tone="green"/>
        </div><div className="section-heading recent-heading"><div><h2>Recently shared</h2><p>The latest updates from your campus community.</p></div><button className="text-btn" onClick={() => setTab('event')}>Browse posts →</button></div></>}

        {tab !== 'dashboard' && <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search posts, categories..."/></div><select value={filter} onChange={e => setFilter(e.target.value)}>{filters.map(f => <option key={f}>{f}</option>)}</select><span className="result-count">{currentItems.length} posts</span></div>}

        {(tab === 'dashboard' || tab !== 'dashboard') && <div className="posts-grid">{loading ? <div className="empty-state">Loading campus updates...</div> : currentItems.length ? currentItems.map(item => <PostCard key={item._id} item={item} onEdit={openEdit} onDelete={remove}/>) : <div className="empty-state"><div className="empty-icon"><Search size={23}/></div><b>No posts found yet</b><p>Be the first to share something with your campus community.</p><button className="primary-btn" onClick={() => openCreate()}><CirclePlus size={16}/> Create first post</button></div>}</div>}
        <footer>© 2026 CampusConnect <span>Built for students, powered by community.</span></footer>
      </section>
    </main>

    {modal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}><form className="modal" onSubmit={save}><div className="modal-head"><div><div className="eyebrow">{editing ? 'UPDATE COMMUNITY POST' : 'SHARE WITH YOUR CAMPUS'}</div><h2>{editing ? 'Edit post' : 'Create a post'}</h2></div><button type="button" className="icon-btn" onClick={() => setModal(false)}><X size={20}/></button></div>
      <label>Post type<select value={form.type} disabled={!!editing} onChange={e => setForm({ ...blank, ...form, type: e.target.value })}><option value="event">Campus event</option><option value="lost">Lost & found</option><option value="resource">Study resource</option></select></label>
      <label>Title<input required maxLength="100" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Give your post a clear title"/></label>
      <label>Description<textarea required maxLength="1000" rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add useful details..."/></label>
      <div className="form-two"><label>Category<input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Technology"/></label>{form.type === 'lost' ? <label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>Lost</option><option>Found</option></select></label> : form.type === 'resource' ? <label>Subject<input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Data Structures"/></label> : <label>Date<input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/></label>}</div>
      {form.type === 'event' && <label>Location<input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Venue / campus location"/></label>}
      {form.type === 'resource' && <label>Resource link<input type="url" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..."/></label>}
      <label>Contact (optional)<input value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="Email or contact details"/></label>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(false)}>Cancel</button><button className="primary-btn" type="submit">{editing ? 'Save changes' : 'Publish post'}</button></div>
    </form></div>}
  </div>
}

function Stat({ icon: Icon, label, value, tint, hint }) {
  return <div className="stat-card"><div className={`stat-icon ${tint}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-hint">{hint}</div></div>
}
function Feature({ icon: Icon, title, text, action, onClick, tone }) {
  return <div className="feature-card"><div className={`feature-icon ${tone}`}><Icon size={21}/></div><h3>{title}</h3><p>{text}</p><button className="text-btn" onClick={onClick}>{action} →</button></div>
}
function PostCard({ item, onEdit, onDelete }) {
  const Icon = item.type === 'event' ? CalendarDays : item.type === 'lost' ? PackageSearch : BookOpen
  const date = item.date ? new Date(item.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : null
  return <article className="post-card"><div className="post-top"><div className={`post-icon ${item.type}`}><Icon size={19}/></div><span className={`pill ${item.type}`}>{item.type === 'lost' ? item.status : item.category}</span><div className="post-actions"><button title="Edit" onClick={() => onEdit(item)}><Pencil size={15}/></button><button title="Delete" onClick={() => onDelete(item._id)}><Trash2 size={15}/></button></div></div><h3>{item.title}</h3><p className="post-description">{item.description}</p><div className="post-meta">{date && <span><Clock3 size={14}/>{date}</span>}{item.location && <span><MapPin size={14}/>{item.location}</span>}{item.subject && <span><BookOpen size={14}/>{item.subject}</span>}</div>{item.url && <a className="resource-link" href={item.url} target="_blank" rel="noreferrer">Open resource <ExternalLink size={14}/></a>}{item.contact && <div className="contact-line">Contact: {item.contact}</div>}<div className="post-footer">Shared with campus <span>{new Date(item.createdAt).toLocaleDateString()}</span></div></article>
}
