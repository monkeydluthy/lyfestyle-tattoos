import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

function Dashboard() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const email = session?.user?.email || '';
  const [newLeadCount, setNewLeadCount] = useState(null);
  const [pieceCounts, setPieceCounts] = useState(null);

  useEffect(() => {
    document.title = 'Dashboard | Lyfestyle Tattoos';
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadCounts() {
      if (!supabase) return;
      const [leadsResult, worksResult] = await Promise.all([
        supabase
          .from('leads')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'new'),
        supabase.from('works').select('*').order('created_at', { ascending: false }),
      ]);
      if (cancelled) return;
      if (!leadsResult.error) setNewLeadCount(leadsResult.count ?? 0);
      if (!worksResult.error) {
        const works = worksResult.data || [];
        setPieceCounts({
          live: works.filter((work) => work.is_published).length,
          drafts: works.filter((work) => !work.is_published).length,
        });
      }
    }
    loadCounts();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    await signOut();
    navigate('/admin/login', { replace: true });
  }

  const hasNewLeads = (newLeadCount ?? 0) > 0;
  const leadLabel = newLeadCount === 0 ? 'No new requests' : 'Open inbox';
  const pieceLabel = pieceCounts
    ? `${pieceCounts.live} live, ${pieceCounts.drafts} drafts`
    : '\u00a0';

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <img
          className="admin-logo"
          src="/resources/images/lyfestyle-logo.png"
          alt="Lyfestyle Tattoos"
          width={244}
          height={32}
        />
        <button
          className="admin-button admin-logout"
          type="button"
          onClick={handleSignOut}
        >
          Log out
        </button>
      </header>
      <main>
        <h1>Dashboard</h1>
        <p className="admin-lead">
          Add your new work, check requests, and edit pricing.
        </p>
        <div className="admin-cards">
          <Link className="admin-card admin-card-primary" to="/admin/upload">
            <h2>Add pieces</h2>
            <p>Upload new work</p>
          </Link>
          <Link className="admin-card" to="/admin/works">
            <h2>Manage pieces</h2>
            <p className="admin-card-meta">{pieceLabel}</p>
          </Link>
          <Link
            className={`admin-card${hasNewLeads ? ' has-new' : ''}`}
            to="/admin/leads"
          >
            <h2>
              Leads
              <span
                className={`admin-count${hasNewLeads ? '' : ' is-empty'}`}
                aria-hidden={hasNewLeads ? undefined : true}
                aria-label={hasNewLeads ? `${newLeadCount} new` : undefined}
              >
                {hasNewLeads ? newLeadCount : '\u00a0'}
              </span>
            </h2>
            <p className="admin-card-meta">{leadLabel}</p>
          </Link>
          <Link className="admin-card" to="/admin/content">
            <h2>Pricing & policies</h2>
            <p>Edit the text on the site</p>
          </Link>
        </div>
        <a
          className="admin-view-site"
          href="https://lyfestyletattoos.com"
          target="_blank"
          rel="noopener"
        >
          View site
        </a>
      </main>
      <p className="admin-signed-in">
        {email ? `Signed in as ${email}` : '\u00a0'}
      </p>
    </div>
  );
}

export default Dashboard;
