
const multer = require('multer');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');

const uploadDirectory = path.resolve(
  __dirname, '../../uploads'
);

const allowedTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 7,
    fieldSize: 4096,
    parts: 9
  },

  fileFilter: (req, file, callback) => {
    if (!allowedTypes[file.mimetype]) {
      return callback(
        new Error('Only JPEG, PNG and WebP images are allowed')
      );
    }

    callback(null, true);
  }
}).single('profile_picture');

function detectImageType(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    )
  ) {
    return 'image/png';
  }

  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

function uploadPicture(req, res, next) {
  upload(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.code === 'LIMIT_FILE_SIZE'
          ? 'Profile picture must not exceed 2 MB'
          : 'Invalid upload. Use one JPEG, PNG or WebP image and valid employee fields.'
      });
    }

    if (req.file) {
      const detectedType = detectImageType(req.file.buffer);

      if (
        !detectedType ||
        detectedType !== req.file.mimetype
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or unsupported image content'
        });
      }
    }

    next();
  });
}

async function savePicture(file) {
  if (!file) return '';

  await fs.mkdir(uploadDirectory, {
    recursive: true
  });

  const filename =
    crypto.randomUUID() + allowedTypes[file.mimetype];

  await fs.writeFile(
    path.join(uploadDirectory, filename),
    file.buffer,
    { flag: 'wx' }
  );

  return `/uploads/${filename}`;
}

async function removePicture(picturePath) {
  if (
    typeof picturePath !== 'string' ||
    !/^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(
      picturePath
    )
  ) {
    return;
  }

  const filename = path.basename(picturePath);

  try {
    await fs.unlink(
      path.join(uploadDirectory, filename)
    );
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('Profile picture cleanup failed:', error.code);
    }
  }
}

module.exports = {
  uploadPicture,
  savePicture,
  removePicture
};
