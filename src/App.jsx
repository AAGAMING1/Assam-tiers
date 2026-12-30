import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Search, Shield, Swords, Trophy, Users, X, Plus, Pencil, Trash2, LogOut, ChevronDown, Zap } from 'lucide-react';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key && !url.includes('YOUR_PROJECT') ? createClient(url, key) : null;
const MODES = ['NethPot', 'UHC', 'Sword', 'SMP-KIT', 'Axe'];
const DEMO = [
  {id:'d1',player_name:'ExamplePlayer',minecraft_uuid:'',gamemode:'NethPot',tier:'HT1',region:'Global',notes:'Demo entry — replace in admin panel'},
  {id:'d2',player_name:'PvP_Champion',minecraft_uuid:'',gamemode:'Sword',tier:'LT2',region:'Asia',notes:'Demo entry — replace in admin panel'},
  {id:'d3',player_name:'CrimsonKnight',minecraft_uuid:'',gamemode:'UHC',tier:'HT3',region:'Global',notes:'Demo entry — replace in admin panel'},
  {id:'d4',player_name:'BlockLegend',minecraft_uuid:'',gamemode:'Axe',tier:'LT3',region:'Asia',notes:'Demo entry — replace in admin panel'},
];
const tierRank = t => ({HT1:1,LT1:2,HT2:3,LT2:4,HT3:5,LT3:6,HT4:7,LT4:8,HT5:9,LT5:10}[t] ?? 99);

