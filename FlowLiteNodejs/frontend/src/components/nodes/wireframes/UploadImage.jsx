import { useEffect, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { DEFAULT_UPLOAD_IMAGE_URL, getUploadImageUrl } from './uploadImageConfig';
import './UploadImage.css';

const UploadImage = ({ data = {}, selected }) => {
  const preview = Boolean(data.preview);
  const src = getUploadImageUrl(data) || (preview ? DEFAULT_UPLOAD_IMAGE_URL : '');
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
  }, [src]);

  const stopFlow = (event) => event.stopPropagation();

  return (
    <>
      <div className={`upload-image-node${selected ? ' is-selected' : ''}${preview ? ' is-preview' : ''}`}>
        <div className='upload-image-header'>
          <span className='upload-image-icon' aria-hidden='true'>▧</span>
          <div className='upload-image-heading'>
            <strong>Upload Image</strong>
            <span>Content</span>
          </div>
          <span className='upload-image-type'>IMAGE</span>
        </div>
        <div className='upload-image-frame'>
          {src && !loadError ? (
            <a
              className='upload-image-link'
              href={src}
              target='_blank'
              rel='noreferrer'
              aria-label='Open source image in a new tab'
              onPointerDown={stopFlow}
              onClick={stopFlow}
            >
              <img
                className='upload-image-preview'
                src={src}
                alt='Uploaded image preview'
                draggable='false'
                onError={() => setLoadError(true)}
              />
            </a>
          ) : (
            <div className='upload-image-placeholder' role='status'>
              <span className='upload-image-placeholder-icon' aria-hidden='true'>▧</span>
              <strong>{loadError ? 'Image could not be loaded' : 'Add an image URL'}</strong>
              <span>{loadError ? 'Check the link in the Label field' : 'Paste a public image URL in Label'}</span>
            </div>
          )}
        </div>
        <div className='upload-image-footer'>
          <span className='upload-image-footer-dot' aria-hidden='true' />
          <span>{loadError ? 'Source unavailable' : src ? 'Image preview' : 'Waiting for source'}</span>
          {src && !loadError && <span className='upload-image-open-hint'>Open image ↗</span>}
        </div>
      </div>
      {!preview && (
        <>
          <Handle type='target' position={Position.Left} className='upload-image-handle' />
          <Handle type='source' position={Position.Right} className='upload-image-handle' />
        </>
      )}
    </>
  );
};

export default UploadImage;
