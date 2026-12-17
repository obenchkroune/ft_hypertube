import { uploadedPictureSchema } from "#/lib/user-fields";

export const pictureTypes = ["image/jpeg", "image/png", "image/webp"];

export async function readProfilePicture(file: File) {
	if (!pictureTypes.includes(file.type) || file.size > 5 * 1024 * 1024)
		return null;
	return createImageBitmap(file);
}

export function encodePicture(canvas: HTMLCanvasElement) {
	for (const quality of [0.85, 0.7, 0.5]) {
		const picture = canvas.toDataURL("image/jpeg", quality);
		if (uploadedPictureSchema.safeParse(picture).success) return picture;
	}
	return null;
}
