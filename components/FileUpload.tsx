// File upload component with drag-and-drop

import React, { useCallback, useState, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../app/contexts/AuthContext';
import {
    UPLOAD_PROGRESS_INTERVAL_MS,
    UPLOAD_PROGRESS_INCREMENT,
    REDIRECT_DELAY_MS,
    MAX_FILE_SIZE_BYTES,
    ACCEPTED_IMAGE_FORMATS,
} from '../app/lib/constants';

interface FileUploadProps {
    onUploadComplete: (file: File, preview: string) => void;
    maxSize?: number; // in bytes
    acceptedFormats?: string[];
}

const FileUpload: React.FC<FileUploadProps> = ({
    onUploadComplete,
    maxSize = MAX_FILE_SIZE_BYTES,
    acceptedFormats = ACCEPTED_IMAGE_FORMATS,
}) => {
    const { isAuthenticated } = useAuth();
    const [uploadState, setUploadState] = useState<{
        file: File | null;
        preview: string | null;
        progress: number;
        status: 'idle' | 'uploading' | 'completed' | 'error';
        error: string | null;
    }>({
        file: null,
        preview: null,
        progress: 0,
        status: 'idle',
        error: null,
    });
    const [isDragging, setIsDragging] = useState(false);
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

    /**
     * Process file: read as Base64 and simulate upload progress
     */
    const processFile = useCallback((file: File) => {
        // Block upload if not signed in
        if (!isAuthenticated) {
            setUploadState({
                file: null,
                preview: null,
                progress: 0,
                status: 'error',
                error: 'Please sign in to upload floor plans',
            });
            return;
        }

        // Start uploading state
        setUploadState({
            file,
            preview: null,
            progress: 0,
            status: 'uploading',
            error: null,
        });

        // Create FileReader to get Base64 string
        const reader = new FileReader();

        reader.onloadend = () => {
            const base64String = reader.result as string;

            // Clear any existing interval
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }

            // Simulate upload progress with setInterval
            let currentProgress = 0;
            progressIntervalRef.current = setInterval(() => {
                currentProgress += UPLOAD_PROGRESS_INCREMENT;

                if (currentProgress >= 100) {
                    // Progress complete
                    currentProgress = 100;
                    if (progressIntervalRef.current) {
                        clearInterval(progressIntervalRef.current);
                        progressIntervalRef.current = null;
                    }

                    // Update to completed state
                    setUploadState({
                        file,
                        preview: base64String,
                        progress: 100,
                        status: 'completed',
                        error: null,
                    });

                    // Call onComplete after REDIRECT_DELAY_MS
                    setTimeout(() => {
                        onUploadComplete(file, base64String);
                    }, REDIRECT_DELAY_MS);
                } else {
                    // Update progress
                    setUploadState(prev => ({
                        ...prev,
                        progress: currentProgress,
                    }));
                }
            }, UPLOAD_PROGRESS_INTERVAL_MS);
        };

        reader.onerror = () => {
            // Clear interval on error
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
                progressIntervalRef.current = null;
            }

            setUploadState({
                file: null,
                preview: null,
                progress: 0,
                status: 'error',
                error: 'Failed to read file',
            });
        };

        // Start reading file as Base64
        reader.readAsDataURL(file);
    }, [isAuthenticated, onUploadComplete]);

    /**
     * Handle file drop or selection
     */
    const onDrop = useCallback(
        (acceptedFiles: File[], rejectedFiles: any[]) => {
            setIsDragging(false);

            // Block upload if not signed in
            if (!isAuthenticated) {
                setUploadState({
                    file: null,
                    preview: null,
                    progress: 0,
                    status: 'error',
                    error: 'Please sign in to upload floor plans',
                });
                return;
            }

            // Handle rejected files
            if (rejectedFiles.length > 0) {
                const rejection = rejectedFiles[0];
                let errorMessage = 'Invalid file';

                if (rejection.errors[0]?.code === 'file-too-large') {
                    errorMessage = `File is too large. Maximum size is ${maxSize / 1024 / 1024}MB`;
                } else if (rejection.errors[0]?.code === 'file-invalid-type') {
                    errorMessage = 'Invalid file type. Please upload PNG or JPG images';
                }

                setUploadState({
                    file: null,
                    preview: null,
                    progress: 0,
                    status: 'error',
                    error: errorMessage,
                });
                return;
            }

            // Handle accepted file
            if (acceptedFiles.length > 0) {
                const file = acceptedFiles[0];
                processFile(file);
            }
        },
        [isAuthenticated, maxSize, processFile]
    );

    /**
     * Handle drag enter
     */
    const onDragEnter = useCallback(() => {
        setIsDragging(true);
    }, []);

    /**
     * Handle drag leave
     */
    const onDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        onDragEnter,
        onDragLeave,
        accept: acceptedFormats.reduce((acc, format) => ({ ...acc, [format]: [] }), {}),
        maxSize,
        multiple: false,
        disabled: !isAuthenticated, // Disable dropzone if not signed in
    });

    /**
     * Handle file input change (for click-to-browse)
     */
    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const file = files[0];

            // Validate file type
            if (!acceptedFormats.includes(file.type)) {
                setUploadState({
                    file: null,
                    preview: null,
                    progress: 0,
                    status: 'error',
                    error: 'Invalid file type. Please upload PNG or JPG images',
                });
                return;
            }

            // Validate file size
            if (file.size > maxSize) {
                setUploadState({
                    file: null,
                    preview: null,
                    progress: 0,
                    status: 'error',
                    error: `File is too large. Maximum size is ${maxSize / 1024 / 1024}MB`,
                });
                return;
            }

            processFile(file);
        }
    }, [acceptedFormats, maxSize, processFile]);

    // Render upload status
    if (uploadState.status === 'completed' && uploadState.preview) {
        return (
            <div className="upload">
                <div className="upload-status">
                    <div className="status-content">
                        <div className="status-icon">
                            <CheckCircle className="check" size={24} />
                        </div>
                        <h3>{uploadState.file?.name}</h3>
                        <div className="progress">
                            <div className="bar" style={{ width: '100%' }} />
                        </div>
                        <p className="status-text">Upload Complete</p>
                    </div>
                </div>
            </div>
        );
    }

    if (uploadState.status === 'uploading') {
        return (
            <div className="upload">
                <div className="upload-status">
                    <div className="status-content">
                        <div className="status-icon">
                            <Upload size={24} />
                        </div>
                        <h3>{uploadState.file?.name}</h3>
                        <div className="progress">
                            <div className="bar" style={{ width: `${uploadState.progress}%` }} />
                        </div>
                        <p className="status-text">Uploading... {uploadState.progress}%</p>
                    </div>
                </div>
            </div>
        );
    }

    // Render dropzone
    return (
        <div className="upload">
            <div
                {...getRootProps()}
                className={`dropzone ${isDragging || isDragActive ? 'is-dragging' : ''} ${!isAuthenticated ? 'is-disabled' : ''}`}
            >
                <input {...getInputProps({ onChange: handleFileChange })} className="drop-input" />
                <div className="drop-content">
                    <div className="drop-icon">
                        {uploadState.status === 'error' ? (
                            <AlertCircle size={24} />
                        ) : (
                            <Upload size={24} />
                        )}
                    </div>
                    {!isAuthenticated ? (
                        <>
                            <p style={{ color: '#ef4444' }}>Sign In Required</p>
                            <p className="help" style={{ color: '#ef4444' }}>
                                Please sign in to upload floor plans
                            </p>
                        </>
                    ) : uploadState.status === 'error' ? (
                        <>
                            <p style={{ color: '#ef4444' }}>Upload Failed</p>
                            <p className="help" style={{ color: '#ef4444' }}>
                                {uploadState.error}
                            </p>
                        </>
                    ) : isDragging || isDragActive ? (
                        <>
                            <p>Drop your floor plan here</p>
                            <p className="help">Release to upload</p>
                        </>
                    ) : (
                        <>
                            <p>Drag & drop your floor plan</p>
                            <p className="help">or click to browse (PNG, JPG, max {maxSize / 1024 / 1024}MB)</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FileUpload;

