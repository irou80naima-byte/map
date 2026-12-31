import { useEffect, useState } from 'react';
import { LuTrash } from 'react-icons/lu';
import { colors } from '../colors';
import nodesTypes from '../nodes';
import { DEFAULT_UPLOAD_IMAGE_URL, getUploadImageUrl } from '../nodes/wireframes/uploadImageConfig';

const NodeEdit = ({ node, updateNode, deleteElements }) => {
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [url, setUrl] = useState('');
  const [nodeGroup, setNodeGroup] = useState(null);
  const isUploadImage = node?.type === 'uploadImage';

  const handleColorChange = (color) => {
    setSelectedColor(color);
    updateNode(node.id, { color });
  };

  const handleLabelChange = (event) => {
    const value = event.target.value;
    setLabel(value);
    updateNode(node.id, isUploadImage
      ? { label: value, url: url || getUploadImageUrl(node.data) || DEFAULT_UPLOAD_IMAGE_URL }
      : { label: value });
  };

  const handleDescriptionChange = (event) => {
    const value = event.target.value;
    setDescription(value);
    updateNode(node.id, { description: value });
  };

  const handleUrlChange = (event) => {
    const value = event.target.value;
    setUrl(value);
    updateNode(node.id, { url: value, ...(isUploadImage ? { imageError: false, imageErrorSrc: '', imgWidth: 0, imgHeight: 0 } : {}) });
  };

  const handleDeleteNode = () => {
    deleteElements({ nodes: [{ id: node.id }] });
  };

  useEffect(() => {
    if (node?.data) {
      const legacyImageUrl = isUploadImage ? getUploadImageUrl({ label: node.data.label }) : '';
      setLabel(isUploadImage
        ? (legacyImageUrl ? 'Upload Image' : node.data.label || 'Upload Image')
        : node.data.label || '');
      setDescription(node.data.description || '');
      setSelectedColor(node.data.color || '');
      setUrl(node.data.url || legacyImageUrl || (isUploadImage ? DEFAULT_UPLOAD_IMAGE_URL : ''));
    }

    if (nodesTypes[node?.type]) setNodeGroup(nodesTypes[node.type].group);
  }, [node, isUploadImage]);

  return (
    <div className='flex flex-col gap-4 p-4'>
      <div>
        <label htmlFor='node-label' className='mb-2 block text-sm font-medium text-gray-900'>Label</label>
        <textarea
          id='node-label'
          rows={3}
          value={label || ''}
          onChange={handleLabelChange}
          className='block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500'
        />
      </div>

      <div>
        <label htmlFor='node-description' className='mb-2 block text-sm font-medium text-gray-900'>Description</label>
        <textarea
          id='node-description'
          rows={3}
          value={description || ''}
          onChange={handleDescriptionChange}
          placeholder='Add a description...'
          className='block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500'
        />
      </div>

      {nodeGroup === 'wireframe' && (
        <div>
          <label htmlFor='node-url' className='mb-2 block text-sm font-medium text-gray-900'>Url</label>
          <input
            id='node-url'
            type='text'
            value={url || ''}
            onChange={handleUrlChange}
            spellCheck={false}
            className='block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500'
          />
        </div>
      )}

      <div>
        <label className='mb-2 block text-sm font-medium text-gray-900'>Color</label>
        <div className='flex items-center gap-1'>
          {Object.keys(colors).map((color) => (
            <button
              key={color}
              type='button'
              aria-label={`Set node color to ${color}`}
              onClick={() => handleColorChange(color)}
              className={`h-5 w-5 rounded bg-${color}-400 hover:bg-${color}-500 ${selectedColor === color ? 'border-2 border-white ring-2 ring-gray-300' : ''}`}
            />
          ))}
        </div>
      </div>

      <div>
        <button type='button' className='rounded border bg-white px-2 py-1.5 hover:bg-gray-100' onClick={handleDeleteNode} aria-label='Delete node'>
          <LuTrash />
        </button>
      </div>
    </div>
  );
};

export default NodeEdit;
