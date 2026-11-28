import { useState } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import { getCroppedFile } from '../../utils/cropImage';
import '../../styles/imageCropper.css';

export default function ImageCropper({ image, aspect = 1, round = false, fileName, onCancel, onComplete }) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedPixels, setCroppedPixels] = useState(null);
    const [working, setWorking] = useState(false);

    const handleApply = async () => {
        if (!croppedPixels) return;
        setWorking(true);
        try {
            const file = await getCroppedFile(image, croppedPixels, fileName);
            onComplete(file);
        } finally {
            setWorking(false);
        }
    };

    return createPortal(
        <div className="cropper-overlay">
            <div className="cropper-box">
                <div className="cropper-area">
                    <Cropper
                        image={image}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspect}
                        cropShape={round ? 'round' : 'rect'}
                        showGrid={!round}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={(_, pixels) => setCroppedPixels(pixels)}
                    />
                </div>

                <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="cropper-zoom"
                    aria-label="Zoom"
                />

                <div className="cropper-actions">
                    <button type="button" onClick={onCancel} disabled={working}>Cancel</button>
                    <button type="button" onClick={handleApply} disabled={working}>
                        {working ? 'Cropping...' : 'Apply'}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}