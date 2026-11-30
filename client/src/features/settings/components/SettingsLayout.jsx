import { NavLink, Outlet } from 'react-router-dom';
import '../styles/settings.css';

const LINKS = [
    { to: 'account', label: 'Account info' },
    { to: 'security', label: 'Security and access' },
    { to: 'privacy', label: 'Privacy' },
];

export default function SettingsLayout() {
    return (
        <div className="settings">
            <aside className="settings__sidebar">
                <h2 className="settings__title">Settings</h2>
                <nav className="settings__nav">
                    {LINKS.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `settings__link ${isActive ? 'settings__link--active' : ''}`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <main className="settings__content">
                <Outlet />
            </main>
        </div>
    );
}