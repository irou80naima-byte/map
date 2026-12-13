import { Handle, NodeResizeControl, Position } from '@xyflow/react';
import { getUploadImageUrl } from './uploadImageConfig';
import './UploadImage.css';

const UploadImage = ({ data = {}, selected }) => {
  const preview = Boolean(data.preview);
  const src = getUploadImageUrl(data);

  return (
    <>
      <div className={`upload-image-node${selected ? ' is-selected' : ''}${preview ? ' is-preview' : ''}`} aria-label={data.label || 'Image'}>
        {src && (
          <img
            className='upload-image-preview'
            src={src}
            alt={data.label || 'Image'}
            draggable='false'
          />
        )}
      </div>
      {!preview && (
        <>
          <Handle type='target' position={Position.Left} className='upload-image-handle' />
          <Handle type='source' position={Position.Right} className='upload-image-handle' />
          <NodeResizeControl
            position='bottom-right'
            minWidth={120}
            minHeight={90}
            isVisible={selected}
            className='upload-image-resize-control'
          />
        </>
      )}
    </>
  );
};

export default UploadImage;
