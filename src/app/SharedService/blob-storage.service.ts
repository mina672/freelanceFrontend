import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { ContainerClient } from '@azure/storage-blob';






@Injectable({
  providedIn: 'root'
})
export class BlobStorageService {
  private sasUrl = environment.SasUrl;
  constructor() { }
  private getContainerClient() {
    return new ContainerClient(this.sasUrl);
  }

  async uploadFile(containerName: string, file: File): Promise<string> {
    try {
      const containerClient = this.getContainerClient();

      const uniqueFileName = file.name;
      const blockBlobClient = containerClient.getBlockBlobClient(uniqueFileName);

      await blockBlobClient.uploadData(file, {
        blobHTTPHeaders: { 
          blobContentType: file.type,
          blobCacheControl: 'public, max-age=86400' 
        }
      });

      return blockBlobClient.url; 
    } catch (error) {
      console.error('Error uploading file:', error);
      console.error('SAS URL permissions may be insufficient. Need write permissions (sp=w or sp=rwdlacupiytfx)');
      throw new Error(`Failed to upload file: ${file.name}. Check SAS URL permissions.`);
    }
  }

  // 📥 List files
  async listFiles(containerName: string): Promise<string[]> {
    try {
      const containerClient = this.getContainerClient();
      const urls: string[] = [];

      for await (const blob of containerClient.listBlobsFlat()) {
        urls.push(`${containerClient.url}/${blob.name}`);
      }

      return urls;
    } catch (error) {
      console.error('Error listing files:', error);
      return [];
    }
  }

  async deleteFile(containerName: string, fileName: string): Promise<void> {
    try {
      const containerClient = this.getContainerClient();
      const blockBlobClient = containerClient.getBlockBlobClient(fileName);
      await blockBlobClient.delete();
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new Error(`Failed to delete file: ${fileName}`);
    }
  }


}
