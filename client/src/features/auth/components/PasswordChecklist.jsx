import { PASSWORD_RULES } from '../utils/passwordRules';

export default function PasswordChecklist({ value = '' }) {
    return (
        <ul className="pw-checklist">
            {PASSWORD_RULES.map((rule) => {
                const ok = rule.test(value);
                return (
                    <li key={rule.id} className={ok ? 'pw-checklist__item pw-checklist__item--ok' : 'pw-checklist__item'}>
                        <span aria-hidden="true">{ok ? '✓' : '✗'}</span> {rule.label}
                    </li>
                );
            })}
        </ul>
    );
}