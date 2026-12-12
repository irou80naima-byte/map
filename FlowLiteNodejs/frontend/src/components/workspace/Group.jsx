import { useEffect, useRef, useState } from 'react';
import { LuTrash2 } from 'react-icons/lu';
import { PiDotsThreeVertical, PiDotsThreeVerticalBold } from 'react-icons/pi';
import { NavLink } from 'react-router-dom';
import { colors } from '../colors';

const Group = ({ group, changeColor, deleteGroup, clearGroupInFlows }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const menuRef = useRef(null);
  const colorClass = colors[group.color]?.previewClass || 'bg-gray-400';

  const handleChangeColor = (event, color) => {
    event.stopPropagation();
    if (colors[color]) {
      changeColor(group.id, color);
      setShowMenu(false);
    }
  };

  const handleDelete = () => {
    deleteGroup(group.id);
    clearGroupInFlows?.(group.id);
    setShowMenu(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setShowMenu(false);
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  useEffect(() => {
    setSelectedColor(group.color || '');
  }, [group.color]);

  return (
    <div className='relative flex items-center gap-1'>
      <NavLink to={`group/${group.id}`} className={({ isActive }) => `flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2 transition hover:bg-gray-100 ${isActive ? 'bg-gray-100 font-medium text-gray-900' : 'text-gray-700'}`}>
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${colorClass}`} />
        <span className='truncate'>{group.name}</span>
      </NavLink>
      <button ref={menuRef} type='button' aria-label={`Options for ${group.name}`} aria-expanded={showMenu} className='rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900' onClick={() => setShowMenu((open) => !open)}>
        <PiDotsThreeVertical className='group-hover:hidden' />
        <PiDotsThreeVerticalBold className='hidden' />
      </button>
      {showMenu && (
        <div className='absolute right-0 top-9 z-40 w-36 rounded-lg border border-gray-200 bg-white p-2 shadow-lg'>
          <div className='grid grid-cols-4 gap-2 p-1'>
            {Object.entries(colors).map(([key, value]) => (
              <button key={key} type='button' aria-label={`Set workspace color ${key}`} className={`h-5 w-5 rounded-full ${value.previewClass} ${selectedColor === key ? 'ring-2 ring-gray-700 ring-offset-1' : ''}`} onClick={(event) => handleChangeColor(event, key)} />
            ))}
          </div>
          <div className='my-2 border-t border-gray-100' />
          <button type='button' onClick={handleDelete} className='flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs text-red-600 hover:bg-red-50'><LuTrash2 /> Delete workspace</button>
        </div>
      )}
    </div>
  );
};

export default Group;
