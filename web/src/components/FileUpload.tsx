import React, { useState, useRef, DragEvent } from 'react';
import { validateWADFile, extractWADInfo, formatFileSize } from '@/utils/wadValidator';
import { readFileAsArrayBuffer, generateId } from '@/utils/helpers';
import { addWAD } from '@/services/database';
import { getWADValidationGuidance, getWADValidationWarningGuidance, getStorageErrorGuidance } from '@/utils/errorMessages';
import { ErrorDisplay } from './ErrorDisplay';
import type { WADFile } from '@/types';
import type { ErrorGuidance } from '@/utils/errorMessages';

interface FileUploadProps {
  onUploadComplete?: (wad: WADFile) => void;
  onError?: (error: string) => void;
  onShowHelp?: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onUploadComplete, onError, onShowHelp }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [errorGuidance, setErrorGuidance] = useState<ErrorGuidance | null>(null);
  const [warningGuidance, setWarningGuidance] = useState<ErrorGuidance | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    await processFiles(files);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    await processFiles(files);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const processFiles = async (files: File[]) => {
    const wadFiles = files.filter(file => 
      file.name.toLowerCase().endsWith('.wad')
    );

    if (wadFiles.length === 0) {
      onError?.('Please select WAD files (.wad extension)');
      return;
    }

    for (const file of wadFiles) {
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(`Reading ${file.name}...`);
    setErrorGuidance(null);
    setWarningGuidance(null);

    try {
      // Read file
      const buffer = await readFileAsArrayBuffer(file);
      
      setUploadProgress(`Validating ${file.name}...`);
      
      // Validate WAD
      const validation = validateWADFile(buffer);
      
      if (!validation.valid) {
        // Get user-friendly error guidance
        const firstError = validation.errors[0];
        const guidance = getWADValidationGuidance(firstError);
        setErrorGuidance(guidance);
        throw new Error(firstError);
      }

      // Extract info
      const info = extractWADInfo(buffer);
      
      setUploadProgress(`Storing ${file.name}...`);
      
      // Create WAD object
      const wad: WADFile = {
        id: generateId('wad'),
        name: file.name,
        size: file.size,
        type: info.header.type,
        uploadedAt: new Date(),
        data: buffer,
        header: info.header,
        lumps: info.lumps,
        validated: true,
      };

      // Store in database
      try {
        await addWAD(wad);
      } catch (dbError) {
        // Handle storage errors with guidance
        const errorMsg = dbError instanceof Error ? dbError.message : 'Storage error';
        const guidance = getStorageErrorGuidance(errorMsg);
        setErrorGuidance(guidance);
        throw dbError;
      }
      
      setUploadProgress('');
      setIsUploading(false);
      
      // Show warnings if any
      if (validation.warnings.length > 0) {
        console.warn('WAD validation warnings:', validation.warnings);
        // Show user-friendly warning for the first warning
        const firstWarning = validation.warnings[0];
        const guidance = getWADValidationWarningGuidance(firstWarning);
        setWarningGuidance(guidance);
      }
      
      onUploadComplete?.(wad);
    } catch (error) {
      setIsUploading(false);
      setUploadProgress('');
      const errorMsg = error instanceof Error ? error.message : 'Failed to process file';
      onError?.(errorMsg);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="file-upload">
      {errorGuidance && (
        <ErrorDisplay
          guidance={errorGuidance}
          onDismiss={() => setErrorGuidance(null)}
          onHelp={onShowHelp}
        />
      )}

      {warningGuidance && (
        <ErrorDisplay
          guidance={warningGuidance}
          onDismiss={() => setWarningGuidance(null)}
          onHelp={onShowHelp}
        />
      )}

      <div
        className={`upload-area ${isDragging ? 'dragging' : ''} ${isUploading ? 'uploading' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={!isUploading ? handleBrowseClick : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".wad"
          multiple
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        {isUploading ? (
          <div className="upload-status">
            <div className="spinner"></div>
            <p>{uploadProgress}</p>
          </div>
        ) : (
          <div className="upload-prompt">
            <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <h3>Drop WAD files here</h3>
            <p>or click to browse</p>
            <p className="hint">Supported formats: .wad (IWAD or PWAD)</p>
          </div>
        )}
      </div>

      <div className="upload-info">
        <h4>Supported Files</h4>
        <ul>
          <li><strong>IWAD</strong> - Complete game data files (DOOM, DOOM II, etc.)</li>
          <li><strong>PWAD</strong> - Mod files that add or replace game content</li>
        </ul>
        <p className="size-limit">Maximum file size: 100MB</p>
      </div>
    </div>
  );
};