export default function App() {
  const [players,setPlayers] = useState(DEMO);
  const [mode,setMode] = useState('NethPot');
  const [query,setQuery] = useState('');
  const [loading,setLoading] = useState(false);
  const [configured] = useState(!!supabase);
  const [session,setSession] = useState(null);
  const [adminOpen,setAdminOpen] = useState(false);
  const [loginEmail,setLoginEmail] = useState('');
  const [loginPassword,setLoginPassword] = useState('');
  const [loginError,setLoginError] = useState('');
  const [isAdmin,setIsAdmin] = useState(false);
  const [editing,setEditing] = useState(null);
  const [form,setForm] = useState({player_name:'',minecraft_uuid:'',gamemode:'NethPot',tier:'HT3',region:'Global',notes:''});
  const [notice,setNotice] = useState('');

  async function loadPlayers() {
    if (!supabase) return;
    setLoading(true);
    const {data,error} = await supabase.from('players').select('*').order('created_at',{ascending:true});
    if (!error && data) setPlayers(data);
    else setNotice(error?.message || 'Could not load players.');
    setLoading(false);
  }
  useEffect(() => {
    if (!supabase) return;
    loadPlayers();
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s) => setSession(s));
    return () => subscription.unsubscribe();
  },[]);
  useEffect(() => {
    async function checkAdmin() {
      if (!session?.user) { setIsAdmin(false); return; }
      const {data,error} = await supabase.from('admins').select('user_id').eq('user_id',session.user.id).maybeSingle();
      setIsAdmin(!error && !!data);
    }
    if (supabase) checkAdmin();
  },[session]);

  const visible = useMemo(() => players.filter(p => p.gamemode===mode && p.player_name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>tierRank(a.tier)-tierRank(b.tier) || a.player_name.localeCompare(b.player_name)),[players,mode,query]);
  const totalPlayers = new Set(players.map(p=>p.player_name.toLowerCase())).size;

  function openNew() { setEditing(null); setForm({player_name:'',minecraft_uuid:'',gamemode:mode,tier:'HT3',region:'Global',notes:''}); setAdminOpen(true); }
  function openEdit(p) { setEditing(p); setForm({...p}); setAdminOpen(true); }
  async function savePlayer(e) {
    e.preventDefault();
    if (!supabase || !isAdmin) return;
    const payload = {...form,player_name:form.player_name.trim(),minecraft_uuid:form.minecraft_uuid.trim() || null,notes:form.notes.trim() || null};
    const result = editing
      ? await supabase.from('players').update(payload).eq('id',editing.id)
      : await supabase.from('players').insert(payload);
    if (result.error) { setNotice(result.error.message); return; }
    setAdminOpen(false); setNotice(editing ? 'Player updated.' : 'Player added.'); await loadPlayers();
  }
  async function deletePlayer(p) {
    if (!supabase || !isAdmin || !window.confirm(`Delete ${p.player_name} from ${p.gamemode}?`)) return;
    const {error} = await supabase.from('players').delete().eq('id',p.id);
    setNotice(error?.message || 'Player deleted.');
    if (!error) loadPlayers();
  }
  async function signIn(e) {
    e.preventDefault(); setLoginError('');
    if (!supabase) { setLoginError('Connect Supabase first. See SETUP.md.'); return; }
    const {error} = await supabase.auth.signInWithPassword({email:loginEmail,password:loginPassword});
    if (error) setLoginError(error.message);
    else { setLoginPassword(''); setAdminOpen(false); }
  }
  async function signOut() { await supabase.auth.signOut(); setIsAdmin(false); setNotice('Signed out.'); }

  return <div className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Swords size={21}/></span><span>CRIMSON<span className="red">TIERS</span><small>COMMUNITY RANKINGS</small></span></a>
      <nav><a className="nav-active" href="#rankings">Rankings</a><a href="#about">About</a></nav>
      <button className="admin-btn" onClick={()=>setAdminOpen(true)}><Shield size={15}/>{isAdmin?'Admin panel':'Admin login'}</button>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><span className="live-dot"/> COMMUNITY-DRIVEN MINECRAFT PVP RANKINGS</div>
        <h1>PROVE YOUR<br/><span>PLACE.</span></h1>
        <p className="hero-copy">The arena for competitive Minecraft PvP.<br/>Browse players, compare tiers, and track the rankings.</p>
        <a className="hero-link" href="#rankings">EXPLORE RANKINGS <span>↘</span></a>
        <div className="hero-stamp"><span>CT</span><small>SEASON<br/>01</small></div>
      </section>

      <section className="stats">
        <div><Users/><span className="stat-number">{totalPlayers.toString().padStart(2,'0')}</span><span className="stat-label">PLAYERS LISTED</span></div>
        <div><Swords/><span className="stat-number">{MODES.length.toString().padStart(2,'0')}</span><span className="stat-label">GAME MODES</span></div>
        <div><Trophy/><span className="stat-number">HT1</span><span className="stat-label">TOP TIER</span></div>
      </section>

      <section className="rankings-section" id="rankings">
        <div className="section-heading"><div><div className="eyebrow">THE LEADERBOARD</div><h2>PLAYER <span>RANKINGS</span></h2></div><div className="updated">{loading?'UPDATING…':configured?'LIVE DATABASE':'PREVIEW MODE'} <i/></div></div>
        <div className="toolbar">
          <div className="mode-tabs">{MODES.map(m=><button key={m} className={mode===m?'selected':''} onClick={()=>setMode(m)}>{m}</button>)}</div>
          <label className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search player..."/></label>
        </div>
        {!configured && <div className="preview-note"><Zap size={16}/> Preview data is shown. Connect Supabase to publish real player rankings and enable admin editing.</div>}
        <div className="table-wrap"><table><thead><tr><th>RANK</th><th>PLAYER</th><th>REGION</th><th>GAMEMODE</th><th>TIER</th>{isAdmin&&<th>ACTIONS</th>}</tr></thead>
          <tbody>{visible.map((p,i)=><tr key={p.id}><td className="rank-cell">#{String(i+1).padStart(2,'0')}</td><td><div className="player-cell"><div className="avatar">{p.player_name.slice(0,1).toUpperCase()}</div><div><b>{p.player_name}</b><small>{p.minecraft_uuid?'UUID linked':'PLAYER PROFILE'}</small></div></div></td><td><span className="region">{p.region||'Global'}</span></td><td>{p.gamemode}</td><td><span className={`tier tier-${p.tier}`}>{p.tier}</span></td>{isAdmin&&<td><div className="actions"><button onClick={()=>openEdit(p)} aria-label="Edit"><Pencil size={15}/></button><button onClick={()=>deletePlayer(p)} aria-label="Delete"><Trash2 size={15}/></button></div></td>}</tr>)}
          {visible.length===0&&<tr><td colSpan={isAdmin?6:5} className="empty">No players found for this mode.</td></tr>}</tbody></table></div>
        <div className="table-foot"><span>SHOWING {visible.length} ENTRIES</span><span>RANKINGS ARE COMMUNITY MANAGED</span></div>
      </section>

      <section className="about" id="about"><div className="about-icon"><Trophy size={25}/></div><div><div className="eyebrow">BUILT FOR THE COMMUNITY</div><h2>SKILL HAS A <span>RANK.</span></h2><p>Crimson Tiers is an independent community leaderboard. Tier placements are managed by authorised staff. Respect players and keep competition fair.</p></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Swords size={17}/></span><span>CRIMSON<span className="red">TIERS</span></span></a><span>NOT AN OFFICIAL MINECRAFT PRODUCT.</span><span>© 2026 CRIMSON TIERS</span></footer>

    {adminOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAdminOpen(false)}}><div className="modal">
      <div className="modal-head"><div><div className="eyebrow">RESTRICTED ACCESS</div><h3>{isAdmin?'ADMIN PANEL':'ADMIN LOGIN'}</h3></div><button className="close" onClick={()=>setAdminOpen(false)}><X/></button></div>
      {!configured?<div className="setup-message"><Shield/><h4>Database not connected</h4><p>Follow SETUP.md to connect your free Supabase database. The public preview works now; admin features activate after setup.</p></div>
      :!session?<form onSubmit={signIn} className="admin-form"><label>Email<input type="email" required value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="admin@example.com"/></label><label>Password<input type="password" required value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="Your admin password"/></label>{loginError&&<p className="error">{loginError}</p>}<button className="primary" type="submit">SIGN IN</button><p className="hint">Admin accounts must be authorised in the Supabase admins table.</p></form>
      :!isAdmin?<div className="setup-message"><Shield/><h4>Account is not an admin</h4><p>This account is signed in but has no admin permission. Ask the site owner to authorise its user ID in Supabase.</p><button className="secondary" onClick={signOut}>SIGN OUT</button></div>
      :<div className="admin-tools"><div className="admin-status"><span className="live-dot"/> SIGNED IN AS {session.user.email}</div><button className="primary" onClick={openNew}><Plus size={16}/> ADD PLAYER</button><button className="secondary" onClick={signOut}><LogOut size={16}/> SIGN OUT</button><p className="hint">Use the edit and delete controls in the leaderboard to manage existing entries.</p></div>}
    </div></div>}

    {adminOpen&&isAdmin&&<div className="modal-backdrop second" onMouseDown={e=>{if(e.target===e.currentTarget)setAdminOpen(false)}}><form className="modal editor" onSubmit={savePlayer}>
      <div className="modal-head"><div><div className="eyebrow">PLAYER MANAGEMENT</div><h3>{editing?'EDIT PLAYER':'ADD PLAYER'}</h3></div><button type="button" className="close" onClick={()=>setAdminOpen(false)}><X/></button></div>
      <label>PLAYER NAME<input required maxLength="32" value={form.player_name} onChange={e=>setForm({...form,player_name:e.target.value})}/></label>
      <label>MINECRAFT UUID (OPTIONAL)<input value={form.minecraft_uuid||''} onChange={e=>setForm({...form,minecraft_uuid:e.target.value})}/></label>
      <div className="form-grid"><label>GAMEMODE<select value={form.gamemode} onChange={e=>setForm({...form,gamemode:e.target.value})}>{MODES.map(m=><option key={m}>{m}</option>)}</select></label><label>TIER<select value={form.tier} onChange={e=>setForm({...form,tier:e.target.value})}>{['HT1','LT1','HT2','LT2','HT3','LT3','HT4','LT4','HT5','LT5'].map(t=><option key={t}>{t}</option>)}</select></label></div>
      <label>REGION<input value={form.region||''} onChange={e=>setForm({...form,region:e.target.value})} placeholder="Global / Asia / EU..."/></label>
      <label>NOTES (OPTIONAL)<textarea rows="2" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
      <button className="primary" type="submit">{editing?'SAVE CHANGES':'ADD TO RANKINGS'}</button>
    </form></div>}
    {notice&&<div className="toast" onClick={()=>setNotice('')}>{notice}<X size={15}/></div>}
  </div>;
}
