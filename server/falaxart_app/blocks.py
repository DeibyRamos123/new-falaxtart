from falaxart_app.models import Block


def hidden_user_ids(user):
    """Users this viewer must not see: the ones they blocked and the ones who blocked them."""
    if not user or not user.is_authenticated:
        return set()
    made = Block.objects.filter(blocker=user).values_list('blocked_id', flat=True)
    received = Block.objects.filter(blocked=user).values_list('blocker_id', flat=True)
    return set(made) | set(received)