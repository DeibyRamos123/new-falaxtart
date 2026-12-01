import React from 'react'
import '../styles/comments.css'
import { Link } from 'react-router-dom'
import { ReadMore } from '../../../components/ui/ReadMore'
import { getTimeAgo } from '../../../utils/platform'
import SafeImage from '../../../components/ui/SafeImage'

export default function Comment({ userAvatar, firstName, username, comment, userID, colorTheme, createdAt }) {
    return (
        <div className='user-comment'>
            <Link to={`/profile/${username}`}>
                <div className='user-comment__avatar-container'>
                    <SafeImage
                        src={userAvatar}
                        alt={username}
                        className='user-comment__avatar'
                        style={{ borderColor: colorTheme }}
                    />
                </div>
            </Link>

            <div className='user-comment__text-comment'>
                <div className="user-comment__meta">
                    <Link to={`/profile/${username}`}>
                        <span
                            className="user-comment__username"
                            style={{ color: colorTheme }}
                        >
                            {firstName}
                        </span>
                    </Link>

                    <span className="user-comment__created">
                        {getTimeAgo(createdAt)}
                    </span>
                </div>

                <ReadMore comment={comment} />
            </div>
        </div>
    )
}
