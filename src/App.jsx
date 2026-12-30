
import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Search, Shield, Swords, Trophy, Users, X, Plus,
  Pencil, Trash2, LogOut, Zap
} from 'lucide-react';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase =
  url && key && !url.includes('YOUR_PROJECT')
    ? createClient(url, key)
    : null;

const MODES = ['NethPot', 'UHC', 'Sword', 'SMP-KIT', 'Axe'];
const TIERS = ['ht1', 'lt1', 'ht2', 'lt2', 'ht3', 'lt3', 'ht4', 'lt4', 'ht5', 'lt5'];

const tierRank = t => {
  const index = TIERS.indexOf((t || '').toLowerCase());
  return index === -1 ? 99 : index;
};

const EMPTY_FORM = {
  username: '',
  minecraft_uuid: '',
  gamemode: 'NethPot',
  edition: 'Java',
  tier: 'ht3',
  state: 'Assam'
};

export default function App() {
  const [players, setPlayers] = useState([]);
  const [mode, setMode] = useState('NethPot');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadPlayers() {
    if (!supabase) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('players')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      setNotice(error.message);
    } else {
      setPlayers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (!supabase) return;

    loadPlayers();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function checkAdmin() {
      if (!session?.user || !supabase) {
        setIsAdmin(false);
        return;
      }

      const { data, error } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle();

      setIsAdmin(!error && !!data);
    }

    checkAdmin();
  }, [session]);

  const visible = useMemo(() => {
    return players
      .filter(p =>
        (p.gamemode || '').toLowerCase() === mode.toLowerCase() &&
        (p.username || '').toLowerCase().includes(query.toLowerCase())
      )
      .sort((a, b) =>
        tierRank(a.tier) - tierRank(b.tier) ||
        (a.username || '').localeCompare(b.username || '')
      );
  }, [players, mode, query]);

  const totalPlayers = new Set(
    players.map(p => (p.username || '').toLowerCase())
  ).size;

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, gamemode: mode });
    setAdminOpen(true);
  }

  function openEdit(player) {
    setEditing(player);
    setForm({
      username: player.username || '',
      minecraft_uuid: player.minecraft_uuid || '',
      gamemode: player.gamemode || 'NethPot',
      edition: player.edition || 'Java',
      tier: (player.tier || 'ht3').toLowerCase(),
      state: player.state || 'Assam'
    });
    setAdminOpen(true);
  }

  async function savePlayer(e) {
    e.preventDefault();

    if (!supabase || !isAdmin) return;

    const payload = {
      username: form.username.trim(),
      minecraft_uuid: form.minecraft_uuid.trim() || null,
      gamemode: form.gamemode,
      edition: form.edition,
      tier: form.tier.toLowerCase(),
      state: form.state.trim() || 'Assam'
    };

    const result = editing
      ? await supabase
          .from('players')
          .update(payload)
          .eq('id', editing.id)
      : await supabase
          .from('players')
          .insert(payload);

    if (result.error) {
      setNotice(result.error.message);
      return;
    }

    setAdminOpen(false);
    setNotice(editing ? 'Player updated!' : 'Player added!');
    await loadPlayers();
  }

  async function deletePlayer(player) {
    if (!supabase || !isAdmin) return;

    if (!window.confirm(`Delete ${player.username}?`)) return;

    const { error } = await supabase
      .from('players')
      .delete()
      .eq('id', player.id);

    if (error) {
      setNotice(error.message);
    } else {
      setNotice('Player deleted!');
      await loadPlayers();
    }
  }

  async function signIn(e) {
    e.preventDefault();
    setLoginError('');

    if (!supabase) {
      setLoginError('Supabase is not connected.');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword
    });

    if (error) {
      setLoginError(error.message);
    } else {
      setLoginPassword('');
    }
  }

  async function signOut() {
    if (!supabase) return;

    await supabase.auth.signOut();
    setIsAdmin(false);
    setNotice('Signed out.');
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark"><Swords size={21} /></span>
          <span>
            ASSAM<span className="red">TIERS</span>
            <small>COMMUNITY RANKINGS</small>
          </span>
        </a>

        <nav>
          <a className="nav-active" href="#rankings">Rankings</a>
          <a href="#about">About</a>
        </nav>

        <button className="admin-btn" onClick={() => setAdminOpen(true)}>
          <Shield size={15} />
          {isAdmin ? 'Admin panel' : 'Admin login'}
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow">
            <span className="live-dot" />
            ASSAM MINECRAFT PVP RANKINGS
          </div>

          <h1>PROVE YOUR<br /><span>PLACE.</span></h1>

          <p className="hero-copy">
            The arena for competitive Minecraft PvP.<br />
            Browse players, compare tiers, and track rankings.
          </p>

          <a className="hero-link" href="#rankings">
            EXPLORE RANKINGS <span>↘</span>
          </a>

          <div className="hero-stamp">
            <span>AT</span>
            <small>SEASON<br />01</small>
          </div>
        </section>

        <section className="stats">
          <div>
            <Users />
            <span className="stat-number">
              {totalPlayers.toString().padStart(2, '0')}
            </span>
            <span className="stat-label">PLAYERS LISTED</span>
          </div>

          <div>
            <Swords />
            <span className="stat-number">
              {MODES.length.toString().padStart(2, '0')}
            </span>
            <span className="stat-label">GAME MODES</span>
          </div>

          <div>
            <Trophy />
            <span className="stat-number">HT1</span>
            <span className="stat-label">TOP TIER</span>
          </div>
        </section>

        <section className="rankings-section" id="rankings">
          <div className="section-heading">
            <div>
              <div className="eyebrow">THE LEADERBOARD</div>
              <h2>PLAYER <span>RANKINGS</span></h2>
            </div>

            <div className="updated">
              {loading ? 'UPDATING…' : supabase ? 'LIVE DATABASE' : 'DATABASE OFFLINE'}
              <i />
            </div>
          </div>

          <div className="toolbar">
            <div className="mode-tabs">
              {MODES.map(m => (
                <button
                  key={m}
                  className={mode === m ? 'selected' : ''}
                  onClick={() => setMode(m)}
                >
                  {m}
                </button>
              ))}
            </div>

            <label className="search">
              <Search size={16} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search player..."
              />
            </label>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>PLAYER</th>
                  <th>STATE</th>
                  <th>EDITION</th>
                  <th>GAMEMODE</th>
                  <th>TIER</th>
                  {isAdmin && <th>ACTIONS</th>}
                </tr>
              </thead>

              <tbody>
                {visible.map((p, i) => (
                  <tr key={p.id}>
                    <td className="rank-cell">
                      #{String(i + 1).padStart(2, '0')}
                    </td>

                    <td>
                      <div className="player-cell">
                        <div className="avatar">
                          {(p.username || '?').slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <b>{p.username}</b>
                          <small>
                            {p.minecraft_uuid ? 'UUID LINKED' : 'PLAYER PROFILE'}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="region">{p.state || 'Assam'}</span>
                    </td>

                    <td>{p.edition || 'Java'}</td>
                    <td>{p.gamemode}</td>

                    <td>
                      <span className={`tier tier-${(p.tier || '').toUpperCase()}`}>
                        {(p.tier || '').toUpperCase()}
                      </span>
                    </td>

                    {isAdmin && (
                      <td>
                        <div className="actions">
                          <button onClick={() => openEdit(p)} aria-label="Edit">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => deletePlayer(p)} aria-label="Delete">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}

                {visible.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 6} className="empty">
                      No players found for this mode.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-foot">
            <span>SHOWING {visible.length} ENTRIES</span>
            <span>ASSAM TIERS COMMUNITY RANKINGS</span>
          </div>
        </section>

        <section className="about" id="about">
          <div className="about-icon"><Trophy size={25} /></div>
          <div>
            <div className="eyebrow">BUILT FOR THE COMMUNITY</div>
            <h2>SKILL HAS A <span>RANK.</span></h2>
            <p>
              Assam Tiers is an independent Minecraft PvP leaderboard.
              Tier placements are managed by authorised staff.
              Respect players and keep competition fair.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#">
          <span className="brand-mark"><Swords size={17} /></span>
          <span>ASSAM<span className="red">TIERS</span></span>
        </a>
        <span>NOT AN OFFICIAL MINECRAFT PRODUCT.</span>
        <span>© 2026 ASSAM TIERS</span>
      </footer>

      {adminOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <div className="eyebrow">RESTRICTED ACCESS</div>
                <h3>{isAdmin ? 'ADMIN PANEL' : 'ADMIN LOGIN'}</h3>
              </div>
              <button className="close" onClick={() => setAdminOpen(false)}>
                <X />
              </button>
            </div>

            {!supabase ? (
              <div className="setup-message">
                <Shield />
                <h4>Database not connected</h4>
                <p>Check your Supabase environment variables.</p>
              </div>
            ) : !session ? (
              <form onSubmit={signIn} className="admin-form">
                <label>
                  Email
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                  />
                </label>

                <label>
                  Password
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                  />
                </label>

                {loginError && <p className="error">{loginError}</p>}

                <button className="primary" type="submit">SIGN IN</button>
                <p className="hint">
                  Admin accounts must be authorised in Supabase.
                </p>
              </form>
            ) : !isAdmin ? (
              <div className="setup-message">
                <Shield />
                <h4>Account is not an admin</h4>
                <p>Your account does not have admin permission.</p>
                <button className="secondary" onClick={signOut}>
                  SIGN OUT
                </button>
              </div>
            ) : (
              <div className="admin-tools">
                <div className="admin-status">
                  <span className="live-dot" />
                  SIGNED IN AS {session.user.email}
                </div>

                <button className="primary" onClick={openNew}>
                  <Plus size={16} /> ADD PLAYER
                </button>

                <button className="secondary" onClick={signOut}>
                  <LogOut size={16} /> SIGN OUT
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {adminOpen && isAdmin && (
        <div
          className="modal-backdrop second"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <form className="modal editor" onSubmit={savePlayer}>
            <div className="modal-head">
              <div>
                <div className="eyebrow">PLAYER MANAGEMENT</div>
                <h3>{editing ? 'EDIT PLAYER' : 'ADD PLAYER'}</h3>
              </div>

              <button
                type="button"
                className="close"
                onClick={() => setAdminOpen(false)}
              >
                <X />
              </button>
            </div>

            <label>
              USERNAME
              <input
                required
                maxLength="32"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
              />
            </label>

            <label>
              MINECRAFT UUID (OPTIONAL)
              <input
                value={form.minecraft_uuid}
                onChange={e => setForm({
                  ...form,
                  minecraft_uuid: e.target.value
                })}
              />
            </label>

            <div className="form-grid">
              <label>
                GAMEMODE
                <select
                  value={form.gamemode}
                  onChange={e => setForm({ ...form, gamemode: e.target.value })}
                >
                  {MODES.map(m => <option key={m}>{m}</option>)}
                </select>
              </label>

              <label>
                EDITION
                <select
                  value={form.edition}
                  onChange={e => setForm({ ...form, edition: e.target.value })}
                >
                  <option>Java</option>
                  <option>Bedrock</option>
                </select>
              </label>
            </div>

            <div className="form-grid">
              <label>
                TIER
                <select
                  value={form.tier}
                  onChange={e => setForm({ ...form, tier: e.target.value })}
                >
                  {TIERS.map(t => (
                    <option key={t} value={t}>{t.toUpperCase()}</option>
                  ))}
                </select>
              </label>

              <label>
                STATE
                <input
                  value={form.state}
                  onChange={e => setForm({ ...form, state: e.target.value })}
                  placeholder="Assam"
                />
              </label>
            </div>

            <button className="primary" type="submit">
              {editing ? 'SAVE CHANGES' : 'ADD TO RANKINGS'}
            </button>
          </form>
        </div>
      )}

      {notice && (
        <div className="toast" onClick={() => setNotice('')}>
          {notice} <X size={15} />
        </div>
      )}
    </div>
  );
}
