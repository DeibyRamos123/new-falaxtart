import React from 'react'

export default function PublicationButtons({ isDifferentUser, isEditing, onEdit, onCancel, onSave, saving }) {
  if (isDifferentUser) return null;

  return (
    <div className="publication-buttons">
      {isEditing ? (
        <>
          <button className="profile-info__user-edit-profile-btn" onClick={onSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button className="profile-info__user-edit-profile-btn" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        </>
      ) : (
        <button className="profile-info__user-edit-profile-btn" onClick={onEdit}>
          Edit
        </button>
      )}
    </div>
  );
}