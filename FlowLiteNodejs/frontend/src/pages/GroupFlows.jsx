import { useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { LuPlus, LuPencil, LuTrash2, LuX } from 'react-icons/lu';
import FlowList from '../components/workspace/FlowList';

const GroupFlows = () => {
  const { groupName } = useParams();
  const { flows, groups, deleteFlow, updateFlow, addFlow, renameGroup, deleteGroup, clearGroupInFlows } = useOutletContext();
  const navigate = useNavigate();
  const group = groups.find((item) => item.id === groupName);
  const workspaceFlows = flows.filter((flow) => flow.group === groupName);
  const availableFlows = flows.filter((flow) => !flow.group);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(group?.name || '');

  if (!group) {
    return <div className='rounded-xl border border-gray-200 p-6 text-sm text-gray-600'>This workspace could not be found. <button type='button' onClick={() => navigate('/workspace/all')} className='font-medium text-gray-900 underline underline-offset-4'>Return to all flows</button></div>;
  }

  const startRename = () => {
    setDraftName(group.name);
    setEditingName(true);
  };

  const saveRename = async (event) => {
    event.preventDefault();
    const name = draftName.trim();
    if (name && name !== group.name) await renameGroup(group.id, name);
    setEditingName(false);
  };

  const handleDeleteWorkspace = async () => {
    if (!window.confirm(`Delete workspace '${group.name}'?`)) return;
    clearGroupInFlows(group.id);
    await deleteGroup(group.id);
    navigate('/workspace/all');
  };

  const handleAddExistingFlow = async (flow) => {
    await updateFlow(flow.id, { group: group.id });
    setAddDialogOpen(false);
  };

  const handleCreateFlow = async () => {
    const created = await addFlow();
    if (!created?.id) return;
    await updateFlow(created.id, { group: group.id });
    setAddDialogOpen(false);
    navigate(`/editor/${created.id}`);
  };

  return (
    <div className='flex min-h-[calc(100vh-8rem)] flex-col'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0 flex-1'>
          {editingName ? (
            <form onSubmit={saveRename} className='flex max-w-lg items-center gap-2'>
              <input autoFocus value={draftName} onChange={(event) => setDraftName(event.target.value)} aria-label='Workspace name' className='min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-2xl font-semibold outline-none focus:border-gray-500' />
              <button type='submit' className='rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800'>Save</button>
              <button type='button' onClick={() => setEditingName(false)} aria-label='Cancel rename' className='rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50'><LuX /></button>
            </form>
          ) : (
            <div className='flex items-center gap-2'>
              <h1 className='truncate text-2xl font-semibold tracking-tight'>{group.name}</h1>
              <button type='button' onClick={startRename} aria-label='Rename workspace' title='Rename workspace' className='rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900'><LuPencil /></button>
            </div>
          )}
          <p className='mt-1 text-sm text-gray-500'>List of flows in this workspace</p>
          <button type='button' onClick={() => setAddDialogOpen(true)} className='mt-5 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-900 shadow-sm transition hover:bg-gray-50'>
            <LuPlus /> Add flow to this workspace
          </button>
        </div>
        <button type='button' onClick={handleDeleteWorkspace} aria-label='Delete workspace' title='Delete workspace' className='mt-1 rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600'><LuTrash2 /></button>
      </div>

      {workspaceFlows.length ? (
        <div className='mt-6'>
          <FlowList flows={workspaceFlows} listDisplay deleteFlow={deleteFlow} groups={groups} updateFlow={updateFlow} />
        </div>
      ) : (
        <div className='grid flex-1 place-items-center py-16 text-center text-sm text-gray-500'>No flows available in this workspace.</div>
      )}

      {addDialogOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4' onMouseDown={(event) => { if (event.target === event.currentTarget) setAddDialogOpen(false); }}>
          <section role='dialog' aria-modal='true' aria-labelledby='add-flow-title' className='w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-xl'>
            <div className='flex items-start justify-between gap-4'>
              <div>
                <h2 id='add-flow-title' className='text-base font-semibold'>Add flow to this workspace</h2>
                <p className='mt-1 text-sm text-gray-500'>Select a flow to add to this workspace.</p>
              </div>
              <button type='button' onClick={() => setAddDialogOpen(false)} aria-label='Close dialog' className='rounded-md p-1.5 text-gray-500 hover:bg-gray-100'><LuX /></button>
            </div>
            <div className='mt-4 rounded-lg border border-gray-200 p-3'>
              <div className='mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500'>Available flows</div>
              {availableFlows.length ? (
                <div className='space-y-1'>
                  {availableFlows.map((flow) => (
                    <button key={flow.id} type='button' onClick={() => handleAddExistingFlow(flow)} className='flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium hover:bg-gray-50'>
                      <LuPlus className='text-blue-600' /> <span className='truncate'>{flow.name || 'Untitled'}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className='py-2 text-sm text-gray-500'>There are no unassigned flows available.</p>
              )}
            </div>
            <button type='button' onClick={handleCreateFlow} className='mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800'><LuPlus /> Create a new flow</button>
          </section>
        </div>
      )}
    </div>
  );
};

export default GroupFlows;
