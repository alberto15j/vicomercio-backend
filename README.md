# Backend tienda

1. Clona/copiar el contenido en tu máquina.
2. Crear archivo .env con MONGO_URI, PORT, JWT_SECRET.
3. npm install
4. npm run dev
5. Crear carpeta uploads/ en la raíz.
6. Probar endpoints en http://localhost:5000/api/... 

Notas:
- Simulación de pagos activada: usa paymentMethod: 'simulado' para marcar orden como pagada automáticamente.
- Para producción: configurar email y almacenamiento de imágenes (S3 / Cloudinary).
- Para evitar oversell: usar transacciones de MongoDB o findOneAndUpdate con $inc y stock: {$gte: qty}.
