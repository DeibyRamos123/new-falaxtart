export const PASSWORD_RULES = [
    { id: 'length',  label: 'At least 8 characters',            test: (v) => v.length >= 8 },
    { id: 'upper',   label: 'One uppercase letter',             test: (v) => /[A-Z]/.test(v) },
    { id: 'number',  label: 'One number',                       test: (v) => /\d/.test(v) },
    { id: 'special', label: 'One special character (!@#$%...)', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
    { id: 'spaces',  label: 'No spaces',                        test: (v) => v.length > 0 && !/\s/.test(v) },
];

export const isPasswordValid = (v = '') => PASSWORD_RULES.every((r) => r.test(v));