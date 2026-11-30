import { usePrivacy } from '../hooks/usePrivacy';
import Toast from '../../../components/ui/Toast';

const OPTIONS = [
    { field: 'hide_followers', title: 'Hide my followers', description: 'Other people cannot see the list of accounts that follow you.' },
    { field: 'hide_following', title: 'Hide who I follow', description: 'Other people cannot see the list of accounts you follow.' },
];

export default function PrivacySettings() {
    const { settings, toggle, toast } = usePrivacy();

    return (
        <section className="settings-card">
            <Toast toast={toast} />
            <h3>Privacy</h3>

            {!settings ? (
                <p>Loading...</p>
            ) : (
                <ul className="privacy-list">
                    {OPTIONS.map(({ field, title, description }) => (
                        <li key={field} className="privacy-option">
                            <div>
                                <p className="privacy-option__title">{title}</p>
                                <p className="privacy-option__desc">{description}</p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={settings[field]}
                                aria-label={title}
                                className={`switch ${settings[field] ? 'switch--on' : ''}`}
                                onClick={() => toggle(field)}
                            >
                                <span className="switch__thumb" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}