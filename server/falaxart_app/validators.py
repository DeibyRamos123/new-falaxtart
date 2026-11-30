import re
from django.core.exceptions import ValidationError
from django.contrib.auth.password_validation import validate_password


def validate_strong_password(value, user=None):
    errors = []
    if len(value) < 8:
        errors.append('Password must have at least 8 characters.')
    if not re.search(r'[A-Z]', value):
        errors.append('Password must have an uppercase letter.')
    if not re.search(r'\d', value):
        errors.append('Password must have a number.')
    if not re.search(r'[^A-Za-z0-9\s]', value):
        errors.append('Password must have a special character.')
    if re.search(r'\s', value):
        errors.append('Password cannot contain spaces.')
    if errors:
        raise ValidationError(errors)

    # Django's own checks (common passwords like "Password1!", similarity to username...)
    validate_password(value, user)