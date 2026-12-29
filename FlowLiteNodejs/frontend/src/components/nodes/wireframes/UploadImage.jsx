import { useRef } from 'react';
import { Handle, NodeResizeControl, Position, useReactFlow } from '@xyflow/react';
import { LuImagePlus } from 'react-icons/lu';
import Browser from './Browser';
import { Footer, UploadImageHero } from './sections';
import { getUploadImageUrl } from './uploadImageConfig';
import './UploadImage.css';

const stopFlow = (event) => event.stopPropagation();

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

  const heading = 'Upload Image';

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

  // The palette shows a wireframe thumbnail; the canvas node keeps its own card.
  if (preview) {
    return (
      <Browser data={data}>
        <UploadImageHero />
        <Footer />
      </Browser>
    );
  }

  return (
    <>
      <div
        ref={cardRef}
        className={`upload-image-card${selected ? ' is-selected' : ''}`}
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

        </div>

        <div className='upload-image-footer'>
          {showImage ? (
            <a
              className='upload-image-button nodrag nopan'
              href={src}
              target='_blank'
              rel='noreferrer'
              onPointerDown={stopFlow}
              onClick={stopFlow}
              aria-label='image'
            >
              <span className='upload-image-button-plus' aria-hidden='true'>+</span>
              image
            </a>
          ) : (
            <span
              className='upload-image-button is-disabled'
              role='img'
              aria-label='image'
              aria-disabled='true'
            >
              <span className='upload-image-button-plus' aria-hidden='true'>+</span>
              image
            </span>
          )}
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
