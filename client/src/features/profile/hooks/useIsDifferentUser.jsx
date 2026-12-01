import { useState, useEffect } from "react";
import { useAuth } from "../../auth/useAuth";


export function useIsDifferentUser(profileUserId) {
    const { user, loading } = useAuth();

    if (loading || profileUserId === undefined) return null;
    return !user || user.id !== profileUserId;
}