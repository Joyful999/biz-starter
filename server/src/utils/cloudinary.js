import { v2 as cloudinary } from 'cloudinary'
import { randomUUID } from 'node:crypto'
import { ApiError } from './ApiError.js'

export function uploadBusinessLogo(buffer, userId) {
  if (!process.env.CLOUDINARY_URL) throw new ApiError(503, 'Logo uploads are not configured yet.')
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: 'bizstarter/business-logos',
      public_id: `${userId}-${randomUUID()}`,
      resource_type: 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
    }, (error, result) => {
      if (error) return reject(error)
      if (!result?.secure_url) return reject(new Error('Cloudinary did not return a secure logo URL'))
      resolve(result.secure_url)
    })
    stream.end(buffer)
  })
}
