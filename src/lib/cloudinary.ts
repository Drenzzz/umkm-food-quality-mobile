const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string


export class CloudinaryUploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "CloudinaryUploadError"
  }
}


export async function uploadImageToCloudinary(imageBlob: Blob): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new CloudinaryUploadError(
      "Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET."
    )
  }

  const formData = new FormData()
  formData.append("file", imageBlob)
  formData.append("upload_preset", UPLOAD_PRESET)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  )

  if (!response.ok) {
    const text = await response.text().catch(() => "")
    throw new CloudinaryUploadError(`Cloudinary upload failed (${response.status}): ${text}`)
  }

  const payload = (await response.json()) as { secure_url?: string }
  if (!payload.secure_url) {
    throw new CloudinaryUploadError("Cloudinary response did not include a secure_url")
  }

  return payload.secure_url
}


export function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteString = atob(base64)
  const buffer = new Uint8Array(byteString.length)
  for (let i = 0; i < byteString.length; i++) {
    buffer[i] = byteString.charCodeAt(i)
  }
  return new Blob([buffer], { type: mimeType })
}
