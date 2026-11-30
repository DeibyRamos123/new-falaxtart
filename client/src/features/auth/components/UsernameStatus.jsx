const MESSAGES = {
    invalid:   ['bad',  'Use at least 3 characters: letters, numbers and . @ + - _'],
    checking:  ['wait', 'Checking...'],
    available: ['ok',   '✓ Username available'],
    taken:     ['bad',  '✗ This username is already in use'],
    error:     ['wait', 'Could not check the username right now'],
};

export default function UsernameStatus({ status }) {
    if (!MESSAGES[status]) return null;
    const [type, text] = MESSAGES[status];
    return <span className={`field-status field-status--${type}`}>{text}</span>;
}