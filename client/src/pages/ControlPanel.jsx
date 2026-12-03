import { useState } from 'react';
import { useAuth } from '../features/auth/useAuth';

import UsersTable from '../features/moderation/components/UsersTable';
import PublicationsTable from '../features/moderation/components/PublicationsTable';
import '../features/moderation/styles/controlPanel.css';
import { useDebounce } from '../features/moderation/hooks/useDebounce';

export function ControlPanel() {
    const { user } = useAuth();
    const [tab, setTab] = useState('users');
    const [search, setSearch] = useState('');
    const q = useDebounce(search.trim(), 400);

    const changeTab = (next) => { setTab(next); setSearch(''); };
    const tabClass = (name) => `cp__tab ${tab === name ? 'cp__tab--active' : ''}`;

    return (
        <section className="cp">
            <h2>Control panel</h2>

            <div className="cp__tabs">
                <button type="button" className={tabClass('users')} onClick={() => changeTab('users')}>Users</button>
                <button type="button" className={tabClass('publications')} onClick={() => changeTab('publications')}>Publications</button>
            </div>

            <input
                type="search"
                className="cp__search"
                placeholder={tab === 'users' ? 'Search by name, username or email...' : 'Search by title, description or author...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                maxLength={50}
            />

            {tab === 'users' ? <UsersTable q={q} me={user} /> : <PublicationsTable q={q} />}
        </section>
    );
}