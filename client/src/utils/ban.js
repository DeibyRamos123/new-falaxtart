// ban of the logged-in user, read from /me or login (checked against the clock)
export function getActiveBan(user) {
    const ban = user?.ban;
    if (!ban) return null;
    if (ban.permanent) return { permanent: true };
    if (ban.until && new Date(ban.until) > new Date()) {
        return { permanent: false, label: ban.label, until: ban.until };
    }
    return null;
}

// ban reported by the server in a 403 response
export function banFromError(error) {
    const data = error?.response?.data;
    if (error?.response?.status !== 403 || !data?.code) return null;
    if (data.code === 'banned_permanent') return { permanent: true };
    if (data.code === 'banned_temporary') return { permanent: false, label: data.label, until: data.until };
    return null;
}

export const isCommentBan = (error) => error?.response?.data?.code === 'comment_banned';