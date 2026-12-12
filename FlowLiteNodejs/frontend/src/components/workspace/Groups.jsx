import { useEffect, useRef, useState } from 'react';
import { PiPlusBold, PiXBold } from 'react-icons/pi';
import Group from './Group';

const Groups = ({ groups, addGroup, changeColor, deleteGroup, clearGroupInFlows }) => {
  const [newGroupName, setNewGroupName] = useState('');
  const [formActive, setFormActive] = useState(false);
  const formNameRef = useRef(null);

  const handleAddGroup = () => {
    const name = newGroupName.trim();
    if (!name) return;
    addGroup(name);
    setFormActive(false);
    setNewGroupName('');
  };

  const handleCancel = () => {
    setFormActive(false);
    setNewGroupName('');
  };

  useEffect(() => {
    if (formActive) formNameRef.current?.focus();
  }, [formActive]);

  return (
    <section>
      <div className='px-3 pb-2 text-xs font-medium text-gray-500'>Workspace</div>
      <div className='space-y-1'>
        {groups.map((group) => <Group key={group.id} group={group} changeColor={changeColor} deleteGroup={deleteGroup} clearGroupInFlows={clearGroupInFlows} />)}
      </div>

      {formActive && (
        <div className='mt-2 flex overflow-hidden rounded-lg border border-gray-200 bg-white'>
          <input ref={formNameRef} aria-label='Workspace name' className='min-w-0 flex-1 px-3 py-2 text-sm outline-none' value={newGroupName} onChange={(event) => setNewGroupName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') handleAddGroup(); if (event.key === 'Escape') handleCancel(); }} />
          <button type='button' onClick={handleAddGroup} className='border-l border-gray-200 px-2 text-xs font-medium hover:bg-gray-50'>Add</button>
          <button type='button' aria-label='Cancel' onClick={handleCancel} className='border-l border-gray-200 px-2 text-gray-500 hover:bg-gray-50'><PiXBold /></button>
        </div>
      )}

      {!formActive && (
        <button type='button' onClick={() => setFormActive(true)} className='mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50'>
          <PiPlusBold /> Add new workspace
        </button>
      )}
    </section>
  );
};

export default Groups;
