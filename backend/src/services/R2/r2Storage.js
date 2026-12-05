import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import s3 from "../../config/s3Client.js";
import path from "path";

class R2Storage {
    static uploadToBucket = async (storageKey, buffer, mimeType) => {
        await s3.send(new PutObjectCommand({
            Bucket: process.env.BUCKET_NAME,
            Key: storageKey,
            Body: buffer,
            ContentType: mimeType
        }));
    };

    static deleteBucketContent = async (storageKey) => {
        await s3.send(new DeleteObjectCommand({
            Bucket: process.env.BUCKET_NAME,
            Key: storageKey
        }));
    };
}

export default R2Storage;