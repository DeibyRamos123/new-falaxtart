import { ModalForm } from '../../../components/ui/ModalForm';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { PremiumCard } from '../../premium/components/PremiumCard';
import { useState } from 'react';
import ImageCropper from '../../../components/ui/ImageCropper';
import SafeImage from '../../../components/ui/SafeImage';
import { DEFAULT_COVER } from '../../../utils/defaults';

export function EditProfileModal({ username, biography, img, coverImg, name, modalState, setModalState, colorTheme, gradientTheme, bgDivsTheme }) {

    const {
        previewProfile, previewCover, onSubmit, register,
        applyCroppedImage,            // new, see step 6
    } = useUpdateProfile(username, name, img, coverImg, biography, setModalState);

    const [cropTarget, setCropTarget] = useState(null); // { type: 'avatar' | 'cover', src }

    const handleSelect = (type) => (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setCropTarget({ type, src: URL.createObjectURL(file) });
        e.target.value = ''; // lets you choose the same file again
    };

    const closeCropper = () => {
        URL.revokeObjectURL(cropTarget.src);
        setCropTarget(null);
    };

    const handleCropDone = (file) => {
        applyCroppedImage(cropTarget.type, file);
        closeCropper();
    };

    return (
        <ModalForm
            estadoModal={modalState}
            cambiarEstado={setModalState}
            title='Editar Perfil'
        >
            <form className='modal-form' onSubmit={onSubmit} encType='multipart/form-data'>
                <div className="modal-form__cover-img-container">
                    <SafeImage fallback={DEFAULT_COVER} src={previewCover} alt="cover" className='modal-form__cover-img' />
                    <input type="file"
                        {...register('cover')}
                        onChange={handleSelect('cover')}
                        accept='image/*'
                        className='modal-form__cover-img__input'
                    />
                </div>


                <div className="modal-form__profile-img-cointainer">
                    <SafeImage src={previewProfile} alt="profile image" className="modal-form__profile-img" />
                    <input type="file"
                        {...register('avatar')}
                        onChange={handleSelect('avatar')}
                        accept='image/*'
                        className='modal-form__profile-img__input'
                    />
                </div>



                <div className="modal-form__inputs">
                    <input type="text" className='modal-form__input'
                        {...register('first_name', { required: true })}
                    />
                    <textarea className='modal-form__input'
                        {...register('biography', { required: true })}
                    />

                    <button className='modal-form__btn-submit'> Actualizar </button>
                </div>
            </form>
            <PremiumCard
                img={img}
                coverImg={previewCover}
                register={register}
                colorTheme={colorTheme}
                gradientTheme={gradientTheme}
                bgDivsTheme={bgDivsTheme}
                setModalState={setModalState}
            />

            {cropTarget && (
                <ImageCropper
                    image={cropTarget.src}
                    aspect={cropTarget.type === 'avatar' ? 1 : 3 / 1}
                    round={cropTarget.type === 'avatar'}
                    fileName={`${cropTarget.type}.jpg`}
                    onCancel={closeCropper}
                    onComplete={handleCropDone}
                />
            )}
        </ModalForm>
    )
}
