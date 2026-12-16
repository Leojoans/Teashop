
import cloudinary from "../config/cloudinary.js";

export const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `tea-shop/${folder}`,
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (imageUrl) => {
  if (!imageUrl || !imageUrl.includes("res.cloudinary.com")) {
    return;
  }

  try {
    const url = new URL(imageUrl);
    const parts = url.pathname.split("/");

    const uploadIndex = parts.indexOf("upload");

    if (uploadIndex === -1) return;

    const publicIdParts = parts.slice(uploadIndex + 1);

    // Remove Cloudinary version segment, e.g. v123456789
    if (/^v\d+$/.test(publicIdParts[0])) {
      publicIdParts.shift();
    }

    const lastIndex = publicIdParts.length - 1;

    // Remove file extension
    publicIdParts[lastIndex] = publicIdParts[lastIndex].replace(
      /\.[^.]+$/,
      ""
    );

    const publicId = decodeURIComponent(
      publicIdParts.join("/")
    );

    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
  } catch (error) {
    console.error("Cloudinary deletion failed:", error.message);
  }
};
