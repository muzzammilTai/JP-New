import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dxbgqvipy',
  api_key: process.env.CLOUDINARY_API_KEY || '934641175522862',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'utZYJ49uKR3WyVUMkLYGTtKV0ts',
});

export default cloudinary;
