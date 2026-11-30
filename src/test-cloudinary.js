import cloudinary from './config/cloudinary.js';

const testCloudinary = async () => {
  try {
    const result = await cloudinary.api.ping();

    console.log('Cloudinary connected successfully');
    console.log(result);
  } catch (error) {
    console.error('Cloudinary connection failed:', {
      message: error.error?.message || error.message,
      status: error.error?.http_code || error.http_code,
    });
  }
};

testCloudinary();