const createImage = (url) =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = url;
    });

export async function getCroppedFile(imageSrc, pixelCrop, fileName = 'cropped.jpg', maxWidth = 1600) {
    const image = await createImage(imageSrc);

    // don't upload huge images: limit the width
    const scale = Math.min(1, maxWidth / pixelCrop.width);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pixelCrop.width * scale);
    canvas.height = Math.round(pixelCrop.height * scale);

    const ctx = canvas.getContext('2d');
    ctx.drawImage(
        image,
        pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
        0, 0, canvas.width, canvas.height
    );

    return new Promise((resolve) => {
        canvas.toBlob(
            (blob) => resolve(new File([blob], fileName, { type: 'image/jpeg' })),
            'image/jpeg',
            0.9
        );
    });
}