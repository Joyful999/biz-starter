import { test } from 'node:test'
import assert from 'node:assert/strict'
import { v2 as cloudinary } from 'cloudinary'
import { uploadBusinessLogo } from './cloudinary.js'

test('logo upload reports missing Cloudinary configuration', () => {
  const previous = process.env.CLOUDINARY_URL
  delete process.env.CLOUDINARY_URL
  try {
    assert.throws(() => uploadBusinessLogo(Buffer.from('image'), 'user-1'), error => error.status === 503)
  } finally {
    if (previous === undefined) delete process.env.CLOUDINARY_URL
    else process.env.CLOUDINARY_URL = previous
  }
})

test('logo upload streams the image and returns its secure URL', async () => {
  const previousUrl = process.env.CLOUDINARY_URL
  const previousUpload = cloudinary.uploader.upload_stream
  const image = Buffer.from('image')
  process.env.CLOUDINARY_URL = 'cloudinary://test:test@demo'
  cloudinary.uploader.upload_stream = (_options, callback) => ({
    end(buffer) {
      assert.equal(buffer, image)
      callback(null, { secure_url: 'https://res.cloudinary.com/demo/image/upload/logo.png' })
    },
  })
  try {
    assert.equal(await uploadBusinessLogo(image, 'user-1'), 'https://res.cloudinary.com/demo/image/upload/logo.png')
  } finally {
    cloudinary.uploader.upload_stream = previousUpload
    if (previousUrl === undefined) delete process.env.CLOUDINARY_URL
    else process.env.CLOUDINARY_URL = previousUrl
  }
})
