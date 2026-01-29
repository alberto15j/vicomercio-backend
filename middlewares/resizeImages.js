// middlewares/resizeImages.js
import sharp from "sharp";
import fs from "fs";
import path from "path";

export const resizeImages = async (req, res, next) => {
  try {
    // Si no hay imágenes, continuar
    if (!req.files || req.files.length === 0) return next();

    // Procesar cada imagen
    const tasks = req.files.map(async (file) => {
      const originalPath = file.path;
      const resizedPath = originalPath.replace(/(\.[\w\d_-]+)$/i, "-resized.jpg");

      await sharp(originalPath)
        .resize(500, 500, { fit: "cover" }) // cuadrada sin deformar
        .jpeg({ quality: 80 })
        .toFile(resizedPath);

      fs.unlinkSync(originalPath); // borrar original

      // actualizar archivo final
      file.path = resizedPath;
      file.filename = path.basename(resizedPath);
    });

    await Promise.all(tasks);

    next();
  } catch (error) {
    console.error("Error redimensionando imágenes:", error);
    res.status(500).json({ message: "Error al procesar imágenes" });
  }
};
