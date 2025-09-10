import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseServiceKey);

export class SupabaseService {
  /**
   * Download file from Supabase Storage
   */
  static async downloadFile(filePath: string): Promise<ArrayBuffer> {
    try {
      // First try to get a signed URL for the file
      const { data: urlData, error: urlError } = await supabase.storage
        .from('uploads')
        .createSignedUrl(filePath, 3600); // 1 hour expiry

      if (urlError || !urlData?.signedUrl) {
        throw new Error(`Failed to get signed URL: ${urlError?.message || 'Unknown error'}`);
      }

      // Download the file using the signed URL
      const response = await axios.get(urlData.signedUrl, {
        responseType: 'arraybuffer',
        timeout: 60000, // 1 minute timeout
      });

      return response.data;
    } catch (error) {
      console.error('Error downloading file from Supabase:', error);
      throw new Error(`Failed to download file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get file metadata from Supabase Storage
   */
  static async getFileMetadata(filePath: string) {
    try {
      const { data, error } = await supabase.storage
        .from('uploads')
        .list('', {
          search: filePath.split('/').pop(), // Get filename from path
          limit: 1,
        });

      if (error) {
        throw new Error(`Failed to get file metadata: ${error.message}`);
      }

      return data?.[0] || null;
    } catch (error) {
      console.error('Error getting file metadata:', error);
      throw new Error(`Failed to get file metadata: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if file exists in Supabase Storage
   */
  static async fileExists(filePath: string): Promise<boolean> {
    try {
      const metadata = await this.getFileMetadata(filePath);
      return !!metadata;
    } catch {
      return false;
    }
  }

  /**
   * Delete file from Supabase Storage
   */
  static async deleteFile(filePath: string): Promise<boolean> {
    try {
      const { error } = await supabase.storage
        .from('uploads')
        .remove([filePath]);

      if (error) {
        console.error('Error deleting file:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  /**
   * Get signed URL for file download
   */
  static async getSignedUrl(filePath: string, expiresIn = 3600): Promise<string> {
    try {
      const { data, error } = await supabase.storage
        .from('uploads')
        .createSignedUrl(filePath, expiresIn);

      if (error || !data?.signedUrl) {
        throw new Error(`Failed to create signed URL: ${error?.message || 'Unknown error'}`);
      }

      return data.signedUrl;
    } catch (error) {
      console.error('Error creating signed URL:', error);
      throw new Error(`Failed to create signed URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}