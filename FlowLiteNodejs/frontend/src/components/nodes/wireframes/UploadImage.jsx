import { useRef } from 'react';
import { Handle, NodeResizeControl, Position, useReactFlow } from '@xyflow/react';
import { LuImagePlus } from 'react-icons/lu';
import { getUploadImageUrl } from './uploadImageConfig';
import './UploadImage.css';

const stopFlow = (event) => event.stopPropagation();

const Sparkle = () => (
  <svg className='upload-image-status-icon' viewBox='0 0 24 24' aria-hidden='true'>
    <path d='M12 2l1.6 7.2L21 12l-7.4 2.8L12 22l-1.6-7.2L3 12l7.4-2.8z' />
  </svg>
);

const UploadImage = ({ id, data = {}, selected }) => {
  const { setNodes } = useReactFlow();
  const cardRef = useRef(null);
  const adjustedForRef = useRef('');
  const preview = Boolean(data.preview);
  const src = getUploadImageUrl(data);
  const failed = Boolean(data.preview ? false : src && data.imageError && data.imageErrorSrc === src);

  const naturalWidth = Number(data.imgWidth) || 0;
  const naturalHeight = Number(data.imgHeight) || 0;
  const ratio = naturalWidth && naturalHeight ? naturalWidth / naturalHeight : 4 / 3;

  const heading = data.title || (data.label && !/^https?:\/\//i.test(data.label) ? data.label : 'Upload Image');
  const status = data.status || 'Connecting';
  const handle = data.handle || '@sienna32';
  const timeLabel = data.timeLabel || '12m ago';
  const buttonLabel = data.buttonLabel || 'Add member';

  const handleImageLoad = (event) => {
    const img = event.currentTarget;
    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;
    if (!naturalW || !naturalH || preview) return;

    const adjustmentKey = `${src}|${naturalW}x${naturalH}`;
    if (adjustedForRef.current === adjustmentKey) return;
    adjustedForRef.current = adjustmentKey;

    const card = cardRef.current;
    const media = card?.querySelector('.upload-image-media');
    const footer = card?.querySelector('.upload-image-footer');
    const alreadyStored = Number(data.imgWidth) === naturalW && Number(data.imgHeight) === naturalH;

    if (!alreadyStored) {
      setNodes((nodes) => nodes.map((node) => (
        node.id === id
          ? { ...node, data: { ...node.data, imgWidth: naturalW, imgHeight: naturalH, imageError: false, imageErrorSrc: '' } }
          : node
      )));
    }

    if (!card || !media || !alreadyStored) return;

    const computed = window.getComputedStyle(card);
    const paddingX = parseFloat(computed.paddingLeft) + parseFloat(computed.paddingRight);
    const paddingY = parseFloat(computed.paddingTop) + parseFloat(computed.paddingBottom);
    const gap = parseFloat(computed.rowGap) || 0;
    const mediaWidth = Math.max(0, media.clientWidth || card.clientWidth - paddingX);
    const mediaHeight = Math.round(mediaWidth / (naturalW / naturalH));
    const desiredHeight = Math.round(paddingY + mediaHeight + gap + (footer ? footer.offsetHeight : 0));

    if (Math.abs(desiredHeight - card.clientHeight) > 4) {
      setNodes((nodes) => nodes.map((node) => (
        node.id === id
          ? { ...node, style: { ...node.style, width: node.style?.width ?? card.clientWidth, height: desiredHeight } }
          : node
      )));
    }
  };

  const handleImageError = () => {
    if (preview || adjustedForRef.current === `error|${src}`) return;
    adjustedForRef.current = `error|${src}`;
    setNodes((nodes) => nodes.map((node) => (
      node.id === id
        ? { ...node, data: { ...node.data, imageError: true, imageErrorSrc: src, imgWidth: 0, imgHeight: 0 } }
        : node
    )));
  };

  const showImage = Boolean(src && !failed);

  return (
    <>
      <div
        ref={cardRef}
        className={`upload-image-card${selected ? ' is-selected' : ''}${preview ? ' is-preview' : ''}`}
        style={{ '--ui-ratio': ratio }}
        aria-label={heading || 'Image'}
      >
        <div className='upload-image-media'>
          {showImage ? (
            <img
              className='upload-image-preview'
              src={src}
              alt={heading || 'Image'}
              draggable='false'
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          ) : (
            <div className='upload-image-placeholder' role='img' aria-label={failed ? 'Image failed to load' : 'No image uploaded'}>
              <LuImagePlus className='upload-image-placeholder-icon' aria-hidden='true' />
              <span>{failed ? 'Image unavailable' : 'Upload Image'}</span>
            </div>
          )}

          <div className='upload-image-overlay'>
            <div className='upload-image-title'>{heading}</div>
            <div className='upload-image-status'><Sparkle /><span>{status}</span></div>
          </div>
        </div>

        <div className='upload-image-footer'>
          <div className='upload-image-user'>
            <span className='upload-image-avatar'>
              {showImage ? (
                <img src={src} alt='' draggable='false' onError={handleImageError} />
              ) : (
                <span className='upload-image-avatar-fallback'><LuImagePlus aria-hidden='true' /></span>
              )}
              <span className='upload-image-online-dot' aria-hidden='true' />
            </span>
            <span className='upload-image-meta'>
              <strong>{handle}</strong>
              <small>{timeLabel}</small>
            </span>
          </div>
          <span
            className='upload-image-button nodrag nopan'
            onPointerDown={stopFlow}
            role='img'
            aria-label={buttonLabel}
          >
            <span className='upload-image-button-plus' aria-hidden='true'>+</span>
            {buttonLabel}
          </span>
        </div>
      </div>

      {!preview && (
        <>
          <Handle type='target' position={Position.Left} className='upload-image-handle' />
          <Handle type='source' position={Position.Right} className='upload-image-handle' />
          <NodeResizeControl
            position='bottom-right'
            minWidth={170}
            minHeight={170}
            keepAspectRatio={Boolean(naturalWidth && naturalHeight)}
            isVisible={selected}
            className='upload-image-resize-control'
          />
        </>
      )}
    </>
  );
};

export default UploadImage;
